// Node runtime: SystemClock or VirtualClock, Node store, HTTP services, Task Engine via createRequire.
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createEngine } from "./engine.js";
import { createNodeStore } from "./store-node.js";
import { createSystemClock, createVirtualClock } from "./clock.js";
import { createServerEventTransport } from "./transport.js";
import { defaultNodeServices } from "./services.js";
import { createMemoryStore } from "./store-memory.js";

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export function loadTaskEngine() {
  const TE = require(path.join(root, "js/task-engine/engine.js"));
  const DATA = require(path.join(root, "js/task-engine/data.js"));
  return { TE, DATA };
}

export async function createNodeEngine(options) {
  const opt = options || {};
  const { TE, DATA } = loadTaskEngine();
  const store = opt.store || (opt.memory ? createMemoryStore() : await createNodeStore(opt.storeOptions));
  const clock = opt.clock || (opt.virtual ? createVirtualClock(opt.startClock) : createSystemClock());
  const transport = opt.transport || createServerEventTransport({ webhooks: opt.webhooks || [] });
  const services = opt.services || defaultNodeServices();
  const engine = await createEngine({
    store, clock, transport, services,
    taskEngine: TE,
    taskData: DATA,
    startClock: clock.now()
  });
  if (opt.templates !== false) await engine.deployTemplates();
  return engine;
}
