#!/usr/bin/env node
// Phase 3: BPMN 2.0 XML round-trip and IR compile.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { parseBpmn, exportBpmn } from "../js/process-engine/bpmn.js";
import { orderToCash } from "../js/process-engine/templates.js";
import { createEngine } from "../js/process-engine/engine.js";
import { createMemoryStore } from "../js/process-engine/store-memory.js";
import { createVirtualClock } from "../js/process-engine/clock.js";
import { createRequire } from "module";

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

await test("sample Order-to-Cash BPMN parses events, tasks, gateways and boundaries", async () => {
  const xml = fs.readFileSync(path.join(root, "examples/bpms-server/samples/order-to-cash.bpmn"), "utf8");
  const ir = parseBpmn(xml);
  eq(ir.id, "OrderToCash");
  ok(ir.nodes.find((n) => n.id === "approve" && n.type === "userTask"));
  ok(ir.nodes.find((n) => n.id === "split" && n.type === "parallelGateway"));
  ok(ir.nodes.find((n) => n.id === "waitShip" && n.event === "message"));
  ok(ir.boundaryEvents.find((b) => b.id === "approveSla" && b.event === "timer"));
  ok(ir.flows.find((f) => f.id === "f-ok" && f.condition));
});

await test("BPMN export then import keeps node and flow ids", async () => {
  const xml = exportBpmn(orderToCash);
  ok(xml.indexOf("<bpmn:process") >= 0);
  const back = parseBpmn(xml);
  eq(back.id, "OrderToCash");
  const ids = back.nodes.map((n) => n.id).sort();
  ok(ids.indexOf("validate") >= 0 && ids.indexOf("join") >= 0);
  ok(back.flows.length >= 10);
  ok(back.boundaryEvents.length >= 2);
});

await test("engine can deploy BPMN XML and start the compiled IR", async () => {
  const xml = fs.readFileSync(path.join(root, "examples/bpms-server/samples/order-to-cash.bpmn"), "utf8");
  const engine = await createEngine({
    store: createMemoryStore(),
    clock: createVirtualClock(),
    taskEngine: TE,
    taskData: DATA
  });
  const def = await engine.deploy(xml);
  eq(def.id, "OrderToCash");
  const inst = await engine.start("OrderToCash", { orderId: "PO-X", amount: 12 });
  eq(inst.status, "Started");
  const xmlOut = await engine.exportDefinition("OrderToCash");
  ok(xmlOut.indexOf("userTask") >= 0);
});

if (failures.length) {
  console.error("process_engine_phase3.test FAILED:\n  " + failures.join("\n  "));
  process.exit(1);
}
console.log("process_engine_phase3.test OK (" + passed + ")");
