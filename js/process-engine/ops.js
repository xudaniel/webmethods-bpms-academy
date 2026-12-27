// Day-2 operations helpers: versions, migration, load, storage cleaner. Teaching simulation, not IBM software.
import { clone } from "./util.js";
import { NODE } from "./ir.js";

export function versionedId(base, version) {
  return String(base) + ":v" + String(version);
}

export const opsV1 = {
  id: "OpsClaim:v1",
  family: "OpsClaim",
  version: 1,
  name: { en: "Claims intake v1", zh: "理赔受理 v1" },
  nodes: [
    { id: "start", type: "startEvent", name: { en: "Start", zh: "开始" } },
    { id: "intake", type: "serviceTask", service: "echo", name: { en: "Intake", zh: "受理" } },
    { id: "review", type: "userTask", role: "Managers", sla: "PT24H", name: { en: "Review", zh: "复核" } },
    { id: "gate", type: "exclusiveGateway", default: "f-ok", name: { en: "Amount?", zh: "金额？" } },
    { id: "pay", type: "serviceTask", service: "echo", name: { en: "Pay", zh: "支付" } },
    { id: "end", type: "endEvent", name: { en: "End", zh: "结束" } }
  ],
  flows: [
    { id: "f1", from: "start", to: "intake" },
    { id: "f2", from: "intake", to: "review" },
    { id: "f3", from: "review", to: "gate" },
    { id: "f-hi", from: "gate", to: "pay", condition: "pipeline.amount > 1000" },
    { id: "f-ok", from: "gate", to: "pay" },
    { id: "f4", from: "pay", to: "end" }
  ],
  boundaryEvents: []
};

export const opsV2 = {
  id: "OpsClaim:v2",
  family: "OpsClaim",
  version: 2,
  name: { en: "Claims intake v2", zh: "理赔受理 v2" },
  nodes: [
    { id: "start", type: "startEvent", name: { en: "Start", zh: "开始" } },
    { id: "intake", type: "serviceTask", service: "echo", name: { en: "Intake", zh: "受理" } },
    { id: "fraud", type: "serviceTask", service: "echo", name: { en: "Fraud screen", zh: "欺诈筛查" } },
    { id: "review", type: "userTask", role: "Managers", sla: "PT8H", name: { en: "Review", zh: "复核" } },
    { id: "gate", type: "exclusiveGateway", default: "f-ok", name: { en: "Amount?", zh: "金额？" } },
    { id: "pay", type: "serviceTask", service: "echo", name: { en: "Pay", zh: "支付" } },
    { id: "end", type: "endEvent", name: { en: "End", zh: "结束" } }
  ],
  flows: [
    { id: "f1", from: "start", to: "intake" },
    { id: "f1b", from: "intake", to: "fraud" },
    { id: "f2", from: "fraud", to: "review" },
    { id: "f3", from: "review", to: "gate" },
    { id: "f-hi", from: "gate", to: "pay", condition: "pipeline.amount > 2500" },
    { id: "f-ok", from: "gate", to: "pay" },
    { id: "f4", from: "pay", to: "end" }
  ],
  boundaryEvents: []
};

export const defaultMapping = [
  { from: "start", to: "start" },
  { from: "intake", to: "intake" },
  { from: "review", to: "review" },
  { from: "gate", to: "gate" },
  { from: "pay", to: "pay" },
  { from: "end", to: "end" }
];

function nodeMap(def) {
  const map = {};
  (def.nodes || []).forEach((n) => { map[n.id] = n; });
  return map;
}

export function validateMigration(v1, v2, mapping, tokens) {
  const issues = [];
  const fromNodes = nodeMap(v1);
  const toNodes = nodeMap(v2);
  const table = {};
  (mapping || []).forEach((row) => { table[row.from] = row.to; });
  (tokens || []).forEach((tok) => {
    const dest = table[tok.nodeId];
    if (!dest) issues.push({ code: "UNMAPPED", nodeId: tok.nodeId, message: "Active step " + tok.nodeId + " has no mapping" });
    else if (!toNodes[dest]) issues.push({ code: "MISSING", nodeId: tok.nodeId, message: "Mapped step " + dest + " is not in v2" });
    const src = fromNodes[tok.nodeId];
    if (src && (src.type === NODE.USER || src.type === NODE.CATCH) && dest && !toNodes[dest]) {
      issues.push({ code: "WAIT_REMOVED", nodeId: tok.nodeId, message: "Removing an active wait state is unsafe" });
    }
    if (tok.wait && dest && toNodes[dest] && toNodes[dest].type !== src.type) {
      issues.push({ code: "WAIT_TYPE", nodeId: tok.nodeId, message: "Wait state type changed; migration blocked" });
    }
  });
  Object.keys(fromNodes).forEach((id) => {
    const src = fromNodes[id];
    if ((src.type === NODE.USER || src.type === NODE.CATCH) && table[id] && !toNodes[table[id]]) {
      issues.push({ code: "WAIT_REMOVED", nodeId: id, message: "Removing wait state " + id + " is unsafe" });
    }
  });
  return { ok: issues.length === 0, issues };
}

export function previewMigration(instances, mapping) {
  return (instances || []).map((inst) => ({
    id: inst.id,
    from: inst.definitionId,
    tokens: (inst.tokens || []).map((t) => ({
      tokenId: t.id,
      from: t.nodeId,
      to: ((mapping || []).find((m) => m.from === t.nodeId) || {}).to || null
    }))
  }));
}

export function applyMigration(instance, tokens, mapping, v2Id) {
  const table = {};
  (mapping || []).forEach((row) => { table[row.from] = row.to; });
  const nextInst = clone(instance);
  nextInst.definitionId = v2Id;
  nextInst.migratedFrom = instance.definitionId;
  const nextTokens = (tokens || []).map((t) => {
    const copy = clone(t);
    if (table[t.nodeId]) copy.nodeId = table[t.nodeId];
    return copy;
  });
  return { instance: nextInst, tokens: nextTokens };
}

export function percentile(values, p) {
  const list = (values || []).slice().sort((a, b) => a - b);
  if (!list.length) return 0;
  const idx = Math.min(list.length - 1, Math.max(0, Math.ceil((p / 100) * list.length) - 1));
  return list[idx];
}

export function createLoadState() {
  return {
    started: 0,
    completed: 0,
    failed: 0,
    dlq: 0,
    queue: 0,
    auditRows: 0,
    reclaimed: 0,
    latencies: [],
    series: []
  };
}

export function tickLoad(state, opts) {
  const o = opts || {};
  const n = Math.max(1, Number(o.batch) || 1);
  const fault = Math.max(0, Math.min(1, Number(o.faultRate) || 0));
  const qos = o.qos === "volatile" ? "volatile" : "persisted";
  let failed = 0;
  for (let i = 0; i < n; i++) {
    state.started += 1;
    state.queue += 1;
    const latency = 8 + ((state.started * 17) % 40);
    state.latencies.push(latency);
    const hit = ((state.started * 13) % 100) / 100 < fault;
    if (hit) {
      failed += 1;
      state.failed += 1;
      state.dlq += 1;
    } else {
      state.completed += 1;
    }
    state.queue = Math.max(0, state.queue - 1);
    if (qos === "persisted") state.auditRows += 4;
  }
  const cleaner = o.cleaner || {};
  if (cleaner.enabled !== false && state.auditRows > (cleaner.retain || 40)) {
    const drop = Math.min(state.auditRows - (cleaner.retain || 40), cleaner.batch || 12);
    state.auditRows -= drop;
    state.reclaimed += drop;
  }
  const point = {
    t: state.series.length,
    throughput: n,
    p50: percentile(state.latencies.slice(-50), 50),
    p95: percentile(state.latencies.slice(-50), 95),
    queue: state.queue,
    dlq: state.dlq,
    auditRows: state.auditRows,
    reclaimed: state.reclaimed
  };
  state.series.push(point);
  return point;
}

export function svgChart(series, key, width, height) {
  const w = width || 320;
  const h = height || 90;
  const pts = series || [];
  if (!pts.length) return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}"></svg>`;
  const max = Math.max(1, ...pts.map((p) => Number(p[key]) || 0));
  const d = pts.map((p, i) => {
    const x = (i / Math.max(1, pts.length - 1)) * (w - 8) + 4;
    const y = h - 6 - ((Number(p[key]) || 0) / max) * (h - 12);
    return (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
  }).join(" ");
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img"><path d="${d}" fill="none" stroke="#0f62fe" stroke-width="2"/></svg>`;
}
