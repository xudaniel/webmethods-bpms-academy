// Deterministic time-travel replay over the kernel audit log. Teaching simulation, not IBM software.
import { clone } from "./util.js";

function emptyFrame() {
  return {
    status: "None",
    tokens: [],
    pipeline: {},
    completed: [],
    failed: [],
    active: [],
    waiting: []
  };
}

function tokenOf(frame, tokenId, nodeId) {
  let tok = frame.tokens.find((t) => t.id === tokenId);
  if (!tok && tokenId) {
    tok = { id: tokenId, nodeId: nodeId || null, status: "Active" };
    frame.tokens.push(tok);
  }
  return tok;
}

function markSets(frame) {
  frame.active = frame.tokens.filter((t) => t.status === "Active").map((t) => t.nodeId);
  frame.waiting = frame.tokens.filter((t) => t.status === "Waiting").map((t) => t.nodeId);
  frame.failed = frame.tokens.filter((t) => t.status === "Failed").map((t) => t.nodeId);
  frame.completed = unique(frame.completed);
}

function unique(list) {
  return Array.from(new Set(list.filter(Boolean)));
}

function applyEnter(frame, event) {
  const tok = tokenOf(frame, event.tokenId, event.nodeId);
  if (tok) {
    if (tok.nodeId && tok.nodeId !== event.nodeId) frame.completed.push(tok.nodeId);
    tok.nodeId = event.nodeId;
    tok.status = "Active";
  }
  frame.status = "Started";
}

function applyOp(frame, event) {
  const op = event.op;
  if (op === "Start") { frame.status = "Started"; return; }
  if (op === "Enter") { applyEnter(frame, event); return; }
  if (op === "UserTask" || op === "Wait") {
    const tok = tokenOf(frame, event.tokenId, event.nodeId);
    if (tok) { tok.nodeId = event.nodeId; tok.status = "Waiting"; }
    return;
  }
  if (op === "Error") {
    const tok = tokenOf(frame, event.tokenId, event.nodeId);
    if (tok) { tok.nodeId = event.nodeId; tok.status = "Failed"; }
    frame.status = "Failed";
    return;
  }
  if (op === "Completed") {
    frame.tokens.forEach((t) => { if (t.status !== "Failed") t.status = "Completed"; });
    frame.status = "Completed";
    return;
  }
  if (op === "Suspend") { frame.status = "Suspended"; return; }
  if (op === "Resume") { frame.status = "Started"; return; }
  if (op === "Cancel") { frame.status = "Canceled"; return; }
  if (op === "Resubmit") {
    frame.status = "Started";
    const tok = tokenOf(frame, event.tokenId, event.nodeId);
    if (tok) { tok.nodeId = event.nodeId; tok.status = "Active"; }
  }
}

export function replayAt(events, stepIndex) {
  const list = Array.isArray(events) ? events : [];
  const last = Math.max(-1, Math.min(Number(stepIndex) || 0, list.length - 1));
  const frame = emptyFrame();
  for (let i = 0; i <= last; i++) {
    const event = list[i] || {};
    applyOp(frame, event);
    if (event.pipeline) frame.pipeline = clone(event.pipeline);
    else if (event.op === "EditPipeline" && event.detail) Object.assign(frame.pipeline, clone(event.detail));
    else if (event.op === "Resubmit" && event.detail && event.detail.pipeline) frame.pipeline = clone(event.detail.pipeline);
    else if (event.op === "Decision" && event.detail && event.detail.result && !Array.isArray(event.detail.result)) {
      Object.assign(frame.pipeline, clone(event.detail.result));
    }
  }
  markSets(frame);
  frame.stepIndex = last;
  frame.event = last >= 0 ? list[last] : null;
  return frame;
}

export function pipelineDiff(before, after) {
  const a = before || {};
  const b = after || {};
  const keys = unique(Object.keys(a).concat(Object.keys(b)));
  const added = [];
  const removed = [];
  const changed = [];
  keys.forEach((key) => {
    const hasA = Object.prototype.hasOwnProperty.call(a, key);
    const hasB = Object.prototype.hasOwnProperty.call(b, key);
    if (!hasA && hasB) added.push({ key, value: b[key] });
    else if (hasA && !hasB) removed.push({ key, value: a[key] });
    else if (JSON.stringify(a[key]) !== JSON.stringify(b[key])) changed.push({ key, from: a[key], to: b[key] });
  });
  return { added, removed, changed };
}

export function replayDiff(events, stepIndex) {
  const prev = replayAt(events, Math.max(0, stepIndex - 1));
  const curr = replayAt(events, stepIndex);
  if (stepIndex <= 0) return { frame: curr, diff: pipelineDiff({}, curr.pipeline) };
  return { frame: curr, prev, diff: pipelineDiff(prev.pipeline, curr.pipeline) };
}
