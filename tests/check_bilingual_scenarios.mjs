#!/usr/bin/env node
/**
 * Gate: scenario-track bilingual { en, zh } fields and source keys.
 * Complements check_bilingual_kb.mjs for the Solve real problems track.
 *
 * Usage: node tests/check_bilingual_scenarios.mjs
 */
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];
const fail = (msg) => failures.push(msg);

function isBi(v) {
  return v && typeof v === "object" && typeof v.en === "string" && typeof v.zh === "string" && v.en.trim() && v.zh.trim();
}

function load() {
  const sandbox = { window: {}, console, Object, Array, JSON };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(root, "js/ibm-sources.js"), "utf8"), sandbox);
  vm.runInContext(fs.readFileSync(path.join(root, "js/scenarios-data.js"), "utf8"), sandbox);
  return sandbox.window.SCENARIOS;
}

const OFFICIAL = /^https:\/\/(www\.ibm\.com\/|github\.com\/IBM\/)/;

function loadCatalog() {
  const code = fs.readFileSync(path.join(root, "js/knowledge.js"), "utf8");
  const cut = code.indexOf("// Resolve bilingual fields for the active language");
  if (cut < 0) throw new Error("knowledge.js resolve marker missing");
  const sandbox = { window: { LANG: "en", ACADEMY: null }, console, Object, Array, JSON };
  vm.createContext(sandbox);
  vm.runInContext(code.slice(0, cut), sandbox);
  const K = sandbox.window.KNOWLEDGE;
  const facts = new Map();
  (K.topics || []).forEach((t) => (t.facts || []).forEach((f) => facts.set(f.id, f)));
  return { facts, sources: K.sources };
}

const S = load();
const catalog = loadCatalog();
const checkFactRefs = (where, refs) => {
  (refs || []).forEach((id) => {
    const f = catalog.facts.get(id);
    if (!f) {
      fail(`${where} unknown catalog fact ${id}`);
      return;
    }
    const official = (f.sources || []).map((n) => catalog.sources[n]).filter((s) => s && OFFICIAL.test(s[1]));
    if (!official.length) fail(`${where} catalog fact ${id} has no official IBM source to show`);
  });
};
if (!S) {
  fail("SCENARIOS did not load");
} else {
  if (!S.checked) fail("checked date missing");
  if (!S.sources || typeof S.sources !== "object") fail("sources missing");
  const sourceKeys = Object.keys(S.sources);
  if (sourceKeys.length < 10) fail(`expected many sources, got ${sourceKeys.length}`);
  sourceKeys.forEach((k) => {
    const s = S.sources[k];
    if (!Array.isArray(s) || s.length !== 2 || !s[0] || !s[1]) fail(`source ${k} must be [label, url]`);
    if (!/^https:\/\/(www\.ibm\.com\/|github\.com\/IBM\/)/.test(s[1])) {
      fail(`source ${k} URL must be IBM docs/support or IBM GitHub: ${s[1]}`);
    }
  });

  if (!Array.isArray(S.scenarios) || S.scenarios.length !== 4) {
    fail(`expected 4 scenarios, got ${S.scenarios ? S.scenarios.length : 0}`);
  }

  const ids = new Set();
  (S.scenarios || []).forEach((sc) => {
    if (!sc.id) fail("scenario missing id");
    if (ids.has(sc.id)) fail(`duplicate scenario id ${sc.id}`);
    ids.add(sc.id);
    if (!isBi(sc.title)) fail(`${sc.id}: title must be {en,zh}`);
    if (!isBi(sc.symptom)) fail(`${sc.id}: symptom must be {en,zh}`);
    if (!isBi(sc.goal)) fail(`${sc.id}: goal must be {en,zh}`);
    if (!sc.stack || !isBi({ en: sc.stack.en, zh: sc.stack.zh }) || !isBi(sc.stack.needs) || !sc.stack.href) {
      fail(`${sc.id}: stack must have en, zh, needs:{en,zh}, href`);
    }
    if (!Array.isArray(sc.steps) || sc.steps.length < 3) fail(`${sc.id}: need at least 3 steps`);
    sc.steps.forEach((st, i) => {
      if (!isBi(st.title) || !isBi(st.body)) fail(`${sc.id} step[${i}] title/body must be {en,zh}`);
      (st.src || []).forEach((k) => {
        if (!S.sources[k]) fail(`${sc.id} step[${i}] unknown source key ${k}`);
      });
      checkFactRefs(`${sc.id} step[${i}]`, st.facts);
      (st.links || []).forEach((l, j) => {
        if (!l.href || !isBi({ en: l.en, zh: l.zh })) fail(`${sc.id} step[${i}] link[${j}] must be bilingual with href`);
      });
    });
    if (!Array.isArray(sc.decisions) || sc.decisions.length < 1) fail(`${sc.id}: decisions missing`);
    sc.decisions.forEach((d, i) => {
      if (!isBi(d.q) || !isBi(d.a)) fail(`${sc.id} decision[${i}] must be {en,zh}`);
      (d.src || []).forEach((k) => {
        if (!S.sources[k]) fail(`${sc.id} decision[${i}] unknown source ${k}`);
      });
    });
    if (!Array.isArray(sc.mistakes) || sc.mistakes.length < 1) fail(`${sc.id}: mistakes missing`);
    sc.mistakes.forEach((m, i) => {
      if (!isBi(m)) fail(`${sc.id} mistake[${i}] must be {en,zh}`);
    });
    if (!Array.isArray(sc.check) || sc.check.length < 1) fail(`${sc.id}: self-check missing`);
    sc.check.forEach((q, i) => {
      if (!isBi(q.q) || !isBi(q.e)) fail(`${sc.id} check[${i}] q/e must be {en,zh}`);
      if (!Array.isArray(q.a) || q.a.length < 2) fail(`${sc.id} check[${i}] needs options`);
      q.a.forEach((o, j) => {
        if (!isBi(o)) fail(`${sc.id} check[${i}] option[${j}] must be {en,zh}`);
      });
      if (typeof q.c !== "number" || q.c < 0 || q.c >= q.a.length) fail(`${sc.id} check[${i}] bad answer index`);
    });
    (sc.unverified || []).forEach((u, i) => {
      if (!isBi(u)) fail(`${sc.id} unverified[${i}] must be {en,zh}`);
    });
    if (!Array.isArray(sc.kb) || sc.kb.length < 1) fail(`${sc.id}: kb links missing`);
  });

  const expected = ["upgrade-1015", "without-mws", "stuck-resubmit", "pe-performance"];
  expected.forEach((id) => {
    if (!ids.has(id)) fail(`missing scenario ${id}`);
  });

  // Page shell + renderer + zh overlay must exist
  ["scenarios.html", "js/scenarios.js", "js/zh/scenarios.js"].forEach((rel) => {
    if (!fs.existsSync(path.join(root, rel))) fail(`missing ${rel}`);
  });
  const zh = fs.readFileSync(path.join(root, "js/zh/scenarios.js"), "utf8");
  if (!/sc\.h1/.test(zh) || !/实战场景/.test(zh)) fail("js/zh/scenarios.js missing Chinese page keys");
}

if (failures.length) {
  console.error("check_bilingual_scenarios FAILED:");
  failures.forEach((f) => console.error(" -", f));
  process.exit(1);
}
console.log(
  `check_bilingual_scenarios OK: ${S.scenarios.length} scenarios, ${Object.keys(S.sources).length} sources, bilingual steps/decisions/checks.`
);
