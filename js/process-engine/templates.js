// Built-in teaching definitions. Bilingual labels. Not IBM software.
import { bilingual } from "./util.js";

export const orderToCash = {
  id: "OrderToCash",
  name: bilingual("Order to cash", "订单到收款"),
  nodes: [
    { id: "start", type: "startEvent", name: bilingual("Start", "开始") },
    { id: "validate", type: "serviceTask", service: "validateOrder", name: bilingual("Validate order", "校验订单"), retry: { max: 2, backoffMs: 10 } },
    { id: "approve", type: "userTask", role: "Managers", sla: "PT24H", name: bilingual("Manager approval", "经理审批") },
    { id: "decision", type: "exclusiveGateway", default: "f-reject", name: bilingual("Approved?", "是否批准？") },
    { id: "split", type: "parallelGateway", name: bilingual("Fulfill in parallel", "并行履约") },
    { id: "stock", type: "serviceTask", service: "reserveStock", compensate: "releaseStock", name: bilingual("Reserve stock", "预留库存") },
    { id: "pay", type: "serviceTask", service: "chargePayment", compensate: "refundPayment", name: bilingual("Charge payment", "扣款") },
    { id: "join", type: "parallelGateway", name: bilingual("Fulfillment join", "履约汇合") },
    { id: "route", type: "businessRuleTask", name: bilingual("Shipping decision", "发运决策"), decision: {
      hitPolicy: "FIRST",
      rules: [
        { when: ["pipeline.amount > 10000", "pipeline.tier == \"VIP\""], then: { shipMode: "priority" } },
        { when: ["pipeline.amount > 10000"], then: { shipMode: "insured" } },
        { when: ["-"], then: { shipMode: "standard" } }
      ]
    } },
    { id: "waitShip", type: "intermediateCatchEvent", event: "message", message: "Shipment", correlationKey: "orderId", name: bilingual("Wait for shipment", "等待发运确认") },
    { id: "notify", type: "serviceTask", service: "notifyCustomer", name: bilingual("Notify customer", "通知客户") },
    { id: "reject", type: "serviceTask", service: "recordError", name: bilingual("Record rejection", "记录拒绝") },
    { id: "end", type: "endEvent", name: bilingual("End", "结束") }
  ],
  flows: [
    { id: "f1", from: "start", to: "validate" },
    { id: "f2", from: "validate", to: "approve" },
    { id: "f3", from: "approve", to: "decision" },
    { id: "f-ok", from: "decision", to: "split", condition: "pipeline.taskStatus == \"Completed\" && pipeline.decision != \"Reject\"" },
    { id: "f-reject", from: "decision", to: "reject" },
    { id: "f4", from: "split", to: "stock" },
    { id: "f5", from: "split", to: "pay" },
    { id: "f6", from: "stock", to: "join" },
    { id: "f7", from: "pay", to: "join" },
    { id: "f8", from: "join", to: "route" },
    { id: "f9", from: "route", to: "waitShip" },
    { id: "f10", from: "waitShip", to: "notify" },
    { id: "f11", from: "notify", to: "end" },
    { id: "f12", from: "reject", to: "end" },
    { id: "f-sla", from: "approveSla", to: "reject" },
    { id: "f-pay-err", from: "payError", to: "reject" }
  ],
  boundaryEvents: [
    { id: "approveSla", attachedTo: "approve", event: "timer", type: "timer", duration: "PT24H", interrupting: true, to: "reject", name: bilingual("Approval SLA", "审批 SLA") },
    { id: "payError", attachedTo: "pay", event: "error", type: "error", errorCode: "PAYMENT", interrupting: true, to: "reject", name: bilingual("Payment error", "扣款失败") }
  ]
};

export const gatewayLab = {
  id: "GatewayLab",
  name: bilingual("Gateway lab", "网关实验室"),
  nodes: [
    { id: "start", type: "startEvent" },
    { id: "xor", type: "exclusiveGateway", default: "fx-lo" },
    { id: "hi", type: "scriptTask", assignments: { path: "\"high\"" } },
    { id: "lo", type: "scriptTask", assignments: { path: "\"low\"" } },
    { id: "xorj", type: "exclusiveGateway" },
    { id: "and", type: "parallelGateway" },
    { id: "a", type: "serviceTask", service: "echo" },
    { id: "b", type: "serviceTask", service: "echo" },
    { id: "join", type: "parallelGateway" },
    { id: "or", type: "inclusiveGateway", default: "fo-c" },
    { id: "c", type: "scriptTask", assignments: { orC: "true" } },
    { id: "d", type: "scriptTask", assignments: { orD: "true" } },
    { id: "orj", type: "inclusiveGateway" },
    { id: "end", type: "endEvent" }
  ],
  flows: [
    { id: "f1", from: "start", to: "xor" },
    { id: "fx-hi", from: "xor", to: "hi", condition: "pipeline.amount > 100" },
    { id: "fx-lo", from: "xor", to: "lo" },
    { id: "f2", from: "hi", to: "xorj" },
    { id: "f3", from: "lo", to: "xorj" },
    { id: "f3b", from: "xorj", to: "and" },
    { id: "f4", from: "and", to: "a" },
    { id: "f5", from: "and", to: "b" },
    { id: "f6", from: "a", to: "join" },
    { id: "f7", from: "b", to: "join" },
    { id: "f8", from: "join", to: "or" },
    { id: "fo-c", from: "or", to: "c", condition: "pipeline.takeC == true" },
    { id: "fo-d", from: "or", to: "d", condition: "pipeline.takeD == true" },
    { id: "f9", from: "c", to: "orj" },
    { id: "f10", from: "d", to: "orj" },
    { id: "f11", from: "orj", to: "end" }
  ]
};

export const subprocessLab = {
  id: "SubprocessLab",
  name: bilingual("Sub-process and call activity", "子流程与调用活动"),
  nodes: [
    { id: "start", type: "startEvent" },
    { id: "sub", type: "subProcess", subProcessId: "inner", name: bilingual("Inner work", "内部工作") },
    { id: "call", type: "callActivity", calledElement: "CreditCheck", name: bilingual("Credit check", "信用检查") },
    { id: "end", type: "endEvent" }
  ],
  flows: [
    { id: "f1", from: "start", to: "sub" },
    { id: "f2", from: "sub", to: "call" },
    { id: "f3", from: "call", to: "end" }
  ],
  subProcesses: [
    {
      id: "inner",
      nodes: [
        { id: "innerStart", type: "startEvent", scope: "inner" },
        { id: "innerSplit", type: "parallelGateway", scope: "inner" },
        { id: "innerA", type: "serviceTask", service: "echo", scope: "inner" },
        { id: "innerB", type: "serviceTask", service: "echo", scope: "inner" },
        { id: "innerJoin", type: "parallelGateway", scope: "inner", joinTimeout: "PT30S" },
        { id: "innerEnd", type: "endEvent", scope: "inner" }
      ],
      flows: [
        { id: "if1", from: "innerStart", to: "innerSplit" },
        { id: "if2", from: "innerSplit", to: "innerA" },
        { id: "if3", from: "innerSplit", to: "innerB" },
        { id: "if4", from: "innerA", to: "innerJoin" },
        { id: "if5", from: "innerB", to: "innerJoin" },
        { id: "if6", from: "innerJoin", to: "innerEnd" }
      ]
    }
  ]
};

export const creditCheck = {
  id: "CreditCheck",
  name: bilingual("Credit check", "信用检查"),
  nodes: [
    { id: "cStart", type: "startEvent" },
    { id: "cCheck", type: "serviceTask", service: "creditCheck" },
    { id: "cEnd", type: "endEvent" }
  ],
  flows: [
    { id: "cf1", from: "cStart", to: "cCheck" },
    { id: "cf2", from: "cCheck", to: "cEnd" }
  ]
};

export const loopLab = {
  id: "LoopLab",
  name: bilingual("Loop and multi-instance", "循环与多实例"),
  nodes: [
    { id: "start", type: "startEvent" },
    { id: "inc", type: "serviceTask", service: "increment", loop: { condition: "pipeline.n < 3", max: 10 } },
    { id: "each", type: "serviceTask", service: "pickItem", multiInstance: { collection: "items", element: "item", sequential: true } },
    { id: "end", type: "endEvent" }
  ],
  flows: [
    { id: "f1", from: "start", to: "inc" },
    { id: "f2", from: "inc", to: "each" },
    { id: "f3", from: "each", to: "end" }
  ]
};

export const eventLab = {
  id: "EventLab",
  name: bilingual("Event-based gateway", "事件网关"),
  nodes: [
    { id: "start", type: "startEvent" },
    { id: "eg", type: "eventBasedGateway" },
    { id: "msg", type: "intermediateCatchEvent", event: "message", message: "Continue", correlationKey: "orderId" },
    { id: "tmr", type: "intermediateCatchEvent", event: "timer", duration: "PT30S" },
    { id: "fromMsg", type: "scriptTask", assignments: { winner: "\"message\"" } },
    { id: "fromTmr", type: "scriptTask", assignments: { winner: "\"timer\"" } },
    { id: "end", type: "endEvent" }
  ],
  flows: [
    { id: "f1", from: "start", to: "eg" },
    { id: "f2", from: "eg", to: "msg" },
    { id: "f3", from: "eg", to: "tmr" },
    { id: "f4", from: "msg", to: "fromMsg" },
    { id: "f5", from: "tmr", to: "fromTmr" },
    { id: "f6", from: "fromMsg", to: "end" },
    { id: "f7", from: "fromTmr", to: "end" }
  ]
};

export const retryLab = {
  id: "RetryLab",
  name: bilingual("Retry and error boundary", "重试与错误边界"),
  nodes: [
    { id: "start", type: "startEvent" },
    { id: "pay", type: "serviceTask", service: "chargePayment", retry: { max: 2, backoffMs: 5 }, compensate: "refundPayment" },
    { id: "ok", type: "scriptTask", assignments: { paid: "true" } },
    { id: "fail", type: "serviceTask", service: "recordError" },
    { id: "end", type: "endEvent" }
  ],
  flows: [
    { id: "f1", from: "start", to: "pay" },
    { id: "f2", from: "pay", to: "ok" },
    { id: "f3", from: "ok", to: "end" },
    { id: "f4", from: "payError", to: "fail" },
    { id: "f5", from: "fail", to: "end" }
  ],
  boundaryEvents: [
    { id: "payError", attachedTo: "pay", event: "error", errorCode: "PAYMENT", interrupting: true, to: "fail" }
  ]
};

export const retryOverflow = {
  id: "RetryOverflow",
  name: bilingual("Loop overflow to a person", "循环超限转人工"),
  nodes: [
    { id: "start", type: "startEvent", name: bilingual("Start", "开始") },
    { id: "retry", type: "serviceTask", service: "increment", loop: { condition: "pipeline.n < 100", max: 3, exceededTo: "review" }, name: bilingual("Retry", "重试") },
    { id: "review", type: "userTask", role: "Managers", sla: "PT8H", name: bilingual("Review overflow", "复核超限") },
    { id: "end", type: "endEvent", name: bilingual("End", "结束") }
  ],
  flows: [
    { id: "f1", from: "start", to: "retry" },
    { id: "f2", from: "retry", to: "end" },
    { id: "f3", from: "review", to: "end" }
  ]
};

export const joinTimeoutLab = {
  id: "JoinTimeoutLab",
  name: bilingual("AND join timeout", "AND 合流超时"),
  nodes: [
    { id: "start", type: "startEvent" },
    { id: "split", type: "parallelGateway" },
    { id: "fast", type: "serviceTask", service: "echo" },
    { id: "slow", type: "intermediateCatchEvent", event: "timer", duration: "PT30S" },
    { id: "join", type: "parallelGateway", joinTimeout: "PT5S" },
    { id: "end", type: "endEvent" }
  ],
  flows: [
    { id: "f1", from: "start", to: "split" },
    { id: "f2", from: "split", to: "fast" },
    { id: "f3", from: "split", to: "slow" },
    { id: "f4", from: "fast", to: "join" },
    { id: "f5", from: "slow", to: "join" },
    { id: "f6", from: "join", to: "end" }
  ]
};

export const templates = [orderToCash, gatewayLab, subprocessLab, creditCheck, loopLab, eventLab, retryLab, retryOverflow, joinTimeoutLab];
