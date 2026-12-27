#!/usr/bin/env node
// Phase 2: expressions, DMN, correlation, timers, retry, compensation, resubmit.
import path from "path";
import { createRequire } from "module";
import { fileURLToPath } from "url";
import { evaluate } from "../js/process-engine/expr.js";
import { evaluateDecision } from "../js/process-engine/dmn.js";
import { parseDuration, nextCron } from "../js/process-engine/duration.js";
import { createEngine } from "../js/process-engine/engine.js";
import { createMemoryStore } from "../js/process-engine/store-memory.js";
import { createVirtualClock } from "../js/process-engine/clock.js";
import { eventLab, retryLab, orderToCash } from "../js/process-engine/templates.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const TE = require(path.join(root, "js/task-engine/engine.js"));
const DATA = require(path.join(root, "js/task-engine/data.js"));

let passed = 0;
const failures = [];
function test(name, fn) {
  return Promise.resolve().then(fn).then(() => { passed++; }).catch((e) => { failures.push(`${name}\n      ${e.stack || e.message}`); });
}
function eq(a, b, what) {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${what || "value"}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);
}
const ok = (v, what) => { if (!v) throw new Error(what || "expected true"); };
function throws(fn, part) {
  let err = null;
  try { fn(); } catch (e) { err = e; }
  if (!err) throw new Error("expected throw");
  if (part && String(err.message).indexOf(part) < 0) throw new Error("wrong error " + err.message);
}

async function boot() {
  const engine = await createEngine({
    store: createMemoryStore(),
    clock: createVirtualClock(),
    taskEngine: TE,
    taskData: DATA
  });
  for (const t of [eventLab, retryLab, orderToCash]) await engine.deploy(t);
  return engine;
}

await test("safe evaluator handles paths, logic and helpers", async () => {
  eq(evaluate('order.total > 10000 && customer.tier == "VIP"', { pipeline: { order: { total: 12000 }, customer: { tier: "VIP" } } }), true);
  eq(evaluate('contains(name, "Mia") && len(items) == 2', { pipeline: { name: "Mia Chen", items: [1, 2] } }), true);
  eq(evaluate("1 + 2 * 3", { pipeline: {} }), 7);
});

await test("evaluator blocks injection and prototype pollution", async () => {
  throws(() => evaluate("constructor", { pipeline: {} }), "forbidden");
  throws(() => evaluate('pipeline.__proto__', { pipeline: {} }), "forbidden");
  throws(() => evaluate('this.constructor.constructor("return process")()', { pipeline: {} }));
  const polluted = {};
  throws(() => evaluate('({}).constructor', { pipeline: polluted }));
});

await test("DMN FIRST and COLLECT hit policies", async () => {
  const first = evaluateDecision({
    hitPolicy: "FIRST",
    rules: [
      { when: ["pipeline.amount > 100"], then: { route: "high" } },
      { when: ["-"], then: { route: "low" } }
    ]
  }, { amount: 150 });
  eq(first.result.route, "high");
  const collect = evaluateDecision({
    hitPolicy: "COLLECT",
    rules: [
      { when: ["pipeline.vip == true"], then: { flag: "vip" } },
      { when: ["pipeline.amount > 10"], then: { flag: "big" } }
    ]
  }, { vip: true, amount: 20 });
  eq(collect.result.length, 2);
});

await test("ISO-8601 durations and cron next fire", async () => {
  eq(parseDuration("PT30S"), 30000);
  eq(parseDuration("PT15M"), 900000);
  eq(parseDuration("PT24H"), 86400000);
  eq(parseDuration("P1D"), 86400000);
  const next = nextCron("0 9 * * *", Date.UTC(2026, 11, 1, 8, 0, 0));
  eq(next, Date.UTC(2026, 11, 1, 9, 0, 0));
});

await test("early message is buffered until the catch subscribes", async () => {
  const engine = await boot();
  const inst = await engine.start("OrderToCash", { orderId: "PO-E", amount: 40 });
  const buffered = await engine.correlate({ message: "Shipment", correlationKey: "PO-E", payload: { early: true }, idempotencyKey: "e1" });
  ok(buffered.buffered);
  const task = (await engine.listTasks()).find((t) => t.instanceId === inst.id);
  await engine.completeTask(task.taskID, "sam", { decision: "Approve" });
  const done = await engine.getInstance(inst.id);
  eq(done.status, "Completed");
  eq(done.pipeline.early, true);
});

await test("idempotency key ignores a duplicate delivery", async () => {
  const engine = await boot();
  const inst = await engine.start("OrderToCash", { orderId: "PO-I", amount: 40 });
  const task = (await engine.listTasks()).find((t) => t.instanceId === inst.id);
  await engine.completeTask(task.taskID, "sam", { decision: "Approve" });
  const a = await engine.correlate({ message: "Shipment", correlationKey: "PO-I", payload: { n: 1 }, idempotencyKey: "same" });
  const b = await engine.correlate({ message: "Shipment", correlationKey: "PO-I", payload: { n: 2 }, idempotencyKey: "same" });
  ok(a.delivered);
  ok(b.duplicate);
});

await test("undeliverable message goes to the DLQ and can be replayed", async () => {
  const engine = await boot();
  const miss = await engine.correlate({ message: "Nope", correlationKey: "x", buffer: false });
  ok(miss.dlq);
  const dlq = await engine.listDlq();
  eq(dlq.length, 1);
  const replay = await engine.replayDlq(dlq[0].id);
  ok(replay.buffered);
});

await test("event gateway timer wins after PT30S", async () => {
  const engine = await boot();
  const inst = await engine.start("EventLab", { orderId: "E9" });
  eq(inst.status, "Started");
  await engine.advance(parseDuration("PT30S"));
  const done = await engine.getInstance(inst.id);
  eq(done.status, "Completed");
  eq(done.pipeline.winner, "timer");
});

await test("retry then error boundary routes payment failure", async () => {
  const engine = await boot();
  const inst = await engine.start("RetryLab", { orderId: "R2", failPayment: true });
  eq(inst.status, "Completed");
  eq(inst.pipeline.failed, true);
});

await test("SLA boundary expires the approval after PT24H", async () => {
  const engine = await boot();
  const inst = await engine.start("OrderToCash", { orderId: "PO-S", amount: 40 });
  await engine.advance(parseDuration("PT24H"));
  const done = await engine.getInstance(inst.id);
  eq(done.status, "Completed");
  eq(done.pipeline.failed, true);
});

await test("suspend, edit pipeline, resume and resubmit from a step", async () => {
  const engine = await boot();
  const inst = await engine.start("OrderToCash", { orderId: "PO-R", amount: 40 });
  await engine.suspend(inst.id);
  eq((await engine.getInstance(inst.id)).status, "Suspended");
  await engine.editPipeline(inst.id, { note: "fixed" });
  await engine.resume(inst.id);
  eq((await engine.getInstance(inst.id)).pipeline.note, "fixed");
  await engine.cancel(inst.id, "stop");
  eq((await engine.getInstance(inst.id)).status, "Canceled");
  const again = await engine.start("RetryLab", { orderId: "R3", failPayment: true });
  const res = await engine.resubmit(again.id, "pay", { failPayment: false, orderId: "R3" });
  eq(res.instance.status, "Completed");
  eq(res.instance.pipeline.paid, true);
});

if (failures.length) {
  console.error("process_engine_phase2.test FAILED:\n  " + failures.join("\n  "));
  process.exit(1);
}
console.log("process_engine_phase2.test OK (" + passed + ")");
