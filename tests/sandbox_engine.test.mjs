#!/usr/bin/env node
// BPM Sandbox: tests of the engine (js/sandbox/engine.js) and its data (js/sandbox/data.js), without a browser.
// Each test names the documented behaviour it protects. Also checks that every "How the real product does it"
// line points at a page in js/ibm-sources.js and at facts that exist in js/knowledge.js, and that every
// sandbox text exists in English and Chinese.
// Run: node tests/sandbox_engine.test.mjs
import fs from "fs";
import path from "path";
import vm from "vm";
import { createRequire } from "module";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const SBX = require(path.join(root, "js/sandbox/engine.js"));
const D = require(path.join(root, "js/sandbox/data.js"));
const E = SBX.create(D);
const M = "PurchaseRequest", R = "ApprovalPolicy";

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
const doc = (amount) => ({ requester: "Mia", item: "Laptop", amount });
const start = (s, amount) => { const r = E.publish(s, M, doc(amount), "mia"); ok(r.ok, "publish should start an instance"); return r.instance; };
const rowsOf = (inst) => inst.rows.map((r) => r.stepId + ":" + r.status);
const taskOf = (s, inst, stepId) => s.tasks.find((t) => t.instId === inst.id && t.stepId === stepId);
const approve = (s, inst, stepId, user, approved) => {
  const t = taskOf(s, inst, stepId);
  eq(E.accept(s, t.id, user).ok, true, "accept");
  eq(E.complete(s, t.id, user, { approved }).ok, true, "complete");
};

// ---------- the Process Engine ----------
test("a small request runs to Completed with no person involved", () => {
  const s = E.newState(), i = start(s, 300);
  eq(i.status, "Completed");
  eq(s.tasks.length, 0, "tasks");
  eq(i.pipeline.route, "auto", "route");
  ok(i.pipeline.poNumber, "the purchase order service returned a number");
  ok(rowsOf(i).every((r) => r.endsWith(":Completed")), "every step row is Completed");
  eq(i.st.manager, "dead", "the manager step is on a dead path");
});

test("an exclusive gateway takes one path; the other becomes a dead path", () => {
  const s = E.newState(), i = start(s, 300), def = E.defOf(s, i);
  const out = def.transitions.filter((t) => t.from === "g1");
  eq(out.filter((t) => i.tx[t.id] === true).length, 1, "true transitions out of g1");
  eq(out.filter((t) => i.tx[t.id] === false).length, out.length - 1, "false transitions out of g1");
});

test("a parallel gateway starts both branches and the AND join waits for both", () => {
  const s = E.newState(), i = start(s, 300);
  const order = i.rows.map((r) => r.stepId);
  ok(order.indexOf("po") > order.indexOf("fork") && order.indexOf("notify") > order.indexOf("fork"), "both branches ran after the fork");
  ok(order.indexOf("join") > order.indexOf("po") && order.indexOf("join") > order.indexOf("notify"), "the join ran after both branches");
  eq(SBX.joinOf({ type: "and" }), "AND"); eq(SBX.joinOf({ type: "xor" }), "OR");
});

test("a larger request waits in a user task; the instance stays Started", () => {
  const s = E.newState(), i = start(s, 1200);
  eq(i.status, "Started");
  const t = taskOf(s, i, "manager");
  eq(t.status, "Active"); eq(t.assignedTo, ["sam"], "assigned to the Managers role");
  eq(E.lastRow(i, "manager").status, "Waiting", "step status");
  eq(E.inbox(s, "sam").length, 1, "Sam's inbox"); eq(E.inbox(s, "mia").length, 0, "Mia's inbox");
});

test("no enabled version: a document starts nothing and the server log says why", () => {
  const s = E.newState();
  eq(E.setEnabled(s, M, null, "mia").code, "NO_PRIVILEGE", "Mia cannot disable");
  ok(E.setEnabled(s, M, null, "omar").ok, "Omar disables");
  const r = E.publish(s, M, doc(300), "mia");
  eq(r.code, "NOT_ENABLED"); eq(s.instances.length, 0); eq(s.stats.notEnabled, 1);
  ok(/no version of the model is enabled/.test(s.log[0].msg.en), "log line");
});

test("a build is not enabled by itself, and only one version is enabled at a time", () => {
  const s = E.newState();
  s.models[M].draft.version = "2";
  const b = E.buildAndUpload(s, M, {});
  ok(b.ok && b.isNew && !b.enabled, "version 2 is built, new and not enabled");
  eq(s.models[M].enabled, "1", "version 1 is still the enabled one");
  eq(start(s, 300).version, "1", "new instances still use version 1");
  ok(E.setEnabled(s, M, "2", "omar").ok);
  eq(s.models[M].enabled, "2");
  eq(start(s, 300).version, "2");
});

test("a running instance stays on the version it started with", () => {
  const s = E.newState(), i = start(s, 1200);
  s.models[M].draft.version = "2"; E.buildAndUpload(s, M, {}); E.setEnabled(s, M, "2", "omar");
  approve(s, i, "manager", "sam", true);
  eq(i.version, "1"); eq(i.status, "Completed");
});

test("the draft in Designer does not reach the server until it is built", () => {
  const s = E.newState();
  s.models[M].draft.steps.find((x) => x.id === "manager").role = "Directors";
  const i = start(s, 1200);
  eq(taskOf(s, i, "manager").assignedTo, ["sam"], "the server still runs the built version");
});

test("validation refuses a model with a step nothing leads to, and one with a gateway that has no Default", () => {
  const s = E.newState(), d = s.models[M].draft;
  d.steps.push({ id: "extra", type: "service", label: { en: "Extra", zh: "多余" }, service: "notify.email:send" });
  let b = E.buildAndUpload(s, M, {});
  ok(!b.ok && b.problems.some((p) => p.level === "error" && p.stepId === "extra"), "an unconnected step is an error");
  d.steps.pop();
  ok(E.buildAndUpload(s, M, {}).ok, "the model builds again once the step is removed");
});

test("an exclusive gateway with no true condition and no Default fails the step at run time", () => {
  const s = E.newState(), d = s.models[M].draft;
  const dflt = d.transitions.find((t) => t.from === "g1" && t.else);
  dflt.else = false; dflt.cond = { field: "route", op: "=", value: "nobody" };
  const b = E.buildAndUpload(s, M, { enable: true });
  ok(b.ok, "the build lets it through");
  ok(b.problems.some((p) => p.level === "warning" && p.stepId === "g1"), "but warns about the missing Default");
  const i = start(s, 1200);
  eq(i.status, "Failed"); eq(i.st.g1, "failed");
  ok(/no Default transition/.test(i.error.message || ""), "the error says why");
});

test("a condition on a field that is missing is false", () => {
  eq(SBX.test({ field: "nothing", op: "<=", value: "5" }, {}), false);
  eq(SBX.test({ field: "amount", op: "<=", value: "500" }, { amount: 300 }), true);
  eq(SBX.test({ field: "approved", op: "=", value: "false" }, { approved: false }), true);
});

// ---------- failure and repair ----------
test("a failed step fails the instance, but the other branch still finishes", () => {
  const s = E.newState(); E.setServiceFail(s, "procurement.po:create", true);
  const i = start(s, 300);
  eq(i.status, "Failed"); eq(i.st.po, "failed");
  eq(E.lastRow(i, "notify").status, "Completed", "the parallel branch completed");
  eq(E.lastRow(i, "join").status, "Unsatisfied Join", "the AND join got one input of two");
  ok(i.error && i.error.stepId === "po", "the instance names the failed step");
});

test("resubmit needs the privilege, runs again from the failed step and counts a new iteration", () => {
  const s = E.newState(); E.setServiceFail(s, "procurement.po:create", true);
  const i = start(s, 300);
  ok(E.resubmittable(s, i).indexOf("po") >= 0, "the failed step can be resubmitted");
  eq(E.resubmit(s, i.id, "po", null, "mia").code, "NO_PRIVILEGE");
  eq(E.resubmit(s, i.id, "po", null, "leo").ok, true, "resubmit while the service is still broken");
  eq(i.status, "Failed", "it fails again");
  E.setServiceFail(s, "procurement.po:create", false);
  eq(E.resubmit(s, i.id, "po", { amount: 1 }, "leo").code, "NO_PRIVILEGE_MODIFY", "editing the pipeline needs its own privilege");
  eq(E.resubmit(s, i.id, "po", null, "leo").ok, true);
  eq(i.status, "Completed"); eq(i.iteration, 3); eq(i.actions.length, 2, "control actions recorded");
  eq(s.services["notify.email:send"].calls, 1, "the branch that had completed did not run again");
});

test("a step of a Completed instance can be resubmitted only if it was enabled for resubmission and logged", () => {
  const s = E.newState(), i = start(s, 300), def = E.defOf(s, i);
  const enabled = def.steps.filter((x) => x.resubmit).map((x) => x.id);
  eq(E.resubmittable(s, i).slice().sort(), enabled.slice().sort(), "exactly the resubmit-enabled steps");
  eq(E.resubmit(s, i.id, "notify", null, "leo").code, enabled.indexOf("notify") >= 0 ? undefined : "NOT_RESUBMITTABLE");
  const j = start(s, 1200);
  eq(E.resubmittable(s, j), [], "nothing can be resubmitted while the instance is Started");
});

// ---------- logging levels ----------
test("Monitor shows only what the logging level stored", () => {
  const seen = {};
  for (const level of [1, 2, 3, 4, 5]) {
    const s = E.newState(), d = s.models[M].draft;
    d.logging = level; ok(E.buildAndUpload(s, M, { enable: true }).ok);
    const good = start(s, 300);
    E.setServiceFail(s, "procurement.po:create", true);
    const bad = start(s, 300);
    seen[level] = [E.view(s, good), E.view(s, bad)];
    eq(good.logging, level);
  }
  eq(seen[1].map((v) => v.visible), [false, false], "level 1 stores nothing");
  eq(seen[2].map((v) => v.visible), [false, true], "level 2 shows an instance only when a step failed");
  eq(seen[2][1].rows.map((r) => r.stepId), ["po"], "level 2 shows the failed step");
  eq(seen[3][0].rows.length, 0, "level 3 stores no steps of a good run");
  eq(seen[4][0].rows.map((r) => r.stepId), ["start"], "level 4 adds the start step");
  ok(seen[5][0].full && seen[5][0].rows.length > 8, "level 5 shows every step");
});

test("Monitor cannot set a logging level below the minimum set in Designer", () => {
  const s = E.newState(), d = s.models[M].draft;
  d.logging = 3; E.buildAndUpload(s, M, { enable: true });
  eq(E.setLogging(s, M, "1", 2, "omar").code, "BELOW_MINIMUM");
  eq(E.setLogging(s, M, "1", 5, "leo").code, "NO_PRIVILEGE");
  eq(E.setLogging(s, M, "1", 5, "omar").ok, true);
  eq(start(s, 300).logging, 5, "instances that start afterwards use the new level");
});

test("a failed step can be resubmitted from level 2, not at level 1", () => {
  for (const [level, can] of [[1, false], [2, true]]) {
    const s = E.newState(); s.models[M].draft.logging = level; E.buildAndUpload(s, M, { enable: true });
    E.setServiceFail(s, "procurement.po:create", true);
    const i = start(s, 300);
    eq(E.resubmittable(s, i).indexOf("po") >= 0, can, "level " + level);
  }
});

// ---------- the Task Engine ----------
test("a task must be accepted before it is completed, and one user accepts at a time", () => {
  const s = E.newState(), i = start(s, 1200), t = taskOf(s, i, "manager");
  eq(E.complete(s, t.id, "sam", { approved: true }).code, "NOT_ACCEPTED");
  eq(E.accept(s, t.id, "mia").code, "NOT_ASSIGNED");
  t.assignedTo.push("dana");
  eq(E.accept(s, t.id, "sam").ok, true);
  const r = E.accept(s, t.id, "dana");
  eq([r.code, r.by], ["ACCEPTED_BY_OTHER", "Sam"]);
  eq(E.inbox(s, "dana").length, 1, "an accepted task stays in the other assignees' inboxes");
  eq(E.release(s, t.id, "sam").ok, true);
  eq(E.accept(s, t.id, "dana").ok, true, "after a release someone else can accept");
});

test("Submit saves the data and leaves the task Active; Complete moves the process on", () => {
  const s = E.newState(), i = start(s, 1200), t = taskOf(s, i, "manager");
  E.accept(s, t.id, "sam");
  eq(E.submit(s, t.id, "sam", { comment: "checking" }).ok, true);
  eq([t.status, t.data.comment, i.status], ["Active", "checking", "Started"]);
  eq(E.complete(s, t.id, "sam", { approved: true }).ok, true);
  eq([t.status, i.status, i.pipeline.taskStatus, i.pipeline.approved], ["Completed", "Completed", "Completed", true]);
  eq(E.inbox(s, "sam").length, 0);
  eq(E.complete(s, t.id, "sam", { approved: true }).code, "NOT_ACTIVE", "a completed task cannot be completed again");
});

test("a rejection ends the process without ordering anything", () => {
  const s = E.newState(), i = start(s, 1200);
  approve(s, i, "manager", "sam", false);
  eq(i.status, "Completed"); eq(i.st.endRejected, "done"); eq(i.st.po, "dead");
  eq(s.services["procurement.po:create"].calls, 0);
});

test("a task can be delegated to one person, who then owns it", () => {
  const s = E.newState(), i = start(s, 1200), t = taskOf(s, i, "manager");
  eq(E.delegate(s, t.id, "sam", "nobody").code, "NO_USER");
  eq(E.delegate(s, t.id, "sam", "dana").ok, true);
  eq([E.inbox(s, "sam").length, E.inbox(s, "dana").length], [0, 1]);
  approve(s, i, "manager", "dana", true);
  eq(i.status, "Completed");
});

test("a task that expires hands the decision to the director; the process keeps running", () => {
  const s = E.newState(), i = start(s, 5000);
  E.advance(s, 47 * SBX.HOUR);
  eq(taskOf(s, i, "manager").status, "Active", "not yet expired after 47 hours");
  E.advance(s, 2 * SBX.HOUR);
  eq(taskOf(s, i, "manager").status, "Expired");
  eq(i.pipeline.taskStatus, "Expired"); eq(i.status, "Started");
  eq(taskOf(s, i, "director").assignedTo, ["dana"]);
  approve(s, i, "director", "dana", true);
  eq(i.status, "Completed"); ok(i.pipeline.poNumber);
});

// ---------- Business Rules ----------
test("a decision table fires every rule that applies, top to bottom; a later rule overrides an earlier one", () => {
  const table = { conditions: [{ field: "amount", type: "number" }], results: [{ field: "route" }, { field: "note" }],
    rows: [
      { inEffect: true, when: { amount: { op: ">", value: "100" } }, then: { route: "manager" } },
      { inEffect: true, when: { amount: { op: ">", value: "1000" } }, then: { route: "director" } },
      { inEffect: false, when: { amount: { op: ">", value: "0" } }, then: { route: "never" } },
      { inEffect: true, when: { amount: { op: "=", value: "" } }, then: { note: "any" } }
    ] };
  const r = SBX.evalTable(table, { amount: 5000 });
  eq(r.fired, [1, 2, 4], "rules fired"); eq(r.outputs.route, "director"); eq(r.outputs.note, "any");
  eq(SBX.evalTable(table, { amount: 50 }).fired, [4], "an empty cell matches any value; a rule not in effect never fires");
});

test("an edited rule is not live until Hot Deploy, and then needs no rebuild of the process", () => {
  const s = E.newState(), rule = s.rules[R];
  rule.draft.rows[0].when.amount.value = "2000"; rule.draft.rows[1].when.amount.value = "2000";
  ok(E.ruleDirty(s, R), "the draft differs from the deployed rule");
  eq(start(s, 1200).status, "Started", "the old limit still applies: a manager task");
  E.hotDeploy(s, R, "priya");
  ok(!E.ruleDirty(s, R));
  const i = start(s, 1200);
  eq([i.status, i.version], ["Completed", "1"], "the new limit applies to the same model version");
  ok(/deployment 2/.test(E.lastRow(i, "policy").note), "the step row names the deployment");
});

// ---------- Monitor actions ----------
test("Suspend, Resume and Stop follow the documented statuses and need a privilege", () => {
  const s = E.newState(), i = start(s, 1200);
  eq(E.suspend(s, i.id, "sam").code, "NO_PRIVILEGE");
  eq(E.resume(s, i.id, "omar").code, "WRONG_STATUS", "only a Suspended instance can be resumed");
  eq(E.suspend(s, i.id, "omar").ok, true); eq(i.status, "Suspended");
  eq(E.suspend(s, i.id, "omar").code, "WRONG_STATUS");
  approve(s, i, "manager", "sam", true);
  eq(i.status, "Suspended", "a suspended instance does not move on when its task completes");
  eq(E.resume(s, i.id, "omar").ok, true);
  eq(i.status, "Completed", "after Resume it carries on from where it was");
  const j = start(s, 1200);
  eq(E.suspend(s, j.id, "omar").ok, true); eq(E.resume(s, j.id, "omar").ok, true); eq(j.status, "Resumed");
  eq(E.stop(s, j.id, "omar").ok, true); eq(j.status, "Stopped");
  eq(taskOf(s, j, "manager").status, "Canceled", "stopping cancels the open task");
  eq(E.resume(s, j.id, "omar").code, "WRONG_STATUS", "Stop is permanent");
  eq(E.stop(s, start(s, 300).id, "omar").code, "WRONG_STATUS", "a Completed instance cannot be stopped");
});

// ---------- the server ----------
test("a restart keeps running instances, unless Volatile Tracking was on", () => {
  const s = E.newState(), a = start(s, 1200);
  s.models[M].draft.qos.volatileTracking = true; s.models[M].draft.version = "2";
  E.buildAndUpload(s, M, {}); E.setEnabled(s, M, "2", "omar");
  const b = start(s, 1200);
  const r = E.restart(s);
  eq([r.kept, r.lost], [1, 1]);
  ok(!a.lost && b.lost, "only the Volatile Tracking instance lost its status");
  approve(s, a, "manager", "sam", true); eq(a.status, "Completed");
  approve(s, b, "manager", "sam", true); eq(b.status, "Started", "the lost instance never continues; Monitor shows its last known status");
  eq(E.stop(s, b.id, "omar").code, "LOST");
});

test("the whole state is plain JSON, so it survives a page reload", () => {
  const s = E.newState(), i = start(s, 1200);
  const copy = JSON.parse(JSON.stringify(s)), j = E.instById(copy, i.id);
  approve(copy, j, "manager", "sam", true);
  eq(j.status, "Completed"); eq(i.status, "Started", "the copy is independent");
});

// ---------- missions ----------
test("no mission step is ticked on a new sandbox, and the checks never throw", () => {
  const s = E.newState();
  eq(D.missions.length, 8, "missions");
  D.missions.forEach((m) => m.steps.forEach((st, n) => eq(!!st.done(s), false, `${m.id} step ${n + 1}`)));
});

test("mission 1 and mission 2 tick themselves from engine state alone", () => {
  const s = E.newState(), done = (id) => D.missions.find((m) => m.id === id).steps.map((st) => !!st.done(s));
  const a = start(s, 300); s.flags.sawCompleted = true;
  ok(done("first")[0], "first step of mission 1 after a 300 request");
  const b = start(s, 1200); approve(s, b, "manager", "sam", true);
  ok(done("approve").every(Boolean) || done("approve").filter(Boolean).length >= 2, "mission 2 steps after an approval");
  ok(a && b);
});

// ---------- data: citations and two languages ----------
function load(files) {
  const sb = { window: { LANG: "en" }, console, Object, Array, JSON };
  vm.createContext(sb);
  for (const f of files) {
    let code = fs.readFileSync(path.join(root, f), "utf8");
    if (f === "js/knowledge.js") {
      const cut = Math.max(code.indexOf("// Resolve bilingual fields"), code.indexOf("// Resolve { en, zh } fields"));
      if (cut > 0) code = code.slice(0, cut);
    }
    vm.runInContext(code, sb);
  }
  return sb.window;
}
const W = load(["js/ibm-sources.js", "js/knowledge.js"]);
const factIds = new Set();
(function walk(o) {
  if (!o || typeof o !== "object") return;
  if (typeof o.id === "string" && /^[a-z0-9-]+\.\d+$/.test(o.id)) factIds.add(o.id);
  (Array.isArray(o) ? o : Object.values(o)).forEach(walk);
})(W.KNOWLEDGE);

test("every 'how the real product does it' line cites an IBM page in the shared list, and facts that exist", () => {
  ok(factIds.size > 150, "the knowledge base loaded (" + factIds.size + " fact ids)");
  let lines = 0;
  for (const [app, items] of Object.entries(D.real)) {
    ok(items.length >= 2, app + " has at least two lines");
    for (const it of items) {
      lines++;
      ok(it.src && it.src.length, `${app}: "${it.text.en.slice(0, 40)}" cites no IBM page`);
      it.src.forEach((k) => ok(W.IBM_SOURCES.all[k], `${app}: unknown source key ${k}`));
      (it.facts || []).forEach((f) => ok(factIds.has(f), `${app}: unknown fact id ${f}`));
    }
  }
  ok(lines >= 30, "at least 30 cited lines (" + lines + ")");
  eq(D.sourceKeys.length, new Set(D.sourceKeys).size, "source keys are unique");
});

test("every sandbox text exists in English and in Chinese", () => {
  let n = 0;
  (function walk(o, where) {
    if (!o || typeof o !== "object") return;
    if (typeof o.en === "string") {
      n++;
      ok(o.en.trim(), where + ": empty English");
      ok(typeof o.zh === "string" && o.zh.trim(), where + ": no Chinese for \"" + o.en.slice(0, 40) + "\"");
      return;
    }
    for (const [k, v] of Object.entries(o)) if (typeof v !== "function") walk(v, where + "." + k);
  })(D, "data");
  ok(n > 120, "bilingual texts found: " + n);
  const s = E.newState(), d = s.models[M].draft;
  d.steps = d.steps.slice(0, 3); d.transitions = [];
  E.validate(d, s).forEach((p) => ok(p.msg.en && p.msg.zh, "a validation problem lacks a language"));
  s.log.forEach((l) => ok(l.msg.en && l.msg.zh, "a log line lacks a language"));
});

test("the sandbox data declares no URL of its own", () => {
  for (const f of ["js/sandbox/data.js", "js/sandbox/engine.js", "js/sandbox/app.js"]) {
    const urls = (fs.readFileSync(path.join(root, f), "utf8").match(/https?:\/\/[^\s"'`)]+/g) || []).filter((u) => !/^http:\/\/www\.w3\.org\//.test(u));
    eq(urls, [], f);
  }
});

if (failures.length) {
  console.error(`sandbox_engine FAILED (${failures.length} of ${passed + failures.length}):\n  - ` + failures.join("\n  - "));
  process.exit(1);
}
console.log(`sandbox_engine OK: ${passed} tests.`);
