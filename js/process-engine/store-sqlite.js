// Node StoreAdapter using built-in node:sqlite when the runtime provides it.
import { MemoryStore } from "./store-memory.js";
import { clone } from "./util.js";

const COLLECTIONS = [
  "definitions", "instances", "tokens", "tasks", "audit", "timers",
  "subscriptions", "buffers", "dlq", "idempotency", "meta"
];

export async function sqliteAvailable() {
  try {
    await import("node:sqlite");
    return true;
  } catch (e) {
    return false;
  }
}

export class SqliteStore extends MemoryStore {
  constructor(filePath, DatabaseSync) {
    super();
    this.kind = "sqlite";
    this.filePath = filePath;
    this.DatabaseSync = DatabaseSync;
    this.db = null;
  }

  async ready() {
    this.db = new this.DatabaseSync(this.filePath);
    this.db.exec("CREATE TABLE IF NOT EXISTS kv (collection TEXT NOT NULL, id TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY (collection, id))");
    const rows = this.db.prepare("SELECT collection, id, value FROM kv").all();
    rows.forEach((row) => {
      if (!this.state[row.collection]) this.state[row.collection] = {};
      this.state[row.collection][row.id] = JSON.parse(row.value);
    });
    if (!this.state.meta.seq) this.state.meta.seq = { n: 0 };
    return this;
  }

  persistRow(collection, id, value) {
    this.db.prepare("INSERT OR REPLACE INTO kv (collection, id, value) VALUES (?, ?, ?)").run(collection, String(id), JSON.stringify(value));
  }

  async persistAll() {
    this.db.exec("BEGIN");
    try {
      this.db.exec("DELETE FROM kv");
      COLLECTIONS.forEach((collection) => {
        Object.keys(this.state[collection] || {}).forEach((id) => {
          this.persistRow(collection, id, this.state[collection][id]);
        });
      });
      this.db.exec("COMMIT");
    } catch (e) {
      this.db.exec("ROLLBACK");
      throw e;
    }
  }

  async put(collection, id, value) {
    const out = await super.put(collection, id, value);
    this.persistRow(collection, id, out);
    return out;
  }

  async delete(collection, id) {
    await super.delete(collection, id);
    this.db.prepare("DELETE FROM kv WHERE collection = ? AND id = ?").run(collection, String(id));
  }

  async restore(snap) {
    await super.restore(snap);
    await this.persistAll();
  }

  async snapshot() { return clone(this.state); }

  async close() {
    if (this.db) this.db.close();
    this.db = null;
  }
}

export async function createSqliteStore(filePath) {
  const mod = await import("node:sqlite");
  const store = new SqliteStore(filePath, mod.DatabaseSync);
  await store.ready();
  return store;
}
