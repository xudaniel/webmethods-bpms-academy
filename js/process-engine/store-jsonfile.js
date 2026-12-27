// Node JSON-file StoreAdapter with atomic replace. Fallback when node:sqlite is missing.
import fs from "node:fs";
import path from "node:path";
import { MemoryStore } from "./store-memory.js";
import { clone } from "./util.js";

export class JsonFileStore extends MemoryStore {
  constructor(filePath) {
    super();
    this.kind = "jsonfile";
    this.filePath = filePath;
  }

  async ready() {
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    if (fs.existsSync(this.filePath)) {
      const raw = fs.readFileSync(this.filePath, "utf8");
      if (raw.trim()) this.state = JSON.parse(raw);
    }
    return this;
  }

  async persist() {
    const dir = path.dirname(this.filePath);
    fs.mkdirSync(dir, { recursive: true });
    const tmp = this.filePath + "." + process.pid + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(this.state));
    fs.renameSync(tmp, this.filePath);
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

  async snapshot() { return clone(this.state); }
}

export async function createJsonFileStore(filePath) {
  const store = new JsonFileStore(filePath);
  await store.ready();
  return store;
}
