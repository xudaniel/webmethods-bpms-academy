#!/usr/bin/env node
/**
 * Gate: knowledge-base family/topics are bilingual { en, zh } with matching
 * fact counts, and resolve correctly for both languages. No browser needed.
 *
 * Usage: node tests/check_bilingual_kb.mjs
 */
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];

function fail(msg) {
  failures.push(msg);
}

function loadRaw() {
  const code = fs.readFileSync(path.join(root, "js/knowledge.js"), "utf8");
  // Stop before localize so we can inspect { en, zh } objects.
  const cut = code.indexOf("// Resolve { en, zh } fields");
  if (cut < 0) fail("knowledge.js missing bilingual resolve block");
  const sandbox = {
    window: { LANG: "en", ACADEMY: null },
    console,
    Object,
    Array,
    JSON,
  };
  vm.createContext(sandbox);
  vm.runInContext(cut > 0 ? code.slice(0, cut) : code, sandbox);
  return sandbox.window.KNOWLEDGE;
}

function loadResolved(lang) {
  const sandbox = {
    window: {
      LANG: lang,
      ACADEMY: { glossary: [], quiz: [], sources: [] },
    },
    console,
    Object,
    Array,
    JSON,
  };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(root, "js/knowledge.js"), "utf8"), sandbox);
  return sandbox.window.KNOWLEDGE;
}

function isBi(v) {
  return v && typeof v === "object" && typeof v.en === "string" && typeof v.zh === "string" && v.en && v.zh;
}

const raw = loadRaw();
if (!raw) {
  fail("KNOWLEDGE did not load");
} else {
  if (!Array.isArray(raw.family) || raw.family.length < 1) fail("family missing");
  raw.family.forEach((row, i) => {
    if (!isBi(row.name) || !isBi(row.role)) fail(`family[${i}] must be { name:{en,zh}, role:{en,zh} }`);
  });
  if (!Array.isArray(raw.topics) || raw.topics.length < 1) fail("topics missing");
  const ids = new Set();
  let facts = 0;
  raw.topics.forEach((t) => {
    if (!t.id) fail("topic missing id");
    if (ids.has(t.id)) fail(`duplicate topic id ${t.id}`);
    ids.add(t.id);
    if (!isBi(t.title)) fail(`${t.id}: title must be {en,zh}`);
    if (!isBi(t.summary)) fail(`${t.id}: summary must be {en,zh}`);
    if (!isBi(t.practice)) fail(`${t.id}: practice must be {en,zh}`);
    if (!Array.isArray(t.facts) || t.facts.length < 1) fail(`${t.id}: facts missing`);
    t.facts.forEach((f, i) => {
      if (!isBi(f)) fail(`${t.id} fact[${i}] must be {en,zh}`);
    });
    facts += t.facts.length;
    if (!Array.isArray(t.sources)) fail(`${t.id}: sources must stay a number[]`);
  });
  if (raw.topics.length !== 25) fail(`expected 25 topics, got ${raw.topics.length}`);
  if (facts !== 199) fail(`expected 199 facts, got ${facts}`);
  const official = raw.topics.filter((t) => t.official);
  if (official.length !== 4) fail(`expected 4 official topics, got ${official.length}`);

  const guides = fs.readFileSync(path.join(root, "js/zh/guides.js"), "utf8");
  if (/Z\.knowledge\s*=/.test(guides)) {
    fail("js/zh/guides.js still defines Z.knowledge — topic text must live only in js/knowledge.js");
  }
}

const en = loadResolved("en");
const zh = loadResolved("zh");
if (en && zh) {
  if (typeof en.topics[0].title !== "string") fail("en resolve left bilingual objects");
  if (en.topics[0].title === zh.topics[0].title) fail("en/zh titles should differ after resolve");
  if (en.topics[0].facts[0] === zh.topics[0].facts[0]) fail("en/zh facts should differ after resolve");
  if (!Array.isArray(en.family[0]) || en.family[0].length !== 2) fail("family should resolve to [name, role]");
}

if (failures.length) {
  console.error("check_bilingual_kb FAILED:");
  failures.forEach((f) => console.error(" -", f));
  process.exit(1);
}
console.log(
  `check_bilingual_kb OK: ${raw.topics.length} topics, ${raw.topics.reduce((n, t) => n + t.facts.length, 0)} bilingual facts, ${raw.family.length} family rows.`
);
