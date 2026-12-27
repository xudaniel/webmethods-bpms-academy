// In-memory StoreAdapter. Works in the browser and in Node. Sync internals, async API.
import { clone } from "./util.js";

const COLLECTIONS = [
  "definitions", "instances", "tokens", "tasks", "audit", "timers",
  "subscriptions", "buffers", "dlq", "idempotency", "meta"
];

function empty() {
  const state = {};
  COLLECTIONS.forEach((name) => { state[name] = {}; });
  state.meta.seq = { n: 0 };
  return state;
}

export class MemoryStore {
  constructor(seed) {
    this.kind = "memory";
    this.state = seed ? clone(seed) : empty();
    COLLECTIONS.forEach((name) => { if (!this.state[name]) this.state[name] = {}; });
    if (!this.state.meta.seq) this.state.meta.seq = { n: 0 };
  }

  async ready() { return this; }

  seq() { return this.state.meta.seq; }

  async put(collection, id, value) {
    this.state[collection][String(id)] = clone(value);
    return clone(value);
  }

  async get(collection, id) {
    const row = this.state[collection][String(id)];
    return row == null ? null : clone(row);
  }

  async delete(collection, id) {
    delete this.state[collection][String(id)];
  }

  async list(collection, pred) {
    const rows = Object.values(this.state[collection] || {}).map(clone);
    return pred ? rows.filter(pred) : rows;
  }

  async putDefinition(def) { return this.put("definitions", def.id, def); }
  async getDefinition(id) { return this.get("definitions", id); }
  async listDefinitions() { return this.list("definitions"); }

  async putInstance(inst) { return this.put("instances", inst.id, inst); }
  async getInstance(id) { return this.get("instances", id); }
  async listInstances() { return this.list("instances"); }

  async putToken(token) { return this.put("tokens", token.id, token); }
  async getToken(id) { return this.get("tokens", id); }
  async listTokens(instanceId) {
    return this.list("tokens", (t) => !instanceId || t.instanceId === instanceId);
  }

  async putTask(task) { return this.put("tasks", task.id || task.taskID, task); }
  async getTask(id) { return this.get("tasks", id); }
  async listTasks() { return this.list("tasks"); }

  async appendAudit(entry) {
    const id = entry.id || `a-${Object.keys(this.state.audit).length + 1}`;
    return this.put("audit", id, Object.assign({ id }, entry));
  }
  async listAudit(instanceId) {
    const rows = await this.list("audit", (a) => !instanceId || a.instanceId === instanceId);
    return rows.sort((a, b) => (a.at || 0) - (b.at || 0));
  }

  async putTimer(timer) { return this.put("timers", timer.id, timer); }
  async listTimers() { return this.list("timers"); }
  async deleteTimer(id) { return this.delete("timers", id); }

  async putSubscription(sub) { return this.put("subscriptions", sub.id, sub); }
  async listSubscriptions() { return this.list("subscriptions"); }
  async deleteSubscription(id) { return this.delete("subscriptions", id); }

  async putBuffer(msg) { return this.put("buffers", msg.id, msg); }
  async listBuffers() { return this.list("buffers"); }
  async deleteBuffer(id) { return this.delete("buffers", id); }

  async putDlq(item) { return this.put("dlq", item.id, item); }
  async listDlq() { return this.list("dlq"); }
  async deleteDlq(id) { return this.delete("dlq", id); }

  async putIdempotency(key, value) { return this.put("idempotency", key, value); }
  async getIdempotency(key) { return this.get("idempotency", key); }

  async snapshot() { return clone(this.state); }
  async restore(snap) { this.state = snap ? clone(snap) : empty(); }

  async close() {}
}

export function createMemoryStore(seed) {
  return new MemoryStore(seed);
}
