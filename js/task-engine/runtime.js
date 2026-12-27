// Process + Task runtime: a process instance pauses at a User Task and resumes when the Mini
// Task Engine completes it. Expiry routes to the escalation user task; Error routes to the
// error step. Teaching simulation, not IBM software.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./engine.js"), require("./data.js"));
  else root.TASK_RUNTIME = factory(root.TASK_ENGINE, root.TASK_ENGINE_DATA);
})(typeof self !== "undefined" ? self : this, function (TE, DATA) {
  "use strict";

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const STATUS = { STARTED: "Started", COMPLETED: "Completed", FAILED: "Failed", SUSPENDED: "Suspended" };

  function test(cond, data) {
    if (!cond || !cond.field) return true;
    const a = data[cond.field], b = cond.value;
    switch (cond.op) {
      case "=": return String(a) === String(b);
      case "!=": return String(a) !== String(b);
      default: return false;
    }
  }

  function create(options) {
    const opt = options || {};
    const data = opt.data || DATA;
    const engine = TE.create({ users: data.users, startClock: data.startClock });
    const model = data.processModel;

    function newState() {
      return {
        now: data.startClock,
        seq: { inst: 2000 },
        tasks: engine.newState(),
        instances: [],
        log: []
      };
    }

    function log(state, en, zh) {
      state.log.unshift({ at: state.now, msg: { en, zh: zh || en } });
      if (state.log.length > 200) state.log.length = 200;
    }

    function instById(state, id) {
      return state.instances.find((i) => i.id === String(id));
    }

    function stepById(id) {
      return model.steps.find((s) => s.id === id);
    }

    function lastRow(inst, stepId) {
      for (let i = inst.rows.length - 1; i >= 0; i--) if (inst.rows[i].stepId === stepId) return inst.rows[i];
      return null;
    }

    function leave(inst, step) {
      const outs = model.transitions.filter((t) => t.from === step.id);
      if (!outs.length) return;
      const conditional = outs.some((t) => t.cond || t.else);
      if (conditional) {
        let chosen = outs.find((t) => t.cond && test(t.cond, inst.pipeline));
        if (!chosen) chosen = outs.find((t) => t.else);
        outs.forEach((t) => { inst.tx[t.id] = !!(chosen && t.id === chosen.id); });
        return;
      }
      outs.forEach((t) => { inst.tx[t.id] = true; });
    }

    function execute(state, inst, step) {
      const row = { stepId: step.id, label: step.label, status: "Started", pipeline: clone(inst.pipeline) };
      inst.rows.push(row);
      if (step.type === "service") {
        if (step.service === "validate") {
          if (!inst.pipeline.orderId) {
            row.status = "Failed";
            inst.st[step.id] = "failed";
            inst.error = "orderId is required";
            return;
          }
          inst.pipeline.validated = true;
        } else if (step.service === "recordError") {
          inst.pipeline.failed = true;
        }
        leave(inst, step);
        row.status = "Completed";
        row.pipeline = clone(inst.pipeline);
        inst.st[step.id] = "done";
        return;
      }
      if (step.type === "user") {
        state.tasks.now = state.now;
        const queued = engine.queue(state.tasks, {
          taskTypeID: data.taskTypeID,
          name: (step.label && step.label.en) || step.id,
          role: step.role,
          slaHours: step.slaHours,
          escalateRole: "Directors",
          instanceId: inst.id,
          stepId: step.id,
          TaskData: clone(inst.pipeline)
        });
        row.status = "Waiting";
        row.taskId = queued.taskID;
        inst.st[step.id] = "waiting";
        inst.waitingStep = step.id;
        inst.taskId = queued.taskID;
        log(state, `Instance ${inst.id} waits on task ${queued.taskID} at ${step.id}.`, `实例 ${inst.id} 在 ${step.id} 等待任务 ${queued.taskID}。`);
        return;
      }
      leave(inst, step);
      row.status = "Completed";
      inst.st[step.id] = "done";
    }

    function settle(state, inst) {
      let progress = true;
      while (progress && inst.status === STATUS.STARTED) {
        progress = false;
        for (const step of model.steps) {
          if (inst.st[step.id]) continue;
          const incoming = model.transitions.filter((t) => t.to === step.id);
          if (incoming.some((t) => inst.tx[t.id] === undefined)) continue;
          const arrived = incoming.filter((t) => inst.tx[t.id] === true).length;
          progress = true;
          if (step.type === "start" || arrived > 0) {
            execute(state, inst, step);
            continue;
          }
          inst.st[step.id] = "dead";
          model.transitions.filter((t) => t.from === step.id).forEach((t) => { inst.tx[t.id] = false; });
        }
      }
      const waiting = Object.values(inst.st).includes("waiting");
      if (inst.status === STATUS.STARTED && !waiting) {
        const failed = model.steps.find((s) => inst.st[s.id] === "failed");
        inst.status = failed ? STATUS.FAILED : STATUS.COMPLETED;
        log(state, `Instance ${inst.id} ${failed ? "failed" : "completed"}.`, `实例 ${inst.id} ${failed ? "失败" : "已完成"}。`);
      }
    }

    function start(state, document) {
      const inst = {
        id: String(++state.seq.inst),
        modelId: model.id,
        status: STATUS.STARTED,
        pipeline: clone(document || {}),
        st: {},
        tx: {},
        rows: [],
        waitingStep: null,
        taskId: null,
        error: null
      };
      state.instances.unshift(inst);
      log(state, `Started ${model.id} as instance ${inst.id}.`, `已启动 ${model.id}，实例 ${inst.id}。`);
      settle(state, inst);
      return { ok: true, instance: clone(inst) };
    }

    function resumeFromTask(state, task) {
      const inst = instById(state, task.instanceId);
      if (!inst || inst.status !== STATUS.STARTED || inst.waitingStep !== task.stepId) return { ok: true, orphan: true };
      const step = stepById(task.stepId);
      const row = lastRow(inst, task.stepId);
      Object.assign(inst.pipeline, task.TaskData || {}, task.result || {}, { taskStatus: task.status, taskID: task.taskID || task.id });
      if (row) {
        row.status = "Completed";
        row.pipeline = clone(inst.pipeline);
      }
      inst.st[task.stepId] = "done";
      inst.waitingStep = null;
      inst.taskId = null;
      leave(inst, step);
      settle(state, inst);
      return { ok: true, instance: clone(inst) };
    }

    function afterTask(state, result) {
      if (!result.ok) return result;
      const task = result.task;
      if (task.instanceId && (task.status === "Completed" || task.status === "Expired" || task.status === "Error")) {
        const resumed = resumeFromTask(state, task);
        result.instance = resumed.instance;
      }
      return result;
    }

    function syncClock(state) {
      state.tasks.now = state.now;
    }

    function claim(state, taskId, userId) {
      syncClock(state);
      return engine.claim(state.tasks, taskId, userId);
    }
    function release(state, taskId, userId) {
      syncClock(state);
      return engine.release(state.tasks, taskId, userId);
    }
    function delegate(state, taskId, userId, target) {
      syncClock(state);
      return engine.delegate(state.tasks, taskId, userId, target);
    }
    function complete(state, taskId, userId, data) {
      syncClock(state);
      return afterTask(state, engine.complete(state.tasks, taskId, userId, data));
    }
    function escalate(state, taskId, userId) {
      syncClock(state);
      return engine.escalate(state.tasks, taskId, userId);
    }
    function suspendTask(state, taskId, userId) {
      syncClock(state);
      return engine.suspend(state.tasks, taskId, userId);
    }
    function resumeTask(state, taskId, userId) {
      syncClock(state);
      return engine.resume(state.tasks, taskId, userId);
    }
    function failTask(state, taskId, reason) {
      syncClock(state);
      return afterTask(state, engine.fail(state.tasks, taskId, reason));
    }

    function advance(state, ms) {
      const target = state.now + Number(ms || 0);
      syncClock(state);
      const before = {};
      state.tasks.tasks.forEach((t) => { before[t.id] = t.status; });
      const tick = engine.tick(state.tasks, target);
      state.now = state.tasks.now;
      tick.events.forEach((ev) => {
        const t = engine.get(state.tasks, ev.taskID, true).task;
        if (t && t.instanceId && t.status === "Expired") resumeFromTask(state, t);
      });
      return tick;
    }

    function snapshot(state) {
      return {
        now: state.now,
        instances: clone(state.instances),
        tasks: engine.search(state.tasks, { includeTaskData: true }).tasks,
        metrics: engine.metrics(state.tasks),
        log: clone(state.log),
        taskLog: clone(state.tasks.log)
      };
    }

    return {
      engine, model, STATUS,
      newState, start, claim, accept: claim, release, delegate, complete,
      escalate, suspendTask, resumeTask, failTask, advance, snapshot, instById
    };
  }

  return { create };
});
