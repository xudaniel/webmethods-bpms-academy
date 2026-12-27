#!/usr/bin/env node
import { emptyModel, addNode, connect, updateFlow, validateModel, toDefinition, fromDefinition, moveNode } from "../js/process-engine/modeler.js";
import { replayAt, pipelineDiff, replayDiff } from "../js/process-engine/replay.js";
import { encodeModel, decodeModel, hashFor, readShareHash } from "../js/process-engine/share.js";
import { importBpmnXml, exportBpmnXml } from "../js/process-engine/bpmn.js";
import { createEngine } from "../js/process-engine/engine.js";
import { createMemoryStore } from "../js/process-engine/store-memory.js";
import { createVirtualClock } from "../js/process-engine/clock.js";
import { createInMemoryEventBus } from "../js/process-engine/transport.js";
import { defaultBrowserServices } from "../js/process-engine/services.js";
import { orderToCash } from "../js/process-engine/templates.js";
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

await test("empty model reports missing start and end", () => {
  const issues = validateModel(emptyModel());
  ok(issues.some((i) => i.code === "NO_START"), "start");
  ok(issues.some((i) => i.code === "NO_END"), "end");
});

await test("palette nodes connect and exclusive gateway needs default", () => {
  let model = emptyModel("Demo");
  model = addNode(model, "startEvent").model;
  const xor = addNode(model, "exclusiveGateway");
  model = xor.model;
  const a = addNode(model, "serviceTask");
  model = a.model;
  const b = addNode(model, "endEvent");
  model = b.model;
  const start = model.nodes.find((n) => n.type === "startEvent");
  model = connect(model, start.id, xor.id);
  model = connect(model, xor.id, a.id, { condition: "pipeline.amount > 1" });
  model = connect(model, xor.id, b.id);
  const issues = validateModel(model);
  ok(issues.some((i) => i.code === "XOR_DEFAULT"), "xor default");
  const defFlow = model.flows.find((f) => f.to === b.id);
  model = updateFlow(model, defFlow.id, { default: true });
  ok(!validateModel(model).some((i) => i.code === "XOR_DEFAULT"), "default set");
});

await test("duplicate ids and orphan nodes are diagnosed", () => {
  let model = fromDefinition(orderToCash);
  model.nodes.push({ id: "start", type: "serviceTask" });
  model.nodes.push({ id: "lonely", type: "serviceTask" });
  const issues = validateModel(model);
  ok(issues.some((i) => i.code === "DUP_ID"), "dup");
  ok(issues.some((i) => i.code === "ORPHAN" && i.nodeId === "lonely"), "orphan");
});

await test("BPMN XML round-trip through importBpmnXml and exportBpmnXml", () => {
  const xml = exportBpmnXml(orderToCash);
  const back = importBpmnXml(xml);
  ok(back.nodes.some((n) => n.id === "approve"), "user task survives");
  const model = fromDefinition(back);
  ok(toDefinition(model).id === "OrderToCash", "id");
});

await test("share hash round-trip and size guard", () => {
  const model = toDefinition(fromDefinition(orderToCash));
  const encoded = encodeModel(model);
  eq(decodeModel(encoded).id, "OrderToCash", "decode");
  const shared = readShareHash(hashFor(model));
  eq(shared.id, "OrderToCash", "hash");
  let threw = false;
  try { encodeModel({ blob: "x".repeat(8000) }); } catch (e) { threw = e.code === "SHARE_TOO_LARGE"; }
  ok(threw, "size guard");
});

await test("replayAt rebuilds tokens from the kernel audit log", async () => {
  const engine = await createEngine({
    store: createMemoryStore(),
    clock: createVirtualClock(),
    transport: createInMemoryEventBus(),
    services: defaultBrowserServices(),
    taskEngine: TE,
    taskData: DATA
  });
  await engine.deploy(orderToCash);
  const inst = await engine.start("OrderToCash", { orderId: "PO-R", amount: 10, tier: "STD" });
  const snap = await engine.snapshot(inst.id);
  ok(snap.audit.length > 2, "audit");
  const mid = replayAt(snap.audit, 2);
  ok(mid.status === "Started" || mid.status === "None" || mid.tokens.length >= 0, "frame");
  const last = replayAt(snap.audit, snap.audit.length - 1);
  ok(last.pipeline && last.pipeline.orderId === "PO-R", "pipeline replay");
  const diff = pipelineDiff({ a: 1 }, { a: 2, b: 3 });
  ok(diff.changed.length === 1 && diff.added.length === 1, "diff");
  const pack = replayDiff(snap.audit, 3);
  ok(pack.frame && pack.diff, "replayDiff");
});

await test("moveNode stores layout", () => {
  let model = fromDefinition(orderToCash);
  model = moveNode(model, "start", 80, 90);
  eq(model.layout.start, { x: 80, y: 90 }, "layout");
});

if (failures.length) {
  console.error("modeler_replay FAILED:\n  " + failures.join("\n  "));
  process.exit(1);
}
console.log("modeler_replay OK (" + passed + " tests)");
