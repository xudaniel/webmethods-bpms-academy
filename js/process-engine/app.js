// Process Engine Studio UI (engine.html). Same client API for local and remote runtimes.
import { createBrowserEngine } from "./browser-runtime.js";
import { createLocalClient, createRemoteClient } from "./client.js";
import { templates } from "./templates.js";
import { createStudioUi } from "./studio-ui.js";

const L = window.L || ((en) => en);
const $ = (id) => document.getElementById(id);
const toast = (msg, bad) => {
  const el = $("pe-toast");
  el.hidden = false;
  el.textContent = msg;
  el.classList.toggle("bad", !!bad);
};

let engine = null;
let client = null;
let currentDef = templates[0];
let currentInst = null;
let snapshot = null;
let studio = null;
let connecting = null;

async function ready() {
  if (connecting) await connecting;
  if (!client) throw new Error("engine is not connected");
}

function labelOf(node) {
  if (!node) return "";
  if (node.name && typeof node.name === "object") return window.LANG === "zh" ? node.name.zh : node.name.en;
  return node.name || node.id;
}

function tokenClass(tokens, nodeId) {
  const hit = tokens.filter((t) => t.nodeId === nodeId);
  if (hit.some((t) => t.status === "Failed")) return "bad";
  if (hit.some((t) => t.status === "Waiting")) return "hold";
  if (hit.some((t) => t.status === "Active")) return "run";
  if (hit.some((t) => t.status === "Completed")) return "ok";
  return "";
}

function renderGraph() {
  const box = $("pe-graph");
  const def = currentDef;
  if (!def) { box.innerHTML = ""; return; }
  const tokens = (snapshot && snapshot.tokens) || [];
  const nodes = def.nodes || [];
  const w = Math.max(320, Math.min(980, box.clientWidth || 640));
  const cols = Math.max(1, Math.floor(w / 150));
  const positions = {};
  nodes.forEach((n, i) => {
    positions[n.id] = { x: 20 + (i % cols) * 150, y: 20 + Math.floor(i / cols) * 70 };
  });
  const height = 40 + Math.ceil(nodes.length / cols) * 70;
  const lines = (def.flows || []).map((f) => {
    const a = positions[f.from], b = positions[f.to];
    if (!a || !b) return "";
    return `<line x1="${a.x + 55}" y1="${a.y + 18}" x2="${b.x + 55}" y2="${b.y + 18}" stroke="#8d8d8d" />`;
  }).join("");
  const rects = nodes.map((n) => {
    const p = positions[n.id];
    const cls = tokenClass(tokens, n.id);
    return `<g class="pe-node ${cls}" data-id="${n.id}"><rect x="${p.x}" y="${p.y}" width="110" height="36" rx="8"></rect><text x="${p.x + 55}" y="${p.y + 22}" text-anchor="middle">${labelOf(n)}</text></g>`;
  }).join("");
  box.innerHTML = `<svg viewBox="0 0 ${w} ${height}" width="100%" height="${height}" role="img">${lines}${rects}</svg>`;
}

async function refresh() {
  if (!client) return;
  try {
    const health = await client.health();
    $("pe-health").textContent = (health.mode || client.mode) + " · " + (health.store || health.status || "UP");
    $("pe-health").className = "lab-status ok";
  } catch (e) {
    $("pe-health").textContent = L("Server offline", "服务器离线");
    $("pe-health").className = "lab-status bad";
  }
  $("pe-clock").textContent = engine && engine.clock ? new Date(engine.clock.now()).toISOString().replace(".000Z", "Z") : new Date().toISOString();
  $("pe-ir").textContent = JSON.stringify(currentDef, null, 2);
  if (studio) studio.syncFromDefinition(currentDef);
  if (currentInst) {
    const got = await client.getInstance(currentInst.id);
    snapshot = got.snapshot;
    currentInst = snapshot.instance;
    $("pe-status").textContent = L(
      `Instance ${currentInst.id}: ${currentInst.status}`,
      `实例 ${currentInst.id}：${currentInst.status}`
    );
    $("pe-pipeline").value = JSON.stringify(currentInst.pipeline, null, 2);
    $("pe-audit").textContent = (snapshot.audit || []).map((a) => `${a.op} ${a.nodeId || ""} ${a.tokenId || ""}`).join("\n");
  }
  const tasks = await client.listTasks();
  const rows = (tasks.tasks || []).filter((t) => !currentInst || t.instanceId === currentInst.id);
  $("pe-inbox").innerHTML = rows.length ? rows.map((t) => `
    <div class="lab-actions" data-task="${t.taskID}">
      <span class="lab-status ${t.status === "Completed" ? "ok" : "run"}">${t.taskID} · ${t.name} · ${t.status}</span>
      <button class="btn" type="button" data-act="approve">${L("Approve", "批准")}</button>
      <button class="btn secondary" type="button" data-act="reject">${L("Reject", "拒绝")}</button>
    </div>`).join("") : `<p class="lab-empty">${L("No open tasks.", "没有待办任务。")}</p>`;
  const dlq = await client.listDlq();
  $("pe-dlq").textContent = JSON.stringify(dlq.dlq || [], null, 2);
  renderGraph();
}

async function connect(mode) {
  if (mode === "remote") {
    client = createRemoteClient("http://localhost:8790");
    engine = null;
  } else {
    engine = await createBrowserEngine({ taskEngine: window.TASK_ENGINE, taskData: window.TASK_ENGINE_DATA });
    client = createLocalClient(engine);
  }
  const defs = await client.listDefinitions();
  if (defs.definitions && defs.definitions.length) {
    currentDef = defs.definitions.find((d) => d.id === $("pe-template").value) || defs.definitions[0];
  }
  await refresh();
}

function fillTemplates() {
  $("pe-template").innerHTML = templates.map((t) => `<option value="${t.id}">${labelOf({ name: t.name, id: t.id })}</option>`).join("");
}

fillTemplates();
$("pe-mode").addEventListener("change", () => connect($("pe-mode").value).catch((e) => toast(e.message, true)));
$("pe-load").addEventListener("click", async () => {
  await ready();
  const id = $("pe-template").value;
  currentDef = templates.find((t) => t.id === id) || templates[0];
  await client.deploy({ definition: currentDef });
  toast(L("Template loaded.", "模板已加载。"));
  await refresh();
});
$("pe-export").addEventListener("click", async () => {
  const xml = await client.exportXml(currentDef.id);
  const blob = new Blob([xml.xml || xml.raw || ""], { type: "application/xml" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = currentDef.id + ".bpmn";
  a.click();
});
$("pe-import").addEventListener("change", async (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const xml = await file.text();
  const deployed = await client.deploy({ xml });
  currentDef = deployed.definition;
  toast(L("BPMN imported.", "BPMN 已导入。"));
  await refresh();
});
$("pe-start").addEventListener("click", async () => {
  await ready();
  $("pe-corr").value = $("pe-order").value;
  const started = await client.start(currentDef.id, {
    orderId: $("pe-order").value,
    amount: Number($("pe-amount").value),
    tier: "STD",
    items: ["sku-a", "sku-b"],
    n: 0
  });
  currentInst = started.instance;
  snapshot = started.snapshot;
  toast(L("Instance started.", "实例已启动。"));
  await refresh();
});
$("pe-step").addEventListener("click", async () => {
  if (!currentInst) return;
  await client.step(currentInst.id);
  await refresh();
});
$("pe-auto").addEventListener("click", async () => {
  if (!currentInst) return;
  if (engine) await engine.run(currentInst.id);
  await refresh();
});
$("pe-tick").addEventListener("click", async () => { await client.advance(30000); await refresh(); });
$("pe-sla").addEventListener("click", async () => { await client.advance(24 * 3600000); await refresh(); });
$("pe-save-pipe").addEventListener("click", async () => {
  if (!currentInst) return;
  await client.editPipeline(currentInst.id, JSON.parse($("pe-pipeline").value || "{}"));
  toast(L("Pipeline saved.", "管道已保存。"));
  await refresh();
});
$("pe-send").addEventListener("click", async () => {
  const result = await client.correlate({
    message: $("pe-msg").value,
    correlationKey: $("pe-corr").value,
    payload: { shipped: true },
    idempotencyKey: $("pe-idem").value
  });
  toast(result.delivered ? L("Message delivered.", "消息已送达。") : (result.buffered ? L("Message buffered.", "消息已缓冲。") : L("Message captured.", "消息已收下。")));
  await refresh();
});
$("pe-replay").addEventListener("click", async () => {
  const dlq = await client.listDlq();
  if (dlq.dlq && dlq.dlq[0]) await client.replayDlq(dlq.dlq[0].id);
  await refresh();
});
$("pe-inbox").addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-act]");
  if (!btn) return;
  const taskId = btn.parentElement.dataset.task;
  const decision = btn.dataset.act === "reject" ? "Reject" : "Approve";
  await client.completeTask(taskId, "sam", { decision, approved: decision === "Approve" ? "true" : "false" });
  await refresh();
});
$("pe-suspend").addEventListener("click", async () => { if (currentInst) { await client.suspend(currentInst.id); await refresh(); } });
$("pe-resume").addEventListener("click", async () => { if (currentInst) { await client.resume(currentInst.id); await refresh(); } });
$("pe-cancel").addEventListener("click", async () => { if (currentInst) { await client.cancel(currentInst.id); await refresh(); } });
$("pe-resubmit").addEventListener("click", async () => {
  if (!currentInst) return;
  let patch = {};
  try { patch = JSON.parse($("pe-pipeline").value || "{}"); } catch (e) { return toast(L("Pipeline JSON is invalid.", "管道 JSON 无效。"), true); }
  await client.resubmit(currentInst.id, $("pe-stepid").value, patch);
  await refresh();
});

studio = createStudioUi({
  toast,
  refresh,
  client: () => client,
  instance: () => currentInst,
  setDefinition: (d) => { currentDef = d; },
  setInstance: (i) => { currentInst = i; }
});
connecting = connect("local").catch((e) => toast(e.message, true));
window.PE_APP = { refresh, client: () => client, studio: () => studio };
