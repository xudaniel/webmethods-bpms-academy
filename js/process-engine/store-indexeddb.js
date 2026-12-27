// Browser StoreAdapter: IndexedDB, then localStorage, then memory.
import { MemoryStore } from "./store-memory.js";
import { clone } from "./util.js";

const DB_NAME = "wm-academy-process-engine";
const STORE = "snapshot";

function hasIndexedDb() {
  try { return typeof indexedDB !== "undefined" && indexedDB; } catch (e) { return false; }
}

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function idbGet(db) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).get("engine");
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

function idbPut(db, value) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(value, "engine");
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export class IndexedDbStore extends MemoryStore {
  constructor(options) {
    super();
    this.kind = "indexeddb";
    this.key = (options && options.key) || "wm-academy-pe-snapshot";
    this.db = null;
    this.fallback = "memory";
  }

  async ready() {
    if (hasIndexedDb()) {
      try {
        this.db = await openDb();
        const snap = await idbGet(this.db);
        if (snap) this.state = snap;
        this.fallback = "indexeddb";
        return this;
      } catch (e) {
        this.db = null;
      }
    }
    try {
      if (typeof localStorage !== "undefined") {
        const raw = localStorage.getItem(this.key);
        if (raw) this.state = JSON.parse(raw);
        this.fallback = "localStorage";
        this.kind = "localStorage";
        return this;
      }
    } catch (e) { /* private mode */ }
    this.kind = "memory";
    this.fallback = "memory";
    return this;
  }

  async persist() {
    const snap = clone(this.state);
    if (this.db) {
      await idbPut(this.db, snap);
      return;
    }
    if (this.fallback === "localStorage") {
      try { localStorage.setItem(this.key, JSON.stringify(snap)); } catch (e) { /* quota */ }
    }
  }

  async put(collection, id, value) {
    const out = await super.put(collection, id, value);
    await this.persist();
    return out;
  }

  async delete(collection, id) {
    await super.delete(collection, id);
    await this.persist();
  }

  async restore(snap) {
    await super.restore(snap);
    await this.persist();
  }
}

export async function createIndexedDbStore(options) {
  const store = new IndexedDbStore(options);
  await store.ready();
  return store;
}
