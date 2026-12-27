// Zero-dependency BPMN 2.0 modeler IR. Isomorphic. Teaching simulation, not IBM software.
import { clone } from "./util.js";
import { NODE } from "./ir.js";

export const PALETTE = [
  { type: NODE.START, kind: "start", label: { en: "Start Event", zh: "开始事件" } },
  { type: NODE.SERVICE, kind: "service", label: { en: "Service Task", zh: "服务任务" } },
  { type: NODE.USER, kind: "user", label: { en: "User Task", zh: "用户任务" } },
  { type: NODE.RULE, kind: "rule", label: { en: "Rule Task (DMN)", zh: "规则任务（DMN）" } },
  { type: NODE.XOR, kind: "xor", label: { en: "Exclusive Gateway", zh: "排他网关" } },
  { type: NODE.AND, kind: "and", label: { en: "Parallel Gateway", zh: "并行网关" } },
  { type: NODE.CATCH, kind: "timer", label: { en: "Timer Event", zh: "定时事件" } },
  { type: "boundaryError", kind: "error", label: { en: "Boundary Error Event", zh: "边界错误事件" } },
  { type: NODE.END, kind: "end", label: { en: "End Event", zh: "结束事件" } }
];

const PREFIX = {
  startEvent: "start",
  serviceTask: "svc",
  userTask: "user",
  businessRuleTask: "rule",
  exclusiveGateway: "xor",
  parallelGateway: "and",
  intermediateCatchEvent: "timer",
  boundaryError: "err",
  endEvent: "end"
};

export function emptyModel(id) {
  return {
    id: id || "UntitledProcess",
    name: { en: "Untitled process", zh: "未命名流程" },
    nodes: [],
    flows: [],
    boundaryEvents: [],
    layout: {}
  };
}

export function fromDefinition(def) {
  const model = emptyModel(def && def.id);
  if (!def) return model;
  model.name = def.name || model.name;
  model.nodes = clone(def.nodes || []);
  model.flows = clone(def.flows || []);
  model.boundaryEvents = clone(def.boundaryEvents || []);
  model.layout = clone(def.layout || {});
  ensureLayout(model);
  return model;
}

export function toDefinition(model) {
  const def = {
    id: model.id,
    name: model.name,
    nodes: clone(model.nodes || []),
    flows: clone(model.flows || []),
    boundaryEvents: clone(model.boundaryEvents || []),
    layout: clone(model.layout || {}),
    enabled: true
  };
  return def;
}

function usedIds(model) {
  const ids = new Set();
  (model.nodes || []).forEach((n) => ids.add(n.id));
  (model.flows || []).forEach((f) => ids.add(f.id));
  (model.boundaryEvents || []).forEach((b) => ids.add(b.id));
  return ids;
}

export function nextId(model, prefix) {
  const ids = usedIds(model);
  let n = 1;
  while (ids.has(prefix + n)) n += 1;
  return prefix + n;
}

function defaultNode(type, id) {
  if (type === NODE.START) return { id, type, name: { en: "Start", zh: "开始" } };
  if (type === NODE.END) return { id, type, name: { en: "End", zh: "结束" } };
  if (type === NODE.SERVICE) return { id, type, service: "echo", retry: { max: 1, backoffMs: 10 }, name: { en: "Service", zh: "服务" } };
  if (type === NODE.USER) return { id, type, role: "Managers", sla: "PT24H", name: { en: "User task", zh: "用户任务" } };
  if (type === NODE.RULE) {
    return {
      id, type, name: { en: "Rule", zh: "规则" },
      decision: { hitPolicy: "FIRST", rules: [{ when: ["-"], then: { decision: "review" } }] }
    };
  }
  if (type === NODE.XOR) return { id, type, name: { en: "Decision", zh: "判断" } };
  if (type === NODE.AND) return { id, type, name: { en: "Parallel", zh: "并行" } };
  if (type === NODE.CATCH) return { id, type, event: "timer", duration: "PT30S", name: { en: "Wait", zh: "等待" } };
  return { id, type, name: id };
}

export function addNode(model, type, at) {
  const next = clone(model);
  const prefix = PREFIX[type] || "n";
  const id = nextId(next, prefix);
  const pos = at || { x: 40 + (next.nodes.length % 4) * 150, y: 40 + Math.floor(next.nodes.length / 4) * 80 };
  if (type === "boundaryError") {
    const host = (next.nodes || []).find((n) => n.type === NODE.SERVICE || n.type === NODE.USER);
    next.boundaryEvents.push({
      id, attachedTo: host ? host.id : "", event: "error", type: "error",
      errorCode: "Error", interrupting: true, to: "",
      name: { en: "Error", zh: "错误" }
    });
    next.layout[id] = { x: pos.x, y: pos.y };
    return { model: next, id };
  }
  next.nodes.push(defaultNode(type, id));
  next.layout[id] = { x: pos.x, y: pos.y };
  return { model: next, id };
}

export function moveNode(model, id, x, y) {
  const next = clone(model);
  next.layout[id] = { x: Math.max(8, x), y: Math.max(8, y) };
  return next;
}

export function connect(model, from, to, extra) {
  const next = clone(model);
  if (!from || !to || from === to) return next;
  const id = nextId(next, "f");
  const flow = Object.assign({ id, from, to }, extra || {});
  next.flows.push(flow);
  const src = next.nodes.find((n) => n.id === from);
  if (src && src.type === NODE.XOR && flow.default) src.default = id;
  const boundary = next.boundaryEvents.find((b) => b.id === from);
  if (boundary) boundary.to = to;
  return next;
}

export function updateNode(model, id, patch) {
  const next = clone(model);
  const node = next.nodes.find((n) => n.id === id);
  if (node) Object.assign(node, patch || {});
  const boundary = next.boundaryEvents.find((b) => b.id === id);
  if (boundary) Object.assign(boundary, patch || {});
  if (patch && patch.id && patch.id !== id) renameId(next, id, patch.id);
  return next;
}

export function updateFlow(model, id, patch) {
  const next = clone(model);
  const flow = next.flows.find((f) => f.id === id);
  if (!flow) return next;
  Object.assign(flow, patch || {});
  if (patch && patch.default) {
    const src = next.nodes.find((n) => n.id === flow.from);
    if (src) src.default = flow.id;
    next.flows.forEach((f) => { if (f.from === flow.from && f.id !== flow.id) f.default = false; });
    flow.default = true;
  }
  return next;
}

export function removeItem(model, id) {
  const next = clone(model);
  next.nodes = next.nodes.filter((n) => n.id !== id);
  next.boundaryEvents = next.boundaryEvents.filter((b) => b.id !== id && b.attachedTo !== id);
  next.flows = next.flows.filter((f) => f.id !== id && f.from !== id && f.to !== id);
  delete next.layout[id];
  return next;
}

function renameId(model, from, to) {
  if (!to || from === to) return;
  model.nodes.forEach((n) => { if (n.id === from) n.id = to; });
  model.boundaryEvents.forEach((b) => {
    if (b.id === from) b.id = to;
    if (b.attachedTo === from) b.attachedTo = to;
  });
  model.flows.forEach((f) => {
    if (f.from === from) f.from = to;
    if (f.to === from) f.to = to;
  });
  if (model.layout[from]) {
    model.layout[to] = model.layout[from];
    delete model.layout[from];
  }
}

export function ensureLayout(model) {
  const all = (model.nodes || []).concat(model.boundaryEvents || []);
  all.forEach((n, i) => {
    if (!model.layout[n.id]) {
      model.layout[n.id] = { x: 36 + (i % 4) * 150, y: 36 + Math.floor(i / 4) * 80 };
    }
  });
  return model;
}

function diag(code, message, extra) {
  return Object.assign({ code, message, severity: "error" }, extra || {});
}

function collectIds(model) {
  const seen = {};
  const dups = [];
  const mark = (id) => {
    if (!id) return;
    if (seen[id]) dups.push(id);
    seen[id] = true;
  };
  (model.nodes || []).forEach((n) => mark(n.id));
  (model.flows || []).forEach((f) => mark(f.id));
  (model.boundaryEvents || []).forEach((b) => mark(b.id));
  return dups;
}

function reachable(model) {
  const start = (model.nodes || []).find((n) => n.type === NODE.START);
  const seen = new Set();
  if (!start) return seen;
  const q = [start.id];
  while (q.length) {
    const id = q.shift();
    if (seen.has(id)) continue;
    seen.add(id);
    (model.flows || []).forEach((f) => { if (f.from === id) q.push(f.to); });
    (model.boundaryEvents || []).forEach((b) => { if (b.attachedTo === id && b.to) q.push(b.to); });
  }
  return seen;
}

export function validateModel(model) {
  const issues = [];
  const nodes = model.nodes || [];
  const flows = model.flows || [];
  const ids = new Set(nodes.map((n) => n.id).concat((model.boundaryEvents || []).map((b) => b.id)));
  if (!nodes.some((n) => n.type === NODE.START)) issues.push(diag("NO_START", "Missing start event"));
  if (!nodes.some((n) => n.type === NODE.END)) issues.push(diag("NO_END", "Missing end event"));
  collectIds(model).forEach((id) => issues.push(diag("DUP_ID", "Duplicate id " + id, { nodeId: id })));
  const seen = reachable(model);
  nodes.forEach((n) => {
    if (n.type !== NODE.START && !seen.has(n.id)) issues.push(diag("ORPHAN", "Orphan node " + n.id, { nodeId: n.id }));
  });
  nodes.filter((n) => n.type === NODE.XOR).forEach((gw) => {
    const out = flows.filter((f) => f.from === gw.id);
    if (out.length > 1 && !gw.default && !out.some((f) => f.default)) {
      issues.push(diag("XOR_DEFAULT", "Exclusive gateway " + gw.id + " needs a Default flow", { nodeId: gw.id }));
    }
  });
  flows.forEach((f) => {
    if (!ids.has(f.from) || !ids.has(f.to)) issues.push(diag("BAD_FLOW", "Flow " + f.id + " points at a missing node", { flowId: f.id }));
  });
  (model.boundaryEvents || []).forEach((b) => {
    if (!nodes.some((n) => n.id === b.attachedTo)) {
      issues.push(diag("BAD_BOUNDARY", "Boundary " + b.id + " is not attached", { nodeId: b.id }));
    }
  });
  return issues;
}

export function importModelFromIr(def) {
  return fromDefinition(def);
}
