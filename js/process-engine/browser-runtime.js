// Browser runtime: IndexedDB (with fallback), VirtualClock, in-memory bus.
import { createEngine } from "./engine.js";
import { createIndexedDbStore } from "./store-indexeddb.js";
import { createMemoryStore } from "./store-memory.js";
import { createVirtualClock } from "./clock.js";
import { createInMemoryEventBus } from "./transport.js";
import { defaultBrowserServices } from "./services.js";

export async function createBrowserEngine(options) {
  const opt = options || {};
  let store = opt.store;
  if (!store) {
    try { store = await createIndexedDbStore(); }
    catch (e) { store = createMemoryStore(); }
  }
  const clock = opt.clock || createVirtualClock(opt.startClock);
  const engine = await createEngine({
    store,
    clock,
    transport: opt.transport || createInMemoryEventBus(),
    services: opt.services || defaultBrowserServices(),
    taskEngine: opt.taskEngine || (typeof window !== "undefined" ? window.TASK_ENGINE : null),
    taskData: opt.taskData || (typeof window !== "undefined" ? window.TASK_ENGINE_DATA : null)
  });
  if (opt.templates !== false) await engine.deployTemplates();
  return engine;
}
