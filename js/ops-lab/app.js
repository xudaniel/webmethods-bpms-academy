// Day-2 operations lab UI. Teaching simulation, not IBM software.
import { createBrowserEngine } from "../process-engine/browser-runtime.js";
import { opsV1, opsV2, defaultMapping, validateMigration, previewMigration, applyMigration, createLoadState, tickLoad, svgChart } from "../process-engine/ops.js";
import { auditToOtlp } from "../process-engine/otlp.js";

const L = window.L || ((en) => en);
const $ = (id) => document.getElementById(id);

let engine = null;
let inflight = [];
let mapping = defaultMapping.slice();
let load = createLoadState();
let lastOtlp = { resourceSpans: [] };

function toast(msg, bad) {
  const el = $("op-toast");
  el.hidden = false;
  el.textContent = msg;
  el.classList.toggle("bad", !!bad);
}

async function boot() {
  engine = await createBrowserEngine({
    templates: false,
    taskEngine: window.TASK_ENGINE,
    taskData: window.TASK_ENGINE_DATA
  });
}

async function deployV1() {
  await engine.deploy(opsV1);
  toast(L("v1 deployed.", "v1 已部署。"));
}

async function spawnPaused() {
  const n = Number($("op-n").value) || 3;
  inflight = [];
  for (let i = 0; i < n; i++) {
    const inst = await engine.start(opsV1.id, { claimId: "C-" + (i + 1), amount: 800 + i * 400 });
    const snap = await engine.snapshot(inst.id);
    inflight.push({ instance: snap.instance, tokens: snap.tokens });
  }
  renderInstances();
}

async function deployV2() {
  await engine.deploy(opsV2);
  toast(L("v2 deployed. Existing v1 instances keep running on v1.", "v2 已部署。已有 v1 实例继续跑在 v1 上。"));
  await startOnV2();
  renderInstances();
}

async function startOnV2() {
  const inst = await engine.start(opsV2.id, { claimId: "C-NEW", amount: 900 });
  $("op-new").textContent = inst.id + " · " + inst.definitionId + " · " + inst.status;
}

function renderInstances() {
  $("op-list").innerHTML = inflight.map((row) => {
    const tok = (row.tokens || []).map((t) => t.nodeId + ":" + t.status).join(", ");
    return `<tr><td>${row.instance.id}</td><td>${row.instance.definitionId}</td><td>${row.instance.status}</td><td>${tok}</td></tr>`;
  }).join("") || `<tr><td colspan="4">${L("No in-flight instances.", "没有在途实例。")}</td></tr>`;
}

function currentTokens() {
  return inflight.flatMap((row) => row.tokens || []);
}

function dryRun() {
  const check = validateMigration(opsV1, opsV2, mapping, currentTokens());
  $("op-preview").textContent = JSON.stringify({ check, preview: previewMigration(inflight.map((r) => Object.assign({}, r.instance, { tokens: r.tokens })), mapping) }, null, 2);
  return check;
}

async function migrate() {
  const check = dryRun();
  if (!check.ok) { toast(check.issues[0].message, true); return; }
  const audit = [];
  for (const row of inflight) {
    if (row.instance.definitionId !== opsV1.id) continue;
    const moved = applyMigration(row.instance, row.tokens, mapping, opsV2.id);
    await engine.store.putInstance(moved.instance);
    for (const t of moved.tokens) await engine.store.putToken(t);
    audit.push({ id: moved.instance.id, from: opsV1.id, to: opsV2.id, at: engine.clock.now() });
    row.instance = moved.instance;
    row.tokens = moved.tokens;
  }
  $("op-mig-audit").textContent = JSON.stringify(audit, null, 2);
  toast(L("Safe batch migration finished.", "安全批量迁移已完成。"));
  renderInstances();
}

function runLoad() {
  const point = tickLoad(load, {
    batch: Number($("op-conc").value) || 4,
    faultRate: Number($("op-fault").value) || 0,
    qos: $("op-qos").value,
    cleaner: { enabled: true, retain: Number($("op-retain").value) || 40, batch: Number($("op-clean").value) || 12 }
  });
  $("op-chart-tp").innerHTML = svgChart(load.series, "throughput");
  $("op-chart-p95").innerHTML = svgChart(load.series, "p95");
  $("op-chart-q").innerHTML = svgChart(load.series, "queue");
  $("op-chart-dlq").innerHTML = svgChart(load.series, "dlq");
  $("op-chart-audit").innerHTML = svgChart(load.series, "auditRows");
  $("op-metrics").textContent = JSON.stringify(point, null, 2);
}

async function downloadOtlp() {
  const instances = await engine.listInstances();
  const first = instances[0];
  const audit = first ? (await engine.snapshot(first.id)).audit : [];
  lastOtlp = auditToOtlp(first ? first.id : "none", audit);
  const blob = new Blob([JSON.stringify(lastOtlp, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "otlp-trace.json";
  a.click();
}

$("op-map").value = JSON.stringify(mapping, null, 2);
$("op-deploy-v1").addEventListener("click", () => deployV1().catch((e) => toast(e.message, true)));
$("op-spawn").addEventListener("click", () => spawnPaused().catch((e) => toast(e.message, true)));
$("op-deploy-v2").addEventListener("click", () => deployV2().catch((e) => toast(e.message, true)));
$("op-dry").addEventListener("click", () => {
  try { mapping = JSON.parse($("op-map").value); } catch (e) { return toast(L("Mapping JSON is invalid.", "映射 JSON 无效。"), true); }
  dryRun();
});
$("op-migrate").addEventListener("click", () => migrate().catch((e) => toast(e.message, true)));
$("op-load").addEventListener("click", runLoad);
$("op-otlp").addEventListener("click", () => downloadOtlp().catch((e) => toast(e.message, true)));
$("op-unsafe").addEventListener("click", () => {
  mapping = defaultMapping.filter((r) => r.from !== "review");
  $("op-map").value = JSON.stringify(mapping, null, 2);
  dryRun();
});

boot().catch((e) => toast(e.message, true));
