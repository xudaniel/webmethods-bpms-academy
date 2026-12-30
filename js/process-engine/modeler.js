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
  { type: NODE.OR, kind: "or", label: { en: "Inclusive Gateway", zh: "包容网关" } },
  { type: NODE.SUB, kind: "sub", label: { en: "Subprocess", zh: "子流程" } },
  { type: NODE.CALL, kind: "call", label: { en: "Call Activity", zh: "调用活动" } },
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
  inclusiveGateway: "or",
  subProcess: "sub",
  callActivity: "call",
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
    subProcesses: [],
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
  model.subProcesses = clone(def.subProcesses || []);
  model.layout = clone(def.layout || {});
  ensureLayout(model);
  return model;
}

export function toDefinition(model) {
  return {
    id: model.id,
    name: model.name,
    nodes: clone(model.nodes || []),
    flows: clone(model.flows || []),
    boundaryEvents: clone(model.boundaryEvents || []),
    subProcesses: clone(model.subProcesses || []),
    layout: clone(model.layout || {}),
    enabled: true
  };
}

export function scopeGraph(model, scopeId) {
  if (!scopeId) return { nodes: model.nodes || [], flows: model.flows || [], scopeId: null };
  const sp = (model.subProcesses || []).find((s) => s.id === scopeId);
  return sp ? { nodes: sp.nodes || [], flows: sp.flows || [], scopeId } : { nodes: [], flows: [], scopeId };
}

function usedIds(model) {
  const ids = new Set();
  const mark = (id) => { if (id) ids.add(id); };
  (model.nodes || []).forEach((n) => mark(n.id));
  (model.flows || []).forEach((f) => mark(f.id));
  (model.boundaryEvents || []).forEach((b) => mark(b.id));
  (model.subProcesses || []).forEach((sp) => {
    mark(sp.id);
    (sp.nodes || []).forEach((n) => mark(n.id));
    (sp.flows || []).forEach((f) => mark(f.id));
  });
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
  if (type === NODE.OR) return { id, type, name: { en: "Inclusive", zh: "包容" } };
  if (type === NODE.CALL) return { id, type, calledElement: "CreditCheck", name: { en: "Call", zh: "调用" } };
  if (type === NODE.CATCH) return { id, type, event: "timer", duration: "PT30S", name: { en: "Wait", zh: "等待" } };
  return { id, type, name: id };
}

function innerDefault(model, scopeId) {
  const startId = nextId(model, "innerStart");
  const workId = nextId(Object.assign({}, model, { nodes: (model.nodes || []).concat([{ id: startId }]) }), "innerSvc");
  const endId = nextId(Object.assign({}, model, { nodes: (model.nodes || []).concat([{ id: startId }, { id: workId }]) }), "innerEnd");
  return {
    id: scopeId,
    nodes: [
      { id: startId, type: NODE.START, scope: scopeId, name: { en: "Inner start", zh: "内部开始" } },
      { id: workId, type: NODE.SERVICE, service: "echo", scope: scopeId, name: { en: "Inner work", zh: "内部工作" } },
      { id: endId, type: NODE.END, scope: scopeId, name: { en: "Inner end", zh: "内部结束" } }
    ],
    flows: [
      { id: nextId(model, "if"), from: startId, to: workId },
      { id: nextId(Object.assign({}, model, { flows: (model.flows || []).concat([{ id: "if-tmp" }]) }), "if"), from: workId, to: endId }
    ]
  };
}

export function addNode(model, type, at, scopeId) {
  const next = clone(model);
  next.subProcesses = next.subProcesses || [];
  const prefix = PREFIX[type] || "n";
  const id = nextId(next, prefix);
  const pos = at || { x: 40 + ((scopeGraph(next, scopeId).nodes.length) % 4) * 150, y: 40 + Math.floor(scopeGraph(next, scopeId).nodes.length / 4) * 80 };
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
  if (type === NODE.SUB) {
    next.nodes.push({ id, type, subProcessId: id, name: { en: "Subprocess", zh: "子流程" } });
    next.subProcesses.push(innerDefault(next, id));
    next.layout[id] = { x: pos.x, y: pos.y };
    return { model: next, id };
  }
  const node = defaultNode(type, id);
  if (scopeId) {
    node.scope = scopeId;
    const sp = next.subProcesses.find((s) => s.id === scopeId);
    if (sp) sp.nodes.push(node);
  } else {
    next.nodes.push(node);
  }
  next.layout[id] = { x: pos.x, y: pos.y };
  return { model: next, id };
}

export function moveNode(model, id, x, y) {
  const next = clone(model);
  next.layout[id] = { x: Math.max(8, x), y: Math.max(8, y) };
  return next;
}

export function connect(model, from, to, extra, scopeId) {
  const next = clone(model);
  if (!from || !to || from === to) return next;
  const id = nextId(next, "f");
  const flow = Object.assign({ id, from, to }, extra || {});
  const graph = scopeId ? next.subProcesses.find((s) => s.id === scopeId) : next;
  if (!graph) return next;
  graph.flows = graph.flows || [];
  graph.flows.push(flow);
  const src = (graph.nodes || []).find((n) => n.id === from) || next.nodes.find((n) => n.id === from);
  if (src && (src.type === NODE.XOR || src.type === NODE.OR) && flow.default) src.default = id;
  const boundary = next.boundaryEvents.find((b) => b.id === from);
  if (boundary) boundary.to = to;
  return next;
}

function findNode(model, id) {
  const top = (model.nodes || []).find((n) => n.id === id);
  if (top) return top;
  for (const sp of model.subProcesses || []) {
    const hit = (sp.nodes || []).find((n) => n.id === id);
    if (hit) return hit;
  }
  return (model.boundaryEvents || []).find((b) => b.id === id) || null;
}

export function updateNode(model, id, patch) {
  const next = clone(model);
  const node = findNode(next, id);
  if (node) Object.assign(node, patch || {});
  if (patch && patch.id && patch.id !== id) renameId(next, id, patch.id);
  return next;
}

export function updateFlow(model, id, patch) {
  const next = clone(model);
  const graphs = [next].concat(next.subProcesses || []);
  let flow = null;
  graphs.forEach((g) => { if (!flow) flow = (g.flows || []).find((f) => f.id === id); });
  if (!flow) return next;
  Object.assign(flow, patch || {});
  if (patch && patch.default) {
    const src = findNode(next, flow.from);
    if (src) src.default = flow.id;
    graphs.forEach((g) => (g.flows || []).forEach((f) => { if (f.from === flow.from && f.id !== flow.id) f.default = false; }));
    flow.default = true;
  }
  return next;
}

export function removeItem(model, id) {
  const next = clone(model);
  next.nodes = next.nodes.filter((n) => n.id !== id);
  next.boundaryEvents = next.boundaryEvents.filter((b) => b.id !== id && b.attachedTo !== id);
  next.flows = next.flows.filter((f) => f.id !== id && f.from !== id && f.to !== id);
  next.subProcesses = (next.subProcesses || []).filter((sp) => sp.id !== id);
  (next.subProcesses || []).forEach((sp) => {
    sp.nodes = (sp.nodes || []).filter((n) => n.id !== id);
    sp.flows = (sp.flows || []).filter((f) => f.id !== id && f.from !== id && f.to !== id);
  });
  delete next.layout[id];
  return next;
}

function renameId(model, from, to) {
  if (!to || from === to) return;
  const rename = (n) => { if (n.id === from) n.id = to; };
  model.nodes.forEach(rename);
  (model.subProcesses || []).forEach((sp) => {
    if (sp.id === from) sp.id = to;
    (sp.nodes || []).forEach((n) => { rename(n); if (n.scope === from) n.scope = to; });
    (sp.flows || []).forEach((f) => {
      if (f.from === from) f.from = to;
      if (f.to === from) f.to = to;
    });
  });
  model.nodes.forEach((n) => { if (n.subProcessId === from) n.subProcessId = to; });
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
  (model.subProcesses || []).forEach((sp) => (sp.nodes || []).forEach((n) => all.push(n)));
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
  (model.subProcesses || []).forEach((sp) => {
    (sp.nodes || []).forEach((n) => mark(n.id));
    (sp.flows || []).forEach((f) => mark(f.id));
  });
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
    const node = (model.nodes || []).find((n) => n.id === id);
    if (node && node.type === NODE.SUB) {
      const sp = (model.subProcesses || []).find((s) => s.id === (node.subProcessId || node.id));
      const innerStart = sp && (sp.nodes || []).find((n) => n.type === NODE.START);
      if (innerStart) q.push(innerStart.id);
      (sp && sp.flows || []).forEach((f) => q.push(f.to));
    }
  }
  return seen;
}

function gatewayDefaultIssues(nodes, flows, issues, type, code) {
  nodes.filter((n) => n.type === type).forEach((gw) => {
    const out = flows.filter((f) => f.from === gw.id);
    if (out.length > 1 && !gw.default && !out.some((f) => f.default)) {
      issues.push(diag(code, gw.id + " needs a Default flow", { nodeId: gw.id }));
    }
  });
}

function validateScope(nodes, flows, issues, label) {
  if (!nodes.some((n) => n.type === NODE.START)) issues.push(diag("SUB_START", label + " is missing a start event"));
  if (!nodes.some((n) => n.type === NODE.END)) issues.push(diag("SUB_END", label + " is missing an end event"));
  gatewayDefaultIssues(nodes, flows, issues, NODE.XOR, "XOR_DEFAULT");
  gatewayDefaultIssues(nodes, flows, issues, NODE.OR, "OR_DEFAULT");
}

export function validateModel(model, knownIds) {
  const issues = [];
  const nodes = model.nodes || [];
  const flows = model.flows || [];
  const ids = new Set(nodes.map((n) => n.id).concat((model.boundaryEvents || []).map((b) => b.id)));
  (model.subProcesses || []).forEach((sp) => (sp.nodes || []).forEach((n) => ids.add(n.id)));
  if (!nodes.some((n) => n.type === NODE.START)) issues.push(diag("NO_START", "Missing start event"));
  if (!nodes.some((n) => n.type === NODE.END)) issues.push(diag("NO_END", "Missing end event"));
  collectIds(model).forEach((id) => issues.push(diag("DUP_ID", "Duplicate id " + id, { nodeId: id })));
  const seen = reachable(model);
  nodes.forEach((n) => {
    if (n.type !== NODE.START && !seen.has(n.id)) issues.push(diag("ORPHAN", "Orphan node " + n.id, { nodeId: n.id }));
  });
  gatewayDefaultIssues(nodes, flows, issues, NODE.XOR, "XOR_DEFAULT");
  gatewayDefaultIssues(nodes, flows, issues, NODE.OR, "OR_DEFAULT");
  flows.forEach((f) => {
    if (!ids.has(f.from) || !ids.has(f.to)) issues.push(diag("BAD_FLOW", "Flow " + f.id + " points at a missing node", { flowId: f.id }));
  });
  (model.boundaryEvents || []).forEach((b) => {
    if (!nodes.some((n) => n.id === b.attachedTo)) {
      issues.push(diag("BAD_BOUNDARY", "Boundary " + b.id + " is not attached", { nodeId: b.id }));
    }
  });
  nodes.filter((n) => n.type === NODE.CALL).forEach((n) => {
    if (!n.calledElement) issues.push(diag("CALL_TARGET", "Call activity " + n.id + " has no called model", { nodeId: n.id }));
    else if (knownIds && knownIds.indexOf(n.calledElement) < 0 && n.calledElement !== model.id) {
      issues.push(diag("CALL_MISSING", "Call activity " + n.id + " points at missing model " + n.calledElement, { nodeId: n.id }));
    }
  });
  const allNodes = nodes.concat(...(model.subProcesses || []).map((sp) => sp.nodes || []));
  allNodes.filter((n) => n.loop).forEach((n) => {
    if (!n.loop.max) issues.push(diag("LOOP_MAX", "Loop on " + n.id + " needs Maximum Iterations", { nodeId: n.id }));
  });
  nodes.filter((n) => n.type === NODE.AND && incomingCount(flows, n.id) > 1 && !n.joinTimeout).forEach((n) => {
    issues.push(diag("JOIN_TIMEOUT", "AND join " + n.id + " should set a join timeout", { nodeId: n.id, severity: "warning" }));
  });
  (model.subProcesses || []).forEach((sp) => validateScope(sp.nodes || [], sp.flows || [], issues, "Subprocess " + sp.id));
  nodes.filter((n) => n.type === NODE.SUB).forEach((n) => {
    if (!(model.subProcesses || []).some((sp) => sp.id === (n.subProcessId || n.id))) {
      issues.push(diag("SUB_BODY", "Subprocess " + n.id + " has no inner graph", { nodeId: n.id }));
    }
  });
  return issues;
}

function incomingCount(flows, id) {
  return (flows || []).filter((f) => f.to === id).length;
}

export function importModelFromIr(def) {
  return fromDefinition(def);
}

export { findNode };
