#!/usr/bin/env node
// One list of IBM sources. Fails when:
//  - js/ibm-sources.js declares the same URL twice, or a URL outside www.ibm.com / github.com/IBM;
//  - js/upgrade-data.js, js/scenarios-data.js or js/sandbox/data.js declares its own URL instead of picking from js/ibm-sources.js;
//  - a key in js/ibm-sources.js is used by no page (planner, scenarios, sandbox);
//  - js/knowledge.js lists the same URL twice under the same title (an exact duplicate).
// Also prints how many knowledge-base sources point at a page that is in the shared list (for information).
// Run: node tests/check_sources.mjs
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const failures = [];
const fail = (m) => failures.push(m);
const OFFICIAL = /^https:\/\/(www\.ibm\.com\/|github\.com\/IBM\/)/;

function run(files, cutKnowledge) {
  const s = { window: { LANG: "en" }, console, Object, Array, JSON };
  vm.createContext(s);
  for (const f of files) {
    let code = read(f);
    if (cutKnowledge && f === "js/knowledge.js") {
      const cut = Math.max(code.indexOf("// Resolve bilingual fields"), code.indexOf("// Resolve { en, zh } fields"));
      if (cut > 0) code = code.slice(0, cut);
    }
    vm.runInContext(code, s);
  }
  return s.window;
}

// 1. The shared list
const W = run(["js/ibm-sources.js", "js/upgrade-data.js", "js/scenarios-data.js"]);
const all = W.IBM_SOURCES.all;
const seen = new Map();
for (const [k, v] of Object.entries(all)) {
  if (!Array.isArray(v) || v.length !== 2 || !v[0] || !v[1]) { fail(`ibm-sources.js: ${k} is not [title, url]`); continue; }
  if (!OFFICIAL.test(v[1])) fail(`ibm-sources.js: ${k} is not an official IBM URL: ${v[1]}`);
  if (seen.has(v[1])) fail(`ibm-sources.js: ${k} repeats the URL of ${seen.get(v[1])}`);
  else seen.set(v[1], k);
}

// 2. Data files pick, they do not declare
for (const f of ["js/upgrade-data.js", "js/scenarios-data.js", "js/sandbox/data.js"]) {
  const urls = read(f).match(/https?:\/\/[^\s"'`)]+/g) || [];
  if (urls.length) fail(`${f}: declares its own URL(s) (${urls.slice(0, 2).join(", ")}); add them to js/ibm-sources.js and pick by key`);
}
const SANDBOX = createRequire(import.meta.url)(path.join(root, "js/sandbox/data.js"));
for (const k of SANDBOX.sourceKeys) if (!all[k]) fail(`js/sandbox/data.js: unknown source key ${k}`);
const used = new Set([...Object.keys(W.UPGRADE.sources), ...Object.keys(W.SCENARIOS.sources), ...SANDBOX.sourceKeys]);
const unused = Object.keys(all).filter((k) => !used.has(k));
if (unused.length) fail(`ibm-sources.js: keys no page uses: ${unused.join(", ")}`);

// 3. Knowledge base: no exact duplicates
const K = run(["js/knowledge.js"], true).KNOWLEDGE;
const kseen = new Map();
let shared = 0;
for (const [n, v] of Object.entries(K.sources)) {
  const key = v[1] + "\u0000" + v[0];
  if (kseen.has(key)) fail(`knowledge.js: source ${n} repeats source ${kseen.get(key)} (same title and URL)`);
  else kseen.set(key, n);
  if (seen.has(v[1])) shared++;
}

if (failures.length) {
  console.error("check_sources FAILED:\n  " + failures.join("\n  "));
  process.exit(1);
}
console.log(`check_sources OK: ${Object.keys(all).length} shared IBM pages (planner ${Object.keys(W.UPGRADE.sources).length}, scenarios ${Object.keys(W.SCENARIOS.sources).length}, sandbox ${SANDBOX.sourceKeys.length}); knowledge base ${Object.keys(K.sources).length} sources, ${shared} of them also in the shared list.`);
