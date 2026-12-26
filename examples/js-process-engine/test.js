// Checks the JavaScript Process Engine example. Run: node examples/js-process-engine/test.js
"use strict";

const { createEngine } = require("./engine");
const { purchaseModel, createServices } = require("./purchase-model");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function fresh() {
  const services = createServices();
  const engine = createEngine({ services });
  engine.deploy(purchaseModel);
  return { engine, services };
}

const disabled = fresh();
const blocked = disabled.engine.start("PurchaseRequest", { orderId: "PO-1", amount: 100 });
assert(blocked.code === "NOT_ENABLED", "a disabled model must not start");

const low = fresh();
low.engine.enable("PurchaseRequest");
const started = low.engine.start("PurchaseRequest", { orderId: "PO-1001", amount: 1200, requester: "mia" });
assert(started.ok && started.instance.status === "Started", "low amount should start and wait for shipment");
assert(started.instance.pipeline.confirmationId === "CNF-PO-1001", "order should be posted once");
assert(started.instance.waitingStep === "ship", "instance should wait for the shipment");
const joined = low.engine.correlate("ORDER:PO-1001", { shipmentId: "S-9" });
assert(joined.ok && joined.instance.status === "Completed", "shipment should complete the instance");
assert(joined.instance.pipeline.shipmentId === "S-9", "shipment id should land on the pipeline");

const high = fresh();
high.engine.enable("PurchaseRequest");
const waiting = high.engine.start("PurchaseRequest", { orderId: "PO-2002", amount: 8000 });
assert(waiting.instance.waitingStep === "manager", "amount over 5000 should wait for the manager");
const task = high.engine.snapshot().tasks.find((item) => item.status === "Active");
const approved = high.engine.completeTask(task.id, { approved: "true" });
assert(approved.instance.waitingStep === "ship", "approval should continue to the shipment wait");

const broken = fresh();
broken.engine.enable("PurchaseRequest");
broken.services["academy.budget"].fail = true;
const failed = broken.engine.start("PurchaseRequest", { orderId: "PO-3003", amount: 200 });
assert(failed.instance.status === "Failed", "a failed budget step should fail the instance");
broken.services["academy.budget"].fail = false;
const repaired = broken.engine.resubmit(failed.instance.id);
assert(repaired.ok && repaired.instance.status === "Started", "resubmit should run the failed step again");
assert(repaired.instance.waitingStep === "ship", "repaired instance should reach the shipment wait");

const stray = low.engine.correlate("ORDER:missing", { shipmentId: "S-0" });
assert(stray.code === "NO_MATCH", "an unknown correlation must not join an instance");

console.log("js-process-engine tests passed");
