// Mini Task Engine (tasks.html, Chaos Lab, examples/task-engine-server).
// A DOM-free, deterministic teaching model of human-task work. It is not IBM software.
// Status names follow the academy's cited Task Engine facts (tasks.04, tasks.05, tasks.07):
// New, Scheduled, Active, Suspended, Completed, Canceled, Expired, Error.
// IBM keeps a task Active after Accept; this teaching engine names that accepted Active
// task "Accepted" so the inbox can show Claim / Release clearly. The page says so.
// Run in Node: require("./engine.js") or tests/task_engine.test.mjs.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.TASK_ENGINE = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const STATUS = {
    NEW: "New",
    SCHEDULED: "Scheduled",
    ACTIVE: "Active",
    ACCEPTED: "Accepted",
    COMPLETED: "Completed",
    SUSPENDED: "Suspended",
    EXPIRED: "Expired",
    ERROR: "Error",
    CANCELED: "Canceled"
  };
  const TERMINAL = { Completed: 1, Canceled: 1, Expired: 1, Error: 1 };
  const OPEN = { Active: 1, Accepted: 1, Suspended: 1 };
  const PRIORITY = { none: 1, low: 1, medium: 1, high: 1, critical: 1 };
  const HOUR = 3600000;
  const clone = (o) => JSON.parse(JSON.stringify(o == null ? null : o));

  function create(options) {
    const opt = options || {};
    const users = opt.users || [];
    const userById = {};
    users.forEach((u) => { userById[u.id] = u; });
    const members = (role) => users.filter((u) => (u.roles || []).indexOf(role) >= 0).map((u) => u.id);
    const startClock = opt.startClock || 0;

    function newState() {
      return {
        v: 1,
        now: startClock,
        seq: { task: 1000 },
        tasks: [],
        log: []
      };
    }

    function log(state, level, en, zh) {
      state.log.unshift({ at: state.now, level: level || "info", msg: { en, zh: zh || en } });
      if (state.log.length > 300) state.log.length = 300;
    }

    function taskById(state, id) {
      return state.tasks.find((t) => t.id === String(id));
    }

    function audit(state, task, by, op, detail) {
      task.audit.push({ at: state.now, by: by || "Task Engine", op, detail: detail || null });
    }

    function assignedIds(task) {
      if (task.assignedTo && task.assignedTo.length) return task.assignedTo.slice();
      if (task.role) return members(task.role);
      return [];
    }

    function canAct(task, userId) {
      if (!userId) return true;
      const ids = assignedIds(task);
      return !ids.length || ids.indexOf(userId) >= 0;
    }

    function slaLeft(state, task) {
      if (task.slaAt == null) return null;
      return task.slaAt - state.now;
    }

    function publicTask(state, task, includeData) {
      const out = {
        taskID: task.id,
        id: task.id,
        taskTypeID: task.taskTypeID,
        name: task.name,
        status: task.status,
        priority: task.priority,
        role: task.role,
        queue: task.queue,
        assignedTo: assignedIds(task),
        acceptedBy: task.acceptedBy,
        created: task.created,
        updated: task.updated,
        slaAt: task.slaAt,
        slaLeft: slaLeft(state, task),
        escalated: !!task.escalated,
        instanceId: task.instanceId || null,
        stepId: task.stepId || null,
        result: clone(task.result),
        audit: clone(task.audit)
      };
      if (includeData !== false) out.TaskData = clone(task.data);
      return out;
    }

    function queue(state, spec) {
      const s = spec || {};
      const taskTypeID = s.taskTypeID || s.taskTypeId;
      if (!taskTypeID) return { ok: false, code: "NO_TYPE" };
      const priority = s.priority || (s.TaskQueueInfo && s.TaskQueueInfo.priority) || "none";
      if (!PRIORITY[priority]) return { ok: false, code: "BAD_PRIORITY" };
      const role = s.role || "Managers";
      const assignedTo = s.assignedTo ? s.assignedTo.slice() : members(role);
      const slaHours = s.slaHours == null ? 24 : Number(s.slaHours);
      const task = {
        id: String(++state.seq.task),
        taskTypeID,
        name: s.name || (s.TaskQueueInfo && s.TaskQueueInfo.name) || taskTypeID,
        status: STATUS.ACTIVE,
        priority,
        role,
        queue: s.queue || role,
        assignedTo,
        acceptedBy: null,
        created: state.now,
        updated: state.now,
        slaAt: slaHours > 0 ? state.now + slaHours * HOUR : null,
        escalated: false,
        escalateRole: s.escalateRole || "Directors",
        instanceId: s.instanceId || null,
        stepId: s.stepId || null,
        data: clone(s.TaskData || s.data || {}),
        result: null,
        audit: []
      };
      audit(state, task, "Task Engine", "Queued", task.queue);
      state.tasks.unshift(task);
      log(state, "info", `Queued task ${task.id} (${task.name}) on ${task.queue}.`, `已排队任务 ${task.id}（${task.name}），队列 ${task.queue}。`);
      return { ok: true, taskID: task.id, task: publicTask(state, task, true) };
    }

    function guardOpen(state, taskId) {
      const t = taskById(state, taskId);
      if (!t) return { ok: false, code: "NO_TASK" };
      if (TERMINAL[t.status]) return { ok: false, code: "TERMINAL", status: t.status };
      return { ok: true, task: t };
    }

    function claim(state, taskId, userId) {
      const g = guardOpen(state, taskId); if (!g.ok) return g;
      const t = g.task;
      if (t.status === STATUS.SUSPENDED) return { ok: false, code: "SUSPENDED" };
      if (t.status !== STATUS.ACTIVE && t.status !== STATUS.ACCEPTED) return { ok: false, code: "NOT_ACTIVE" };
      if (userId && !canAct(t, userId)) return { ok: false, code: "NOT_ASSIGNED" };
      if (t.acceptedBy && t.acceptedBy !== userId) return { ok: false, code: "ACCEPTED_BY_OTHER", by: t.acceptedBy };
      t.acceptedBy = userId || t.acceptedBy || "system";
      t.status = STATUS.ACCEPTED;
      t.updated = state.now;
      audit(state, t, userId || "Task Engine", "Accepted");
      return { ok: true, task: publicTask(state, t, true) };
    }

    function release(state, taskId, userId) {
      const g = guardOpen(state, taskId); if (!g.ok) return g;
      const t = g.task;
      if (t.status !== STATUS.ACCEPTED) return { ok: false, code: "NOT_ACCEPTED" };
      if (userId && t.acceptedBy !== userId) return { ok: false, code: "NOT_ACCEPTED" };
      t.acceptedBy = null;
      t.status = STATUS.ACTIVE;
      t.updated = state.now;
      audit(state, t, userId || "Task Engine", "Released");
      return { ok: true, task: publicTask(state, t, true) };
    }

    function delegate(state, taskId, userId, target) {
      const g = guardOpen(state, taskId); if (!g.ok) return g;
      const t = g.task;
      if (t.status === STATUS.SUSPENDED) return { ok: false, code: "SUSPENDED" };
      const to = target || {};
      if (to.userId) {
        if (!userById[to.userId] && users.length) return { ok: false, code: "NO_USER" };
        t.assignedTo = [to.userId];
        t.role = (userById[to.userId] && userById[to.userId].roles[0]) || t.role;
        t.queue = t.role;
      } else if (to.role) {
        t.role = to.role;
        t.queue = to.role;
        t.assignedTo = members(to.role);
      } else {
        return { ok: false, code: "NO_TARGET" };
      }
      t.acceptedBy = null;
      t.status = STATUS.ACTIVE;
      t.updated = state.now;
      audit(state, t, userId || "Task Engine", "Delegated", to.userId || to.role);
      log(state, "info", `Task ${t.id} delegated to ${to.userId || to.role}.`, `任务 ${t.id} 已委派给 ${to.userId || to.role}。`);
      return { ok: true, task: publicTask(state, t, true) };
    }

    function complete(state, taskId, userId, data) {
      const g = guardOpen(state, taskId); if (!g.ok) return g;
      const t = g.task;
      if (t.status === STATUS.SUSPENDED) return { ok: false, code: "SUSPENDED" };
      if (t.status !== STATUS.ACCEPTED && t.status !== STATUS.ACTIVE) return { ok: false, code: "NOT_ACTIVE" };
      if (userId && t.status === STATUS.ACCEPTED && t.acceptedBy !== userId) return { ok: false, code: "NOT_ACCEPTED" };
      if (userId && t.status === STATUS.ACTIVE && !canAct(t, userId)) return { ok: false, code: "NOT_ASSIGNED" };
      const result = clone(data || {});
      t.status = STATUS.COMPLETED;
      t.result = result;
      Object.assign(t.data, result);
      t.completedBy = userId || t.acceptedBy || null;
      t.acceptedBy = t.completedBy;
      t.updated = state.now;
      t.ended = state.now;
      audit(state, t, userId || "Task Engine", "Completed", result.decision || result.approved || null);
      log(state, "info", `Task ${t.id} completed.`, `任务 ${t.id} 已完成。`);
      return { ok: true, task: publicTask(state, t, true) };
    }

    function update(state, taskId, patch) {
      const t = taskById(state, taskId);
      if (!t) return { ok: false, code: "NO_TASK" };
      if (t.status !== STATUS.ACTIVE && t.status !== STATUS.ACCEPTED && t.status !== STATUS.SUSPENDED && t.status !== STATUS.ERROR) {
        return { ok: false, code: "NOT_UPDATABLE", status: t.status };
      }
      if (t.instanceId && t.status === STATUS.ERROR) return { ok: false, code: "PROCESS_ERROR" };
      const p = patch || {};
      if (p.TaskData) t.data = clone(p.TaskData);
      if (p.priority) {
        if (!PRIORITY[p.priority]) return { ok: false, code: "BAD_PRIORITY" };
        t.priority = p.priority;
      }
      if (p.name) t.name = p.name;
      if (p.status === STATUS.COMPLETED) return complete(state, taskId, p.userId, p.TaskData || p.result || {});
      t.updated = state.now;
      audit(state, t, p.userId || "Task Engine", "Updated");
      return { ok: true, task: publicTask(state, t, true) };
    }

    function suspend(state, taskId, userId) {
      const g = guardOpen(state, taskId); if (!g.ok) return g;
      const t = g.task;
      if (t.status !== STATUS.ACTIVE && t.status !== STATUS.ACCEPTED) return { ok: false, code: "NOT_ACTIVE" };
      t.prevStatus = t.status;
      t.status = STATUS.SUSPENDED;
      t.updated = state.now;
      audit(state, t, userId || "Task Engine", "Suspended");
      return { ok: true, task: publicTask(state, t, true) };
    }

    function resume(state, taskId, userId) {
      const t = taskById(state, taskId);
      if (!t) return { ok: false, code: "NO_TASK" };
      if (t.status !== STATUS.SUSPENDED) return { ok: false, code: "NOT_SUSPENDED" };
      t.status = t.prevStatus === STATUS.ACCEPTED && t.acceptedBy ? STATUS.ACCEPTED : STATUS.ACTIVE;
      t.updated = state.now;
      audit(state, t, userId || "Task Engine", "Resumed");
      return { ok: true, task: publicTask(state, t, true) };
    }

    function fail(state, taskId, reason) {
      const g = guardOpen(state, taskId); if (!g.ok) return g;
      const t = g.task;
      t.status = STATUS.ERROR;
      t.updated = state.now;
      t.ended = state.now;
      t.error = reason || "task failed";
      audit(state, t, "Task Engine", "Error", t.error);
      log(state, "error", `Task ${t.id} entered Error: ${t.error}.`, `任务 ${t.id} 进入 Error：${t.error}。`);
      return { ok: true, task: publicTask(state, t, true) };
    }

    function escalate(state, taskId, userId) {
      const g = guardOpen(state, taskId); if (!g.ok) return g;
      const t = g.task;
      if (t.status === STATUS.SUSPENDED) return { ok: false, code: "SUSPENDED" };
      t.escalated = true;
      t.role = t.escalateRole || "Directors";
      t.queue = t.role;
      t.assignedTo = members(t.role);
      t.acceptedBy = null;
      t.status = STATUS.ACTIVE;
      t.priority = t.priority === "critical" ? "critical" : "high";
      t.slaAt = state.now + 8 * HOUR;
      t.updated = state.now;
      audit(state, t, userId || "Task Engine", "Escalated", t.role);
      log(state, "warn", `Task ${t.id} escalated to ${t.role}.`, `任务 ${t.id} 已升级到 ${t.role}。`);
      return { ok: true, task: publicTask(state, t, true) };
    }

    function expire(state, taskId) {
      const g = guardOpen(state, taskId); if (!g.ok) return g;
      const t = g.task;
      t.status = STATUS.EXPIRED;
      t.updated = state.now;
      t.ended = state.now;
      audit(state, t, "Task Engine", "Expired", "SLA timeout");
      log(state, "warn", `Task ${t.id} expired.`, `任务 ${t.id} 已过期。`);
      return { ok: true, task: publicTask(state, t, true) };
    }

    function cancel(state, taskId, reason) {
      const g = guardOpen(state, taskId); if (!g.ok) return g;
      const t = g.task;
      t.status = STATUS.CANCELED;
      t.updated = state.now;
      t.ended = state.now;
      audit(state, t, "Task Engine", "Canceled", reason || null);
      return { ok: true, task: publicTask(state, t, true) };
    }

    // SLA: first timeout escalates; a second timeout on an already escalated task expires it.
    function tick(state, until) {
      const target = until == null ? state.now : until;
      const events = [];
      const due = state.tasks
        .filter((t) => (t.status === STATUS.ACTIVE || t.status === STATUS.ACCEPTED) && t.slaAt != null && t.slaAt <= target)
        .sort((a, b) => a.slaAt - b.slaAt);
      due.forEach((t) => {
        state.now = Math.max(state.now, t.slaAt);
        if (!t.escalated) {
          escalate(state, t.id);
          events.push({ taskID: t.id, op: "Escalated" });
        } else {
          expire(state, t.id);
          events.push({ taskID: t.id, op: "Expired" });
        }
      });
      state.now = target;
      return { events };
    }

    function advance(state, ms) {
      return tick(state, state.now + Number(ms || 0));
    }

    function get(state, taskId, includeData) {
      const t = taskById(state, taskId);
      if (!t) return { ok: false, code: "NO_TASK" };
      return { ok: true, task: publicTask(state, t, includeData !== false) };
    }

    function search(state, query) {
      const q = query || {};
      let rows = state.tasks.slice();
      if (q.status) rows = rows.filter((t) => t.status === q.status);
      if (q.role) rows = rows.filter((t) => t.role === q.role);
      if (q.queue) rows = rows.filter((t) => t.queue === q.queue);
      if (q.taskTypeID) rows = rows.filter((t) => t.taskTypeID === q.taskTypeID);
      if (q.userId) rows = rows.filter((t) => assignedIds(t).indexOf(q.userId) >= 0);
      if (q.inbox) rows = rows.filter((t) => t.status === STATUS.ACTIVE || t.status === STATUS.ACCEPTED);
      const include = q.includeTaskData === true || q.includeTaskData === "true";
      return { ok: true, tasks: rows.map((t) => publicTask(state, t, include)) };
    }

    function inbox(state, userId) {
      return search(state, { userId, inbox: true, includeTaskData: true }).tasks;
    }

    function metrics(state) {
      const counts = {};
      Object.keys(STATUS).forEach((k) => { counts[STATUS[k]] = 0; });
      let overdue = 0, escalated = 0;
      state.tasks.forEach((t) => {
        counts[t.status] = (counts[t.status] || 0) + 1;
        if ((t.status === STATUS.ACTIVE || t.status === STATUS.ACCEPTED) && t.slaAt != null && t.slaAt <= state.now) overdue++;
        if (t.escalated) escalated++;
      });
      return { total: state.tasks.length, counts, overdue, escalated, now: state.now };
    }

    return {
      STATUS, TERMINAL, OPEN, HOUR,
      newState, queue, claim, accept: claim, release, delegate, complete, update,
      suspend, resume, fail, escalate, expire, cancel, tick, advance,
      get, search, inbox, metrics, taskById, publicTask, assignedIds, members
    };
  }

  return { create, STATUS, HOUR };
});
