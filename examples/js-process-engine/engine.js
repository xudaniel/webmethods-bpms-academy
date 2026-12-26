// Teaching Process Engine written in JavaScript.
// This is an academy example, not IBM webMethods software. It follows the public
// behaviour the knowledge base already cites: a model must be enabled before an
// instance starts, steps read and write a pipeline, an exclusive gateway takes one
// path, a parallel join waits for every incoming path, a user task waits, a failed
// step fails the instance, and a later document can join a waiting instance by
// correlation ID.
"use strict";

const STATUS = {
  STARTED: "Started",
  COMPLETED: "Completed",
  FAILED: "Failed"
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function test(cond, pipeline) {
  if (!cond || !cond.field) return true;
  const left = pipeline[cond.field];
  const right = cond.value;
  switch (cond.op) {
    case "=": return String(left) === String(right);
    case "!=": return String(left) !== String(right);
    case ">": return Number(left) > Number(right);
    case ">=": return Number(left) >= Number(right);
    case "<": return Number(left) < Number(right);
    case "<=": return Number(left) <= Number(right);
    default: return false;
  }
}

function createEngine(options) {
  const services = (options && options.services) || {};
  const state = {
    seq: { instance: 0, task: 0 },
    models: {},
    instances: [],
    tasks: [],
    correlations: {},
    audit: []
  };

  function log(instanceId, message) {
    state.audit.unshift({ at: new Date().toISOString(), instanceId: instanceId || null, message });
    if (state.audit.length > 300) state.audit.length = 300;
  }

  function deploy(model) {
    if (!model || !model.id || !Array.isArray(model.steps)) {
      throw new Error("A model needs an id and steps.");
    }
    state.models[model.id] = { def: clone(model), enabled: false };
    log(null, `Deployed model ${model.id}. It is not enabled yet.`);
    return state.models[model.id];
  }

  function enable(modelId) {
    const model = state.models[modelId];
    if (!model) throw new Error(`Unknown model ${modelId}`);
    model.enabled = true;
    log(null, `Enabled model ${modelId} for execution.`);
    return model;
  }

  function instanceById(id) {
    return state.instances.find((item) => item.id === String(id));
  }

  function start(modelId, document) {
    const model = state.models[modelId];
    if (!model) return { ok: false, code: "NO_MODEL" };
    if (!model.enabled) {
      log(null, `A document arrived for ${modelId}, but the model is not enabled. No instance started.`);
      return { ok: false, code: "NOT_ENABLED" };
    }
    const instance = {
      id: String(++state.seq.instance),
      modelId,
      status: STATUS.STARTED,
      pipeline: clone(document || {}),
      stepState: {},
      transitions: {},
      rows: [],
      error: null,
      waitingStep: null
    };
    state.instances.unshift(instance);
    log(instance.id, `Started ${modelId} as instance ${instance.id}.`);
    settle(instance);
    return { ok: true, instance: publicInstance(instance) };
  }

  function correlate(correlationId, document) {
    const mapped = state.correlations[correlationId];
    if (!mapped) {
      log(null, `No waiting instance for correlation ${correlationId}.`);
      return { ok: false, code: "NO_MATCH" };
    }
    const instance = instanceById(mapped.instanceId);
    if (!instance || instance.status !== STATUS.STARTED || instance.waitingStep !== mapped.stepId) {
      return { ok: false, code: "NOT_WAITING" };
    }
    Object.assign(instance.pipeline, clone(document || {}));
    const step = stepById(instance, mapped.stepId);
    const row = lastRow(instance, mapped.stepId);
    if (row) {
      row.status = "Completed";
      row.pipeline = clone(instance.pipeline);
    }
    instance.stepState[mapped.stepId] = "done";
    instance.waitingStep = null;
    delete state.correlations[correlationId];
    leave(instance, step);
    log(instance.id, `Correlation ${correlationId} joined instance ${instance.id} at ${mapped.stepId}.`);
    settle(instance);
    return { ok: true, instance: publicInstance(instance) };
  }

  function completeTask(taskId, result) {
    const task = state.tasks.find((item) => item.id === String(taskId));
    if (!task || task.status !== "Active") return { ok: false, code: "NO_TASK" };
    const instance = instanceById(task.instanceId);
    task.status = "Completed";
    task.result = clone(result || {});
    Object.assign(instance.pipeline, task.result, { taskStatus: "Completed" });
    const row = lastRow(instance, task.stepId);
    if (row) {
      row.status = "Completed";
      row.pipeline = clone(instance.pipeline);
    }
    instance.stepState[task.stepId] = "done";
    instance.waitingStep = null;
    leave(instance, stepById(instance, task.stepId));
    log(instance.id, `Task ${task.id} completed.`);
    settle(instance);
    return { ok: true, instance: publicInstance(instance) };
  }

  function resubmit(instanceId) {
    const instance = instanceById(instanceId);
    if (!instance || instance.status !== STATUS.FAILED) return { ok: false, code: "NOT_FAILED" };
    const failed = instance.rows.filter((row) => row.status === "Failed").pop();
    if (!failed) return { ok: false, code: "NO_FAILED_STEP" };
    instance.status = STATUS.STARTED;
    instance.error = null;
    instance.pipeline = clone(failed.input);
    delete instance.stepState[failed.stepId];
    instance.rows = instance.rows.filter((row) => row !== failed);
    // Clear decisions made after the failed step so the engine can run forward again.
    const def = state.models[instance.modelId].def;
    const after = new Set();
    const walk = (stepId) => {
      def.transitions.filter((item) => item.from === stepId).forEach((item) => {
        if (!after.has(item.to)) {
          after.add(item.to);
          walk(item.to);
        }
      });
    };
    walk(failed.stepId);
    after.forEach((stepId) => {
      delete instance.stepState[stepId];
      instance.rows = instance.rows.filter((row) => row.stepId !== stepId);
    });
    def.transitions.forEach((item) => {
      if (item.from === failed.stepId || after.has(item.from) || after.has(item.to)) {
        delete instance.transitions[item.id];
      }
    });
    log(instance.id, `Resubmitted instance ${instance.id} from step ${failed.stepId}.`);
    settle(instance);
    return { ok: true, instance: publicInstance(instance) };
  }

  function stepById(instance, stepId) {
    return state.models[instance.modelId].def.steps.find((step) => step.id === stepId);
  }

  function lastRow(instance, stepId) {
    for (let i = instance.rows.length - 1; i >= 0; i--) {
      if (instance.rows[i].stepId === stepId) return instance.rows[i];
    }
    return null;
  }

  function openRow(instance, step) {
    const row = {
      stepId: step.id,
      label: step.label,
      status: "Started",
      input: clone(instance.pipeline),
      pipeline: clone(instance.pipeline),
      error: null
    };
    instance.rows.push(row);
    return row;
  }

  function leave(instance, step) {
    const def = state.models[instance.modelId].def;
    const outs = def.transitions.filter((item) => item.from === step.id);
    if (step.type === "xor") {
      let chosen = outs.find((item) => !item.else && test(item.cond, instance.pipeline));
      if (!chosen) chosen = outs.find((item) => item.else);
      if (!chosen) throw new Error(`Gateway ${step.id} has no true condition and no Default transition.`);
      outs.forEach((item) => { instance.transitions[item.id] = item === chosen; });
      return;
    }
    outs.forEach((item) => {
      instance.transitions[item.id] = item.cond ? test(item.cond, instance.pipeline) : true;
    });
  }

  function fail(instance, step, row, message) {
    row.status = "Failed";
    row.error = message;
    row.pipeline = clone(instance.pipeline);
    instance.stepState[step.id] = "failed";
    const def = state.models[instance.modelId].def;
    def.transitions.filter((item) => item.from === step.id).forEach((item) => {
      instance.transitions[item.id] = false;
    });
    log(instance.id, `Step ${step.id} failed: ${message}`);
  }

  function execute(instance, step) {
    const row = openRow(instance, step);
    try {
      if (step.type === "service") {
        const service = services[step.service];
        if (!service) throw new Error(`Service ${step.service} is not registered.`);
        if (service.fail) throw new Error(service.failMessage || `${step.service} failed`);
        Object.assign(instance.pipeline, service.run(instance.pipeline, instance) || {});
      } else if (step.type === "user") {
        const task = {
          id: "T" + (++state.seq.task),
          instanceId: instance.id,
          stepId: step.id,
          name: step.label,
          status: "Active",
          data: clone(instance.pipeline)
        };
        state.tasks.unshift(task);
        row.status = "Waiting";
        row.taskId = task.id;
        instance.stepState[step.id] = "waiting";
        instance.waitingStep = step.id;
        log(instance.id, `User task ${task.id} is waiting at ${step.id}.`);
        return;
      } else if (step.type === "receive") {
        const correlationId = "ORDER:" + instance.pipeline[step.correlationField || "orderId"];
        state.correlations[correlationId] = { instanceId: instance.id, stepId: step.id };
        row.status = "Waiting";
        instance.stepState[step.id] = "waiting";
        instance.waitingStep = step.id;
        instance.pipeline.correlationId = correlationId;
        log(instance.id, `Instance ${instance.id} is waiting for correlation ${correlationId}.`);
        return;
      } else if (step.type === "start" || step.type === "end" || step.type === "xor" || step.type === "and") {
        // Gateways and events only route the token.
      } else {
        throw new Error(`Unknown step type ${step.type}`);
      }
      leave(instance, step);
      row.status = "Completed";
      row.pipeline = clone(instance.pipeline);
      instance.stepState[step.id] = "done";
    } catch (error) {
      fail(instance, step, row, error.message);
    }
  }

  function settle(instance) {
    const def = state.models[instance.modelId].def;
    let progress = true;
    while (progress && instance.status === STATUS.STARTED) {
      progress = false;
      for (const step of def.steps) {
        if (instance.stepState[step.id]) continue;
        const incoming = def.transitions.filter((item) => item.to === step.id);
        if (incoming.some((item) => instance.transitions[item.id] === undefined)) continue;
        const arrived = incoming.filter((item) => instance.transitions[item.id] === true).length;
        const join = step.type === "and" ? "AND" : "OR";
        const ready = step.type === "start" || (join === "AND" ? arrived === incoming.length && incoming.length > 0 : arrived > 0);
        progress = true;
        if (ready) {
          execute(instance, step);
          continue;
        }
        instance.stepState[step.id] = "dead";
        def.transitions.filter((item) => item.from === step.id).forEach((item) => {
          instance.transitions[item.id] = false;
        });
      }
    }
    const waiting = Object.values(instance.stepState).includes("waiting");
    if (instance.status === STATUS.STARTED && !waiting) {
      const failed = def.steps.find((step) => instance.stepState[step.id] === "failed");
      instance.status = failed ? STATUS.FAILED : STATUS.COMPLETED;
      instance.error = failed ? (lastRow(instance, failed.id) || {}).error : null;
      log(instance.id, `Instance ${instance.id} ${failed ? "failed" : "completed"}.`);
    }
  }

  function publicInstance(instance) {
    return clone(instance);
  }

  return {
    state,
    deploy,
    enable,
    start,
    correlate,
    completeTask,
    resubmit,
    snapshot() {
      return {
        models: Object.keys(state.models).map((id) => ({ id, enabled: state.models[id].enabled })),
        instances: state.instances.map(publicInstance),
        tasks: clone(state.tasks),
        correlations: clone(state.correlations),
        audit: clone(state.audit)
      };
    }
  };
}

module.exports = { createEngine, STATUS };
