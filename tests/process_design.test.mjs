#!/usr/bin/env node
import { emptyModel, addNode, connect, validateModel, toDefinition, fromDefinition } from "../js/process-engine/modeler.js";
import { createEngine } from "../js/process-engine/engine.js";
import { createMemoryStore } from "../js/process-engine/store-memory.js";
import { createVirtualClock } from "../js/process-engine/clock.js";
import { createInMemoryEventBus } from "../js/process-engine/transport.js";
import { defaultBrowserServices } from "../js/process-engine/services.js";
import { subprocessLab, creditCheck, retryOverflow, joinTimeoutLab, gatewayLab } from "../js/process-engine/templates.js";
import { createRequire } from "module";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const TE = require(path.join(root, "js/task-engine/engine.js"));
const DATA = require(path.join(root, "js/task-engine/data.js"));

let passed = 0;
const failures = [];
function test(name, fn) {
  return Promise.resolve().then(fn).then(() => { passed++; }).catch((e) => { failures.push(name + "\n      " + (e.stack || e.message)); });
}
const ok = (v, what) => { if (!v) throw new Error(what || "expected true"); };
function eq(a, b, what) {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((what || "value") + ": " + JSON.stringify(a) + " != " + JSON.stringify(b));
}

async function boot() {
  const engine = await createEngine({
    store: createMemoryStore(),
    clock: createVirtualClock(),
    transport: createInMemoryEventBus(),
    services: defaultBrowserServices(),
    taskEngine: TE,
    taskData: DATA
  });
  for (const t of [subprocessLab, creditCheck, retryOverflow, joinTimeoutLab, gatewayLab]) await engine.deploy(t);
  return engine;
}

await test("palette can add inclusive gateway, subprocess and call activity", () => {
  let model = emptyModel("Design");
  model = addNode(model, "startEvent").model;
  model = addNode(model, "inclusiveGateway").model;
  const sub = addNode(model, "subProcess");
  model = sub.model;
  model = addNode(model, "callActivity").model;
  model = addNode(model, "endEvent").model;
  ok(model.nodes.some((n) => n.type === "inclusiveGateway"), "or");
  ok(model.subProcesses.length === 1, "subprocess body");
  ok(model.nodes.some((n) => n.type === "callActivity" && n.calledElement === "CreditCheck"), "call");
  const round = fromDefinition(toDefinition(model));
  ok(round.subProcesses[0].nodes.length >= 3, "inner preserved");
});

await test("validation catches missing call target, loop max and empty subprocess", () => {
  let model = fromDefinition(subprocessLab);
  model.nodes.find((n) => n.type === "callActivity").calledElement = "";
  ok(validateModel(model, ["CreditCheck"]).some((i) => i.code === "CALL_TARGET"), "call");
  model = fromDefinition(subprocessLab);
  model.nodes.find((n) => n.type === "callActivity").calledElement = "NoSuch";
  ok(validateModel(model, ["CreditCheck"]).some((i) => i.code === "CALL_MISSING"), "missing");
  model = emptyModel("Loop");
  const added = addNode(model, "serviceTask");
  model = added.model;
  model.nodes[0].loop = { condition: "pipeline.n < 3" };
  ok(validateModel(model).some((i) => i.code === "LOOP_MAX"), "loop max");
  model = fromDefinition(subprocessLab);
  model.subProcesses[0].nodes = [];
  ok(validateModel(model).some((i) => i.code === "SUB_START" || i.code === "SUB_END"), "sub");
});

await test("subprocess with parallel inner branches and call activity complete", async () => {
  const engine = await boot();
  const inst = await engine.start("SubprocessLab", { amount: 100 });
  eq(inst.status, "Completed");
  eq(inst.pipeline.creditOk, true);
});

await test("inclusive gateway still takes matching branches", async () => {
  const engine = await boot();
  const inst = await engine.start("GatewayLab", { amount: 200, takeC: true, takeD: true });
  eq(inst.pipeline.orC, true);
  eq(inst.pipeline.orD, true);
});

await test("loop overflow routes to the human review task", async () => {
  const engine = await boot();
  const inst = await engine.start("RetryOverflow", { n: 0 });
  eq(inst.status, "Started");
  eq(inst.pipeline.n, 3);
  const tasks = await engine.listTasks();
  ok(tasks.some((t) => t.instanceId === inst.id && t.stepId === "review"), "review task");
});

await test("AND join timeout marks Unsatisfied Join", async () => {
  const engine = await boot();
  const inst = await engine.start("JoinTimeoutLab", {});
  eq(inst.status, "Started");
  await engine.advance(5000);
  const done = await engine.getInstance(inst.id);
  eq(done.status, "Failed");
  eq(done.pipeline.unsatisfiedJoin, "join");
});

await test("dead path into an AND join is unsatisfied", async () => {
  const engine = await boot();
  await engine.deploy({
    id: "DeadJoin",
    nodes: [
      { id: "start", type: "startEvent" },
      { id: "split", type: "parallelGateway" },
      { id: "bad", type: "serviceTask", service: "chargePayment" },
      { id: "ok", type: "serviceTask", service: "echo" },
      { id: "join", type: "parallelGateway", joinTimeout: "PT1H" },
      { id: "end", type: "endEvent" }
    ],
    flows: [
      { id: "f1", from: "start", to: "split" },
      { id: "f2", from: "split", to: "bad" },
      { id: "f3", from: "split", to: "ok" },
      { id: "f4", from: "bad", to: "join" },
      { id: "f5", from: "ok", to: "join" },
      { id: "f6", from: "join", to: "end" }
    ]
  });
  const inst = await engine.start("DeadJoin", { failPayment: true });
  eq(inst.status, "Failed");
  eq(inst.pipeline.unsatisfiedJoin, "join");
});

if (failures.length) {
  console.error("process_design FAILED:\n  " + failures.join("\n  "));
  process.exit(1);
}
console.log("process_design OK (" + passed + " tests)");
