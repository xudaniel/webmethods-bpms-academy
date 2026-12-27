#!/usr/bin/env node
// Mini Task Engine: state machine, SLA escalate/expire, and process pause/resume.
// Run: node tests/task_engine.test.mjs
import path from "path";
import { createRequire } from "module";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const TE = require(path.join(root, "js/task-engine/engine.js"));
const DATA = require(path.join(root, "js/task-engine/data.js"));
const RT = require(path.join(root, "js/task-engine/runtime.js"));

let passed = 0;
const failures = [];
function test(name, fn) {
  try { fn(); passed++; } catch (e) { failures.push(`${name}\n      ${e.message}`); }
}
function eq(actual, expected, what) {
  const a = JSON.stringify(actual), b = JSON.stringify(expected);
  if (a !== b) throw new Error(`${what || "value"}: expected ${b}, got ${a}`);
}
const ok = (v, what) => { if (!v) throw new Error(what || "expected a true value"); };

const E = TE.create({ users: DATA.users, startClock: DATA.startClock });

test("queue creates an Active task on the Managers queue", () => {
  const s = E.newState();
  const r = E.queue(s, { taskTypeID: "PurchaseApproval", name: "Approve PO-1", role: "Managers", TaskData: { orderId: "PO-1" } });
  ok(r.ok);
  eq(r.task.status, "Active");
  eq(r.task.queue, "Managers");
  ok(r.task.assignedTo.indexOf("sam") >= 0, "Sam is a manager");
  eq(r.task.audit[0].op, "Queued");
});

test("claim moves Active to Accepted; release returns it to Active", () => {
  const s = E.newState();
  const id = E.queue(s, { taskTypeID: "PurchaseApproval", role: "Managers" }).taskID;
  eq(E.claim(s, id, "sam").task.status, "Accepted");
  eq(E.claim(s, id, "lee").code, "ACCEPTED_BY_OTHER");
  eq(E.release(s, id, "sam").task.status, "Active");
});

test("complete requires an open task and records the result", () => {
  const s = E.newState();
  const id = E.queue(s, { taskTypeID: "PurchaseApproval", role: "Managers" }).taskID;
  E.claim(s, id, "sam");
  const done = E.complete(s, id, "sam", { approved: "true", decision: "Approve" });
  eq(done.task.status, "Completed");
  eq(done.task.result.decision, "Approve");
  eq(E.complete(s, id, "sam", {}).code, "TERMINAL");
});

test("delegate reassigns user or role and clears the accept", () => {
  const s = E.newState();
  const id = E.queue(s, { taskTypeID: "PurchaseApproval", role: "Managers" }).taskID;
  E.claim(s, id, "sam");
  const d = E.delegate(s, id, "sam", { userId: "lee" });
  eq(d.task.status, "Active");
  eq(d.task.assignedTo, ["lee"]);
  eq(d.task.acceptedBy, null);
  const r = E.delegate(s, id, "lee", { role: "Directors" });
  eq(r.task.role, "Directors");
  ok(r.task.assignedTo.indexOf("dana") >= 0);
});

test("suspend hides the task from inbox work; resume restores it", () => {
  const s = E.newState();
  const id = E.queue(s, { taskTypeID: "PurchaseApproval", role: "Managers" }).taskID;
  eq(E.suspend(s, id, "omar").task.status, "Suspended");
  eq(E.claim(s, id, "sam").code, "SUSPENDED");
  eq(E.resume(s, id, "omar").task.status, "Active");
});

test("SLA timeout escalates first, then expires on the second timeout", () => {
  const s = E.newState();
  const id = E.queue(s, { taskTypeID: "PurchaseApproval", role: "Managers", slaHours: 1 }).taskID;
  const first = E.advance(s, TE.HOUR);
  eq(first.events[0].op, "Escalated");
  eq(E.get(s, id).task.status, "Active");
  eq(E.get(s, id).task.role, "Directors");
  ok(E.get(s, id).task.escalated);
  const second = E.advance(s, 8 * TE.HOUR);
  eq(second.events[0].op, "Expired");
  eq(E.get(s, id).task.status, "Expired");
});

test("search filters by queue, role and status; get can omit TaskData", () => {
  const s = E.newState();
  E.queue(s, { taskTypeID: "PurchaseApproval", role: "Managers", name: "A" });
  E.queue(s, { taskTypeID: "PurchaseApproval", role: "Directors", name: "B" });
  eq(E.search(s, { queue: "Managers" }).tasks.length, 1);
  eq(E.search(s, { role: "Directors" }).tasks.length, 1);
  const id = E.search(s, { queue: "Managers" }).tasks[0].taskID;
  ok(!E.get(s, id, false).task.TaskData, "includeTaskData false omits TaskData");
  ok(E.get(s, id, true).task.TaskData, "includeTaskData true returns TaskData");
});

test("audit history records every operation", () => {
  const s = E.newState();
  const id = E.queue(s, { taskTypeID: "PurchaseApproval", role: "Managers" }).taskID;
  E.claim(s, id, "sam");
  E.delegate(s, id, "sam", { userId: "lee" });
  E.claim(s, id, "lee");
  E.complete(s, id, "lee", { approved: "false" });
  const ops = E.get(s, id).task.audit.map((a) => a.op);
  eq(ops, ["Queued", "Accepted", "Delegated", "Accepted", "Completed"]);
});

test("fail sets Error; process-owned Error cannot be updated", () => {
  const s = E.newState();
  const id = E.queue(s, { taskTypeID: "PurchaseApproval", role: "Managers", instanceId: "2001" }).taskID;
  eq(E.fail(s, id, "handler threw").task.status, "Error");
  eq(E.update(s, id, { TaskData: { x: 1 } }).code, "PROCESS_ERROR");
});

const R = RT.create({ data: DATA });

test("a process instance pauses at the user task and resumes when the task completes", () => {
  const s = R.newState();
  const started = R.start(s, { orderId: "PO-1001", amount: 1200, requester: "mia" });
  eq(started.instance.status, "Started");
  eq(started.instance.waitingStep, "approve");
  const taskId = started.instance.taskId;
  R.claim(s, taskId, "sam");
  const done = R.complete(s, taskId, "sam", { approved: "true", decision: "Approve" });
  eq(done.instance.status, "Completed");
  eq(done.instance.pipeline.taskStatus, "Completed");
  eq(done.instance.pipeline.decision, "Approve");
});

test("SLA timeout escalates the manager task; a second timeout expires it and routes to director escalation", () => {
  const s = R.newState();
  const started = R.start(s, { orderId: "PO-2002", amount: 8000 });
  R.advance(s, 24 * TE.HOUR);
  let inst = R.instById(s, started.instance.id);
  eq(inst.waitingStep, "approve");
  const manager = s.tasks.tasks.find((t) => t.id === started.instance.taskId);
  eq(manager.status, "Active");
  ok(manager.escalated, "first SLA timeout escalates");
  eq(manager.role, "Directors");
  R.advance(s, 8 * TE.HOUR);
  inst = R.instById(s, started.instance.id);
  eq(inst.waitingStep, "escalate");
  const dir = s.tasks.tasks.find((t) => t.stepId === "escalate" && t.status === "Active");
  ok(dir, "director task queued");
  R.claim(s, dir.id, "dana");
  const done = R.complete(s, dir.id, "dana", { approved: "true", decision: "Approve" });
  eq(done.instance.status, "Completed");
});

test("task Error routes the process to the error step and Failed", () => {
  const s = R.newState();
  const started = R.start(s, { orderId: "PO-3003", amount: 10 });
  R.failTask(s, started.instance.taskId, "form service down");
  const inst = R.instById(s, started.instance.id);
  eq(inst.pipeline.taskStatus, "Error");
  eq(inst.pipeline.failed, true);
  eq(inst.status, "Completed");
});

if (failures.length) {
  console.error("task_engine tests FAILED:\n  " + failures.join("\n  "));
  process.exit(1);
}
console.log(`task_engine tests passed (${passed})`);
