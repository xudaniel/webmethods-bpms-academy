// Pick node:sqlite when available, otherwise an atomic JSON file.
import path from "node:path";
import { createJsonFileStore } from "./store-jsonfile.js";
import { createSqliteStore, sqliteAvailable } from "./store-sqlite.js";

export async function createNodeStore(options) {
  const opt = options || {};
  const dir = opt.dir || path.join(process.cwd(), "examples/bpms-server/data");
  const prefer = opt.prefer || process.env.PE_STORE || "auto";
  if (prefer !== "json" && (prefer === "sqlite" || prefer === "auto") && await sqliteAvailable()) {
    try {
      return await createSqliteStore(opt.sqlitePath || path.join(dir, "engine.sqlite"));
    } catch (e) {
      if (prefer === "sqlite") throw e;
    }
  }
  return createJsonFileStore(opt.jsonPath || path.join(dir, "engine.json"));
}
