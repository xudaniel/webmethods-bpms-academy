// Three regulated financial teaching templates. Not IBM software.
import { bilingual } from "./util.js";

export const claimsTable = {
  hitPolicy: "FIRST",
  rules: [
    { when: ["pipeline.agent.confidence < 0.7"], then: { gate: "escalate", reason: "low-confidence" } },
    { when: ["pipeline.amount > 5000"], then: { gate: "escalate", reason: "high-value" } },
    { when: ["pipeline.agent.flags && pipeline.agent.flags.length"], then: { gate: "reject", reason: "policy" } },
    { when: ["-"], then: { gate: "approve", reason: "clear-low-value" } }
  ]
};

export const amlTable = {
  hitPolicy: "FIRST",
  rules: [
    { when: ["pipeline.agent.sanctions == true"], then: { gate: "escalate", reason: "sanctions" } },
    { when: ["pipeline.agent.pep == true"], then: { gate: "escalate", reason: "pep" } },
    { when: ["pipeline.agent.riskScore > 0.7"], then: { gate: "escalate", reason: "risk" } },
    { when: ["pipeline.agent.confidence < 0.7"], then: { gate: "escalate", reason: "low-confidence" } },
    { when: ["-"], then: { gate: "approve", reason: "cleared" } }
  ]
};

export const creditTable = {
  hitPolicy: "FIRST",
  rules: [
    { when: ["pipeline.agent.dscr < 1.2"], then: { gate: "escalate", reason: "dscr" } },
    { when: ["pipeline.agent.limitOk == false"], then: { gate: "escalate", reason: "limit" } },
    { when: ["pipeline.agent.confidence < 0.7"], then: { gate: "escalate", reason: "low-confidence" } },
    { when: ["-"], then: { gate: "approve", reason: "within-policy" } }
  ]
};

function agentProcess(id, name, kind, table, startPipeHint) {
  return {
    id,
    name,
    kind,
    startHint: startPipeHint,
    nodes: [
      { id: "start", type: "startEvent", name: bilingual("Start", "开始") },
      { id: "agent", type: "serviceTask", service: "runAgent", agentKind: kind, name: bilingual("Agent step", "智能体步骤"), retry: { max: 1, backoffMs: 10 } },
      { id: "gate", type: "businessRuleTask", name: bilingual("DMN guardrail", "DMN 护栏"), decision: table },
      { id: "route", type: "exclusiveGateway", default: "f-ok", name: bilingual("Route", "分流") },
      { id: "review", type: "userTask", role: "Managers", sla: "PT24H", name: bilingual("Human review", "人工复核") },
      { id: "settle", type: "serviceTask", service: "recordDecision", name: bilingual("Record outcome", "记录结果") },
      { id: "end", type: "endEvent", name: bilingual("End", "结束") }
    ],
    flows: [
      { id: "f1", from: "start", to: "agent" },
      { id: "f2", from: "agent", to: "gate" },
      { id: "f3", from: "gate", to: "route" },
      { id: "f-esc", from: "route", to: "review", condition: "pipeline.gate == \"escalate\"" },
      { id: "f-rej", from: "route", to: "settle", condition: "pipeline.gate == \"reject\"" },
      { id: "f-ok", from: "route", to: "settle" },
      { id: "f4", from: "review", to: "settle" },
      { id: "f5", from: "settle", to: "end" }
    ],
    boundaryEvents: [
      { id: "agentErr", attachedTo: "agent", event: "error", type: "error", errorCode: "AGENT", interrupting: true, to: "review", name: bilingual("Agent error", "智能体失败") }
    ]
  };
}

export const claimsTriage = agentProcess(
  "ClaimsTriage",
  bilingual("Insurance claims triage", "保险理赔分流"),
  "claims",
  claimsTable,
  { claimId: "CLM-1001", amount: 820, policy: "AUTO" }
);

export const amlKyc = agentProcess(
  "AmlKyc",
  bilingual("AML / KYC alert investigation", "反洗钱 / KYC 警报调查"),
  "aml",
  amlTable,
  { alertId: "AML-22", riskScore: 0.22, pep: false, sanctions: false }
);

export const creditUw = agentProcess(
  "CreditUw",
  bilingual("Commercial credit underwriting", "对公信贷审批"),
  "credit",
  creditTable,
  { applicationId: "CR-9", amount: 120000, limit: 250000, dscr: 1.45 }
);

export const agentTemplates = [claimsTriage, amlKyc, creditUw];
