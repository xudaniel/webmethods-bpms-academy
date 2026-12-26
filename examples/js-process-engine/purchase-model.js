// Sample purchase process for the JavaScript Process Engine example.
// Amounts, the 5000 limit and service names are placeholders.
"use strict";

const purchaseModel = {
  id: "PurchaseRequest",
  steps: [
    { id: "start", type: "start", label: "Request received" },
    { id: "validate", type: "service", label: "Validate request", service: "academy.validate" },
    { id: "budget", type: "service", label: "Check budget", service: "academy.budget" },
    { id: "route", type: "xor", label: "Needs manager?" },
    { id: "manager", type: "user", label: "Manager approval" },
    { id: "decided", type: "xor", label: "Approved?" },
    { id: "rejected", type: "end", label: "Rejected" },
    { id: "order", type: "service", label: "Create purchase order", service: "academy.order" },
    { id: "ship", type: "receive", label: "Wait for shipment", correlationField: "orderId" },
    { id: "done", type: "end", label: "Shipped" }
  ],
  transitions: [
    { id: "t1", from: "start", to: "validate" },
    { id: "t2", from: "validate", to: "budget" },
    { id: "t3", from: "budget", to: "route" },
    { id: "t4", from: "route", to: "manager", cond: { field: "needsManager", op: "=", value: "true" } },
    { id: "t5", from: "route", to: "order", else: true },
    { id: "t6", from: "manager", to: "decided" },
    { id: "t7", from: "decided", to: "order", cond: { field: "approved", op: "=", value: "true" } },
    { id: "t8", from: "decided", to: "rejected", else: true },
    { id: "t9", from: "order", to: "ship" },
    { id: "t10", from: "ship", to: "done" }
  ]
};

function createServices() {
  const posted = new Map();
  return {
    "academy.validate": {
      fail: false,
      run(pipeline) {
        if (!pipeline.orderId) throw new Error("orderId is required");
        if (!(Number(pipeline.amount) > 0)) throw new Error("amount must be greater than zero");
        return {
          validationStatus: "OK",
          needsManager: Number(pipeline.amount) > 5000 ? "true" : "false"
        };
      }
    },
    "academy.budget": {
      fail: false,
      failMessage: "Budget system did not answer",
      run(pipeline) {
        return { budgetOk: Number(pipeline.amount) <= 10000 };
      }
    },
    "academy.order": {
      fail: false,
      run(pipeline) {
        if (posted.has(pipeline.orderId)) {
          return { confirmationId: posted.get(pipeline.orderId), idempotentReplay: "true" };
        }
        const confirmationId = "CNF-" + pipeline.orderId;
        posted.set(pipeline.orderId, confirmationId);
        return { confirmationId, idempotentReplay: "false" };
      }
    }
  };
}

module.exports = { purchaseModel, createServices };
