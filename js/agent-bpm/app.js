// Agent × BPMS compliance lab UI. Teaching simulation, not IBM software.
import { runAgentStep, memoryEndpoint, createCircuit } from "../process-engine/agent-step.js";
import { evaluateDecision } from "../process-engine/dmn.js";
import { agentTemplates } from "../process-engine/agent-templates.js";

const L = window.L || ((en) => en);
const $ = (id) => document.getElementById(id);
const TE = window.TASK_ENGINE;
const DATA = window.TASK_ENGINE_DATA;

let template = agentTemplates[0];
let pipeline = Object.assign({}, template.startHint);
let lastAudit = null;
let gateTable = template.nodes.find((n) => n.id === "gate").decision;
let taskState = TE.create({ users: DATA.users, startClock: DATA.startClock }).newState();
const engine = TE.create({ users: DATA.users, startClock: DATA.startClock });
let circuit = createCircuit();
let endpoint = memoryEndpoint({});

function toast(msg, bad) {
  const el = $("ab-toast");
  el.hidden = false;
  el.textContent = msg;
  el.classList.toggle("bad", !!bad);
}

function labelOf(t) {
  return window.LANG === "zh" ? t.name.zh : t.name.en;
}

function fillTemplates() {
  $("ab-template").innerHTML = agentTemplates.map((t) => `<option value="${t.id}">${labelOf(t)}</option>`).join("");
}

function currentTemplate() {
  return agentTemplates.find((t) => t.id === $("ab-template").value) || agentTemplates[0];
}

function render() {
  $("ab-pipe").value = JSON.stringify(pipeline, null, 2);
  $("ab-audit").textContent = lastAudit ? JSON.stringify(lastAudit, null, 2) : L("No agent run yet.", "还没有运行智能体。");
  $("ab-gate").textContent = JSON.stringify(gateTable, null, 2);
  const tasks = engine.search(taskState, { includeTaskData: true }).tasks || [];
  $("ab-inbox").innerHTML = tasks.length ? tasks.map((t) => `
    <div class="lab-actions" data-task="${t.taskID}">
      <span class="lab-status ${t.status === "Completed" ? "ok" : "run"}">${t.taskID} · ${t.name} · ${t.status}</span>
      <button class="btn secondary" type="button" data-act="claim">${L("Claim", "认领")}</button>
      <button class="btn" type="button" data-act="approve">${L("Approve", "批准")}</button>
      <button class="btn secondary" type="button" data-act="reject">${L("Reject", "拒绝")}</button>
      <button class="btn secondary" type="button" data-act="override">${L("Override", "改判")}</button>
    </div>`).join("") : `<p class="lab-empty">${L("No open review tasks.", "没有待复核任务。")}</p>`;
}

async function runCase() {
  template = currentTemplate();
  gateTable = template.nodes.find((n) => n.id === "gate").decision;
  pipeline = Object.assign({}, template.startHint, JSON.parse($("ab-pipe").value || "{}"));
  const scenario = $("ab-scenario").value;
  const useByo = $("ab-byo").checked;
  endpoint = memoryEndpoint({
    url: $("ab-url").value.trim(),
    model: $("ab-model").value.trim(),
    apiKey: $("ab-key").value
  });
  const result = await runAgentStep({
    kind: template.kind,
    input: pipeline,
    scenario,
    endpoint: useByo && endpoint.url ? endpoint : null,
    budget: { maxTokens: Number($("ab-tokens").value) || 1200, timeoutMs: 2500, retries: 1 }
  }, { circuit });
  circuit = result.circuit || circuit;
  lastAudit = result.audit;
  if (!result.ok) {
    pipeline.agentError = result.error;
    toast(result.error, true);
    queueReview("agent-failed");
    render();
    return;
  }
  pipeline.agent = result.output;
  pipeline.confidence = result.output.confidence;
  const decision = evaluateDecision(gateTable, pipeline);
  Object.assign(pipeline, decision.result || {});
  if (pipeline.gate === "escalate") queueReview(pipeline.reason || "escalate");
  else pipeline.outcome = pipeline.gate;
  toast(L("Agent step finished: ", "智能体步骤完成：") + (pipeline.gate || "done"));
  render();
}

function queueReview(reason) {
  engine.queue(taskState, {
    taskTypeID: "AgentReview",
    name: labelOf(template) + " · " + reason,
    role: "Managers",
    slaHours: 24,
    TaskData: pipeline
  });
}

async function resubmit() {
  try { pipeline = JSON.parse($("ab-pipe").value || "{}"); } catch (e) { return toast(L("Pipeline JSON is invalid.", "管道 JSON 无效。"), true); }
  try { gateTable = JSON.parse($("ab-gate-edit").value || JSON.stringify(gateTable)); } catch (e) { return toast(L("Guardrail JSON is invalid.", "护栏 JSON 无效。"), true); }
  template.nodes.find((n) => n.id === "gate").decision = gateTable;
  await runCase();
}

fillTemplates();
$("ab-pipe").value = JSON.stringify(template.startHint, null, 2);
$("ab-run").addEventListener("click", () => runCase().catch((e) => toast(e.message, true)));
$("ab-resubmit").addEventListener("click", () => resubmit().catch((e) => toast(e.message, true)));
$("ab-template").addEventListener("change", () => {
  template = currentTemplate();
  pipeline = Object.assign({}, template.startHint);
  gateTable = template.nodes.find((n) => n.id === "gate").decision;
  $("ab-gate-edit").value = JSON.stringify(gateTable, null, 2);
  render();
});
$("ab-inbox").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-act]");
  if (!btn) return;
  const id = btn.parentElement.dataset.task;
  if (btn.dataset.act === "claim") engine.claim(taskState, id, "sam");
  else {
    engine.claim(taskState, id, "sam");
    const decision = btn.dataset.act === "reject" ? "Reject" : (btn.dataset.act === "override" ? "Override" : "Approve");
    engine.complete(taskState, id, "sam", { decision, gate: decision === "Reject" ? "reject" : "approve" });
    pipeline.human = decision;
    pipeline.outcome = pipeline.gate;
  }
  render();
});
$("ab-gate-edit").value = JSON.stringify(gateTable, null, 2);
render();
