#!/usr/bin/env node
// Phase 1: adapters, multi-token kernel, Task Engine integration.
import fs from "fs";
import os from "os";
import path from "path";
import { createRequire } from "module";
import { fileURLToPath } from "url";
import { createEngine } from "../js/process-engine/engine.js";
import { createMemoryStore } from "../js/process-engine/store-memory.js";
import { createVirtualClock, createSystemClock } from "../js/process-engine/clock.js";
import { createInMemoryEventBus } from "../js/process-engine/transport.js";
import { defaultBrowserServices } from "../js/process-engine/services.js";
import { createJsonFileStore } from "../js/process-engine/store-jsonfile.js";
import { createSqliteStore, sqliteAvailable } from "../js/process-engine/store-sqlite.js";
import { gatewayLab, subprocessLab, creditCheck, loopLab, orderToCash } from "../js/process-engine/templates.js";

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
  const x = JSON.stringify(a), y = JSON.stringify(b);
  if (x !== y) throw new Error(`${what || "value"}: expected ${y}, got ${x}`);
}
const ok = (v, what) => { if (!v) throw new Error(what || "expected true"); };

async function boot(store) {
  const engine = await createEngine({
    store: store || createMemoryStore(),
    clock: createVirtualClock(),
    transport: createInMemoryEventBus(),
    services: defaultBrowserServices(),
    taskEngine: TE,
    taskData: DATA
  });
  for (const t of [gatewayLab, subprocessLab, creditCheck, loopLab, orderToCash]) await engine.deploy(t);
  return engine;
}

await test("MemoryStore persists definitions, instances, tokens and audit", async () => {
  const store = createMemoryStore();
  const engine = await boot(store);
  const inst = await engine.start("LoopLab", { n: 0, items: ["a"] });
  ok(await store.getDefinition("LoopLab"));
  ok(await store.getInstance(inst.id));
  ok((await store.listTokens(inst.id)).length > 0);
  ok((await store.listAudit(inst.id)).length > 0);
});

await test("VirtualClock advances deterministically", async () => {
  const clock = createVirtualClock(1000);
  let fired = 0;
  clock.schedule(1500, () => { fired++; });
  await clock.advance(400);
  eq(fired, 0);
  await clock.advance(200);
  eq(fired, 1);
  eq(clock.now(), 1600);
});

await test("SystemClock reports wall time", async () => {
  const clock = createSystemClock();
  ok(clock.now() > 0);
  clock.close();
});

await test("XOR takes the true branch and AND join waits for both tokens", async () => {
  const engine = await boot();
  const hi = await engine.start("GatewayLab", { amount: 200, takeC: true, takeD: true });
  eq(hi.status, "Completed");
  eq(hi.pipeline.path, "high");
  const lo = await engine.start("GatewayLab", { amount: 10, takeC: false, takeD: false });
  eq(lo.pipeline.path, "low");
  eq(lo.pipeline.orC, true);
});

await test("inclusive OR can take both branches and join", async () => {
  const engine = await boot();
  const inst = await engine.start("GatewayLab", { amount: 200, takeC: true, takeD: true });
  eq(inst.pipeline.orC, true);
  eq(inst.pipeline.orD, true);
});

await test("sub-process and call activity complete the parent", async () => {
  const engine = await boot();
  const inst = await engine.start("SubprocessLab", { amount: 100 });
  eq(inst.status, "Completed");
  eq(inst.pipeline.creditOk, true);
});

await test("loop and sequential multi-instance run to completion", async () => {
  const engine = await boot();
  const inst = await engine.start("LoopLab", { n: 0, items: ["a", "b"] });
  eq(inst.status, "Completed");
  eq(inst.pipeline.n, 3);
  eq(inst.pipeline.item, "b");
});

await test("user task pauses the token and complete resumes the process", async () => {
  const engine = await boot();
  const inst = await engine.start("OrderToCash", { orderId: "PO-1", amount: 800, tier: "STD" });
  eq(inst.status, "Started");
  const tasks = await engine.listTasks();
  const task = tasks.find((t) => t.instanceId === inst.id);
  ok(task, "queued user task");
  eq(task.status, "Active");
  await engine.claimTask(task.taskID, "sam");
  await engine.completeTask(task.taskID, "sam", { decision: "Approve" });
  await engine.correlate({ message: "Shipment", correlationKey: "PO-1", payload: { shipped: true } });
  const done = await engine.getInstance(inst.id);
  eq(done.status, "Completed");
  eq(done.pipeline.notified, true);
});

await test("reject path records failure and ends", async () => {
  const engine = await boot();
  const inst = await engine.start("OrderToCash", { orderId: "PO-2", amount: 10 });
  const task = (await engine.listTasks()).find((t) => t.instanceId === inst.id);
  await engine.completeTask(task.taskID, "sam", { decision: "Reject" });
  const done = await engine.getInstance(inst.id);
  eq(done.status, "Completed");
  eq(done.pipeline.failed, true);
});

await test("JSON file store survives reload", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pe-json-"));
  const file = path.join(dir, "engine.json");
  const store = await createJsonFileStore(file);
  const engine = await boot(store);
  const inst = await engine.start("LoopLab", { n: 0, items: ["z"] });
  const again = await createJsonFileStore(file);
  eq((await again.getInstance(inst.id)).status, "Completed");
});

await test("SQLite store survives reload when node:sqlite exists", async () => {
  if (!(await sqliteAvailable())) return;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pe-sql-"));
  const file = path.join(dir, "engine.sqlite");
  const store = await createSqliteStore(file);
  const engine = await boot(store);
  const inst = await engine.start("LoopLab", { n: 0, items: ["z"] });
  await store.close();
  const again = await createSqliteStore(file);
  eq((await again.getInstance(inst.id)).status, "Completed");
  eq(again.kind, "sqlite");
  await again.close();
});

if (failures.length) {
  console.error("process_engine.test FAILED:\n  " + failures.join("\n  "));
  process.exit(1);
}
console.log("process_engine.test OK (" + passed + ")");
