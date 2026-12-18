#!/usr/bin/env node
/**
 * Gate: knowledge-base family/topics are bilingual, and every fact is a catalog
 * row { id, en, zh, sources[], reviewed }. No browser needed.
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
  const cut = code.indexOf("// Resolve bilingual fields") >= 0
    ? code.indexOf("// Resolve bilingual fields")
    : code.indexOf("// Resolve { en, zh } fields");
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
  const topicIds = new Set();
  const factIds = new Set();
  let facts = 0;
  const sourceKeys = new Set(Object.keys(raw.sources || {}).map(String));
  raw.topics.forEach((t) => {
    if (!t.id) fail("topic missing id");
    if (topicIds.has(t.id)) fail(`duplicate topic id ${t.id}`);
    topicIds.add(t.id);
    if (!t.reviewed || !/^\d{4}-\d{2}-\d{2}$/.test(t.reviewed)) fail(`${t.id}: topic reviewed YYYY-MM-DD required`);
    if (!isBi(t.title)) fail(`${t.id}: title must be {en,zh}`);
    if (!isBi(t.summary)) fail(`${t.id}: summary must be {en,zh}`);
    if (!isBi(t.practice)) fail(`${t.id}: practice must be {en,zh}`);
    if (!Array.isArray(t.facts) || t.facts.length < 1) fail(`${t.id}: facts missing`);
    if (!Array.isArray(t.sources)) fail(`${t.id}: sources must stay a number[]`);
    t.facts.forEach((f, i) => {
      if (!f || typeof f !== "object") {
        fail(`${t.id} fact[${i}] must be a catalog object`);
        return;
      }
      if (!f.id || typeof f.id !== "string") fail(`${t.id} fact[${i}] missing id`);
      if (factIds.has(f.id)) fail(`duplicate fact id ${f.id}`);
      factIds.add(f.id);
      if (!isBi(f)) fail(`${f.id}: must include en and zh`);
      if (!Array.isArray(f.sources)) fail(`${f.id}: sources[] required`);
      if (t.id !== "checklist" && f.sources.length < 1) fail(`${f.id}: non-synthesis facts need at least one source`);
      f.sources.forEach((n) => {
        if (!sourceKeys.has(String(n))) fail(`${f.id}: unknown source ${n}`);
      });
      if (!f.reviewed || !/^\d{4}-\d{2}-\d{2}$/.test(f.reviewed)) fail(`${f.id}: reviewed YYYY-MM-DD required`);
      const urlOk = f.sources.every((n) => {
        const s = raw.sources[n] || raw.sources[String(n)];
        return s && /^https:\/\/www\.ibm\.com\//.test(s[1]);
      });
      if (f.sources.length && !urlOk && t.id !== "checklist") {
        // Allow non-ibm only if every URL is still https — but prefer ibm.com for cited facts.
        const allHttps = f.sources.every((n) => {
          const s = raw.sources[n] || raw.sources[String(n)];
          return s && /^https:\/\//.test(s[1]);
        });
        if (!allHttps) fail(`${f.id}: source URLs must be https`);
      }
    });
    facts += t.facts.length;
  });
  if (raw.topics.length !== 32) fail(`expected 32 topics, got ${raw.topics.length}`);
  if (facts !== 271) fail(`expected 271 facts, got ${facts}`);
  const official = raw.topics.filter((t) => t.official);
  if (official.length !== 23) fail(`expected 23 official topics, got ${official.length}`);

  // Fact-level provenance: every fact of a probed topic has at least one sentence that the weekly
  // check looks for, and each of those sentences sits on a page that the fact itself cites.
  const fp = JSON.parse(fs.readFileSync(path.join(root, "tools/fact_probes.json"), "utf8"));
  fp.topics.forEach((tid) => {
    const t = raw.topics.find((x) => x.id === tid);
    if (!t) return fail(`fact_probes.json lists unknown topic ${tid}`);
    if (!t.official) fail(`${tid}: has fact-level probes but is not marked official`);
    t.facts.forEach((f) => {
      const ps = fp.probes[f.id];
      if (!ps || !ps.length) return fail(`${f.id}: no probe sentence in tools/fact_probes.json`);
      const cited = new Set(f.sources.map((n) => raw.sources[n][1]));
      ps.forEach(([url, sentence]) => {
        if (!cited.has(url)) fail(`${f.id}: probe page is not one of the fact's sources: ${url}`);
        if (!sentence || sentence.length < 25) fail(`${f.id}: probe sentence too short`);
      });
    });
  });
  Object.keys(fp.probes).forEach((id) => {
    if (!factIds.has(id)) fail(`fact_probes.json has probes for unknown fact ${id}`);
  });
  raw.topics.filter((t) => t.official && !fp.topics.includes(t.id)).forEach((t) => {
    console.log(`note: official topic ${t.id} still has page-level checks only (no fact-level probes)`);
  });

  const zhQuiz = fs.readFileSync(path.join(root, "js/zh/explore.js"), "utf8");
  const quizTopics = new Set();
  (raw.quiz || []).forEach((q, i) => {
    if (!q.fact) fail(`quiz[${i}] "${q.q.slice(0, 50)}": add a "fact" id so the answer links to the catalog`);
    else if (!factIds.has(q.fact)) fail(`quiz[${i}]: unknown fact id ${q.fact}`);
    else quizTopics.add(q.fact.replace(/\.\d+$/, ""));
    if (!zhQuiz.includes(JSON.stringify(q.q) + ": {")) fail(`quiz[${i}]: no 中文 overlay in js/zh/explore.js for "${q.q.slice(0, 50)}"`);
  });
  ["diagnose", "repair", "post-upgrade", "engine-ops"].forEach((id) => {
    if (!quizTopics.has(id)) fail(`no quiz question references topic ${id}`);
  });

  const guides = fs.readFileSync(path.join(root, "js/zh/guides.js"), "utf8");
  if (/Z\.knowledge\s*=/.test(guides)) {
    fail("js/zh/guides.js still defines Z.knowledge — topic text must live only in js/knowledge.js");
  }
}

const en = loadResolved("en");
const zh = loadResolved("zh");
if (en && zh) {
  const ef = en.topics[0].facts[0];
  const zf = zh.topics[0].facts[0];
  if (!ef || typeof ef !== "object" || !ef.text) fail("en resolve should leave fact objects with .text");
  if (!zf || ef.text === zf.text) fail("en/zh fact text should differ after resolve");
  if (!ef.id || !ef.sources || !ef.reviewed) fail("resolved facts must keep id, sources, reviewed");
  if (!Array.isArray(en.family[0]) || en.family[0].length !== 2) fail("family should resolve to [name, role]");
}

if (failures.length) {
  console.error("check_bilingual_kb FAILED:");
  failures.forEach((f) => console.error(" -", f));
  process.exit(1);
}
console.log(
  `check_bilingual_kb OK: ${raw.topics.length} topics, ${raw.topics.reduce((n, t) => n + t.facts.length, 0)} catalogued facts, ${raw.family.length} family rows.`
);
