// Public Process Engine facade. Isomorphic: adapters are injected.
import { createKernel } from "./kernel.js";
import { createMemoryStore } from "./store-memory.js";
import { createVirtualClock } from "./clock.js";
import { createInMemoryEventBus } from "./transport.js";
import { defaultBrowserServices } from "./services.js";
import { createTaskPlugin } from "./task-plugin.js";
import { parseBpmn, exportBpmn } from "./bpmn.js";
import { templates } from "./templates.js";
import { normalizeDefinition } from "./ir.js";
import { evaluate } from "./expr.js";
import { clone } from "./util.js";

export async function createEngine(options) {
  const opt = options || {};
  const store = opt.store || createMemoryStore();
  if (store.ready) await store.ready();
  const clock = opt.clock || createVirtualClock(opt.startClock);
  const transport = opt.transport || createInMemoryEventBus();
  const services = opt.services || defaultBrowserServices();
  const tasks = opt.tasks || (opt.taskEngine ? createTaskPlugin(opt.taskEngine, opt.taskData, { startClock: clock.now() }) : null);
  const kernel = createKernel({ store, clock, transport, services, tasks });

  async function deploy(definition) {
    const def = typeof definition === "string" && definition.indexOf("<") >= 0
      ? parseBpmn(definition)
      : normalizeDefinition(definition);
    return kernel.deploy(def);
  }

  async function deployTemplates() {
    for (const t of templates) await kernel.deploy(normalizeDefinition(t));
    return store.listDefinitions();
  }

  const api = {
    store, clock, transport, services, tasks, kernel,
    deploy, deployTemplates,
    parseBpmn, exportBpmn, evaluate,
    start: (id, pipeline) => kernel.startInstance(id, pipeline),
    step: (id) => kernel.step(id),
    run: (id) => kernel.runUntilIdle(id),
    getDefinition: (id) => store.getDefinition(id),
    listDefinitions: () => store.listDefinitions(),
    getInstance: (id) => store.getInstance(id),
    listInstances: () => store.listInstances(),
    snapshot: (id) => kernel.snapshot(id),
    completeTask: (taskId, userId, payload) => kernel.completeTask(taskId, userId, payload),
    claimTask: async (taskId, userId) => {
      const state = await kernel.loadTaskState();
      tasks.syncNow(state, clock.now());
      const r = tasks.claim(state, taskId, userId);
      await kernel.saveTaskState(state);
      return r;
    },
    releaseTask: async (taskId, userId) => {
      const state = await kernel.loadTaskState();
      const r = tasks.release(state, taskId, userId);
      await kernel.saveTaskState(state);
      return r;
    },
    delegateTask: async (taskId, userId, target) => {
      const state = await kernel.loadTaskState();
      const r = tasks.delegate(state, taskId, userId, target);
      await kernel.saveTaskState(state);
      return r;
    },
    correlate: (msg) => kernel.correlate(msg),
    replayDlq: (id) => kernel.replayDlq(id),
    suspend: (id) => kernel.suspend(id),
    resume: (id) => kernel.resume(id),
    cancel: (id, reason) => kernel.cancel(id, reason),
    editPipeline: (id, patch) => kernel.editPipeline(id, patch),
    resubmit: (id, nodeId, patch) => kernel.resubmit(id, nodeId, patch),
    advance: (ms) => kernel.advance(ms),
    listDlq: () => store.listDlq(),
    listTasks: async () => {
      if (!tasks) return [];
      const state = await kernel.loadTaskState();
      return tasks.search(state, { includeTaskData: true }).tasks;
    },
    exportDefinition: async (id) => exportBpmn(await store.getDefinition(id)),
    clone
  };
  return api;
}

export { parseBpmn, exportBpmn, templates, evaluate };
