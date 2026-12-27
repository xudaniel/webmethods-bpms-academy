#!/usr/bin/env node
import { runAgentStep, validateSchema, createCircuit, circuitOpen, memoryEndpoint } from "../js/process-engine/agent-step.js";
import { evaluateDecision } from "../js/process-engine/dmn.js";
import { claimsTriage, amlKyc, creditUw, claimsTable, amlTable, creditTable } from "../js/process-engine/agent-templates.js";

let passed = 0;
const failures = [];
function test(name, fn) {
  return Promise.resolve().then(fn).then(() => { passed++; }).catch((e) => { failures.push(name + "\n      " + (e.stack || e.message)); });
}
const ok = (v, what) => { if (!v) throw new Error(what || "expected true"); };

await test("offline claims simulator returns schema-valid JSON", async () => {
  const got = await runAgentStep({ kind: "claims", input: { amount: 400 }, scenario: "ok" });
  ok(got.ok, "ok");
  ok(validateSchema("claims", got.output).ok, "schema");
  ok(got.audit.immutable, "immutable");
  ok(got.audit.toolCalls.length >= 1, "tools");
  ok(got.output.confidence > 0.8, "confidence");
});

await test("low confidence, policy breach, hallucinated tool and timeout are injectable", async () => {
  const low = await runAgentStep({ kind: "claims", input: { amount: 200 }, scenario: "lowConfidence" });
  ok(low.ok && low.output.confidence < 0.7, "low");
  const pol = await runAgentStep({ kind: "claims", input: { amount: 200 }, scenario: "policyBreach" });
  ok(pol.output.flags.indexOf("policy-exclusion") >= 0, "policy");
  const tool = await runAgentStep({ kind: "aml", input: {}, scenario: "hallucinatedTool" });
  ok(!tool.ok && tool.code === "TOOL_BLOCKED", "tool");
  const to = await runAgentStep({ kind: "credit", input: {}, scenario: "timeout", budget: { timeoutMs: 20, retries: 0 } });
  ok(!to.ok && (to.code === "TIMEOUT" || /timeout/i.test(to.error)), "timeout");
});

await test("token budget and circuit breaker trip", async () => {
  const budget = await runAgentStep({ kind: "claims", input: { amount: 10 }, budget: { maxTokens: 10, retries: 0 } });
  ok(!budget.ok && budget.code === "BUDGET", "budget");
  const circuit = createCircuit({ threshold: 1, coolMs: 10000 });
  const first = await runAgentStep({ kind: "claims", input: {}, scenario: "hallucinatedTool", budget: { retries: 0 } }, { circuit });
  ok(!first.ok, "fail");
  ok(circuitOpen(circuit), "open");
  const second = await runAgentStep({ kind: "claims", input: { amount: 10 } }, { circuit });
  ok(!second.ok && second.code === "CIRCUIT_OPEN", "blocked");
});

await test("DMN gates route the three financial templates", () => {
  const claims = evaluateDecision(claimsTable, { amount: 200, agent: { confidence: 0.9, flags: [] } });
  ok(claims.result.gate === "approve", "claims approve");
  const high = evaluateDecision(claimsTable, { amount: 9000, agent: { confidence: 0.9, flags: [] } });
  ok(high.result.gate === "escalate", "claims escalate");
  const aml = evaluateDecision(amlTable, { agent: { pep: true, sanctions: false, riskScore: 0.2, confidence: 0.9 } });
  ok(aml.result.gate === "escalate", "aml");
  const credit = evaluateDecision(creditTable, { agent: { dscr: 1.5, limitOk: true, confidence: 0.9 } });
  ok(credit.result.gate === "approve", "credit");
  ok(claimsTriage.kind === "claims" && amlKyc.kind === "aml" && creditUw.kind === "credit", "templates");
});

await test("BYO endpoint stays in memory and is labelled not persisted", () => {
  const ep = memoryEndpoint({ url: "http://127.0.0.1/v1/chat/completions", apiKey: "secret" });
  ok(ep.persisted === false, "memory only");
});

if (failures.length) {
  console.error("agent_step FAILED:\n  " + failures.join("\n  "));
  process.exit(1);
}
console.log("agent_step OK (" + passed + " tests)");
