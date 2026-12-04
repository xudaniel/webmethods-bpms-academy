#!/usr/bin/env node
/**
 * Upgrade knowledge facts from { en, zh } to catalog rows:
 *   { id, en, zh, sources: number[], reviewed: "YYYY-MM-DD" }
 *
 * Sources and reviewed default from the topic. Checklist (synthesis) keeps
 * empty sources. Re-runnable: skips facts that already have an id.
 *
 * Usage: node tools/upgrade_fact_catalog.mjs --apply
 */
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const apply = process.argv.includes("--apply");
const kbPath = path.join(root, "js/knowledge.js");

function loadRaw() {
  const code = fs.readFileSync(kbPath, "utf8");
  const cut = code.indexOf("// Resolve bilingual fields for the active language");
  if (cut < 0) throw new Error("resolve marker missing");
  const sandbox = { window: { LANG: "en", ACADEMY: null }, console, Object, Array, JSON };
  vm.createContext(sandbox);
  vm.runInContext(code.slice(0, cut), sandbox);
  return { data: sandbox.window.KNOWLEDGE, cut, code };
}

function esc(s) {
  return JSON.stringify(s);
}

function emit(data) {
  const lines = [];
  lines.push("// IBM webMethods BPMS knowledge base. Every topic lists facts with a public source.");
  lines.push("// Bilingual fact catalog: each fact is { id, en, zh, sources[], reviewed }.");
  lines.push("// Topic title/summary/practice stay { en, zh }. Localized for window.LANG at the end of this file.");
  lines.push("// Glossary and quiz Chinese still come from js/zh overlays.");
  lines.push("window.KNOWLEDGE = {");
  lines.push("  family: [");
  for (const row of data.family) {
    lines.push(
      `    { name: { en: ${esc(row.name.en)}, zh: ${esc(row.name.zh)} }, role: { en: ${esc(row.role.en)}, zh: ${esc(row.role.zh)} } },`
    );
  }
  lines.push("  ],");
  lines.push("");
  lines.push("  topics: [");
  for (const t of data.topics) {
    const head = [`id: ${esc(t.id)}`];
    if (t.reviewed) head.push(`reviewed: ${esc(t.reviewed)}`);
    if (t.official) head.push(`official: true`);
    head.push(`title: { en: ${esc(t.title.en)}, zh: ${esc(t.title.zh)} }`);
    lines.push(`    {`);
    lines.push(`      ${head.join(", ")},`);
    if (t.image) lines.push(`      image: ${esc(t.image)},`);
    lines.push(`      summary: { en: ${esc(t.summary.en)}, zh: ${esc(t.summary.zh)} },`);
    lines.push(`      facts: [`);
    for (const f of t.facts) {
      lines.push(
        `        { id: ${esc(f.id)}, en: ${esc(f.en)}, zh: ${esc(f.zh)}, sources: ${JSON.stringify(f.sources)}, reviewed: ${esc(f.reviewed)} },`
      );
    }
    lines.push(`      ],`);
    lines.push(`      practice: { en: ${esc(t.practice.en)}, zh: ${esc(t.practice.zh)} },`);
    lines.push(`      sources: ${JSON.stringify(t.sources)}`);
    lines.push(`    },`);
  }
  lines.push("  ],");
  lines.push("");
  lines.push("  glossary: " + JSON.stringify(data.glossary, null, 2).replace(/\n/g, "\n  ") + ",");
  lines.push("");
  lines.push("  quiz: " + JSON.stringify(data.quiz, null, 2).replace(/\n/g, "\n  ") + ",");
  lines.push("");
  lines.push(`  familySources: ${JSON.stringify(data.familySources)},`);
  lines.push("  sources: " + JSON.stringify(data.sources, null, 2).replace(/\n/g, "\n  "));
  lines.push("};");
  lines.push("");
  lines.push(`// Resolve bilingual fields for the active language. Fact rows keep id, sources and reviewed.`);
  lines.push(`(function () {`);
  lines.push(`  const lang = window.LANG === "zh" ? "zh" : "en";`);
  lines.push(`  const pick = (v) => (v && typeof v === "object" && ("en" in v || "zh" in v))`);
  lines.push(`    ? (lang === "zh" && v.zh != null ? v.zh : v.en)`);
  lines.push(`    : v;`);
  lines.push(`  const K = window.KNOWLEDGE;`);
  lines.push(`  K.family = K.family.map((row) => Array.isArray(row) ? row : [pick(row.name), pick(row.role)]);`);
  lines.push(`  K.topics.forEach((t) => {`);
  lines.push(`    if (typeof t.title === "string") return;`);
  lines.push(`    t.title = pick(t.title);`);
  lines.push(`    t.summary = pick(t.summary);`);
  lines.push(`    t.practice = pick(t.practice);`);
  lines.push(`    t.facts = t.facts.map((f) => {`);
  lines.push(`      if (typeof f === "string") return { id: t.id + ".?", text: f, sources: t.sources || [], reviewed: t.reviewed || "" };`);
  lines.push(`      return {`);
  lines.push(`        id: f.id,`);
  lines.push(`        text: pick(f),`);
  lines.push(`        sources: Array.isArray(f.sources) ? f.sources : (t.sources || []),`);
  lines.push(`        reviewed: f.reviewed || t.reviewed || ""`);
  lines.push(`      };`);
  lines.push(`    });`);
  lines.push(`  });`);
  lines.push(`})();`);
  lines.push("");
  lines.push(`// Merge new glossary terms and quiz questions into the main course so every view uses them.`);
  lines.push(`(function () {`);
  lines.push(`  const A = window.ACADEMY, K = window.KNOWLEDGE;`);
  lines.push(`  if (!A || !K) return;`);
  lines.push(`  const terms = new Set(A.glossary.map((g) => g[0].toLowerCase()));`);
  lines.push(`  K.glossary.forEach((g) => { if (!terms.has(g[0].toLowerCase())) { A.glossary.push(g); terms.add(g[0].toLowerCase()); } });`);
  lines.push(`  A.glossary.sort((a, b) => a[0].localeCompare(b[0]));`);
  lines.push(`  A.quiz.push(...K.quiz);`);
  lines.push(`  const have = new Set(A.sources.map((s) => s[1]));`);
  lines.push(`  Object.values(K.sources).forEach((s) => { if (!have.has(s[1])) { A.sources.push(s); have.add(s[1]); } });`);
  lines.push(`})();`);
  lines.push("");
  return lines.join("\n");
}

const { data } = loadRaw();
let n = 0;
for (const t of data.topics) {
  const reviewed = t.reviewed || "2026-11-29";
  if (!t.reviewed) t.reviewed = reviewed;
  const topicSources = Array.isArray(t.sources) ? t.sources : [];
  t.facts = t.facts.map((f, i) => {
    const id = f.id || `${t.id}.${String(i + 1).padStart(2, "0")}`;
    if (!f.id) n++;
    return {
      id,
      en: f.en,
      zh: f.zh,
      sources: Array.isArray(f.sources) ? f.sources : topicSources.slice(),
      reviewed: f.reviewed || reviewed,
    };
  });
}

console.log(`Catalogued ${data.topics.reduce((a, t) => a + t.facts.length, 0)} facts (${n} newly assigned ids).`);
if (!apply) {
  console.log("Dry run. Pass --apply to rewrite js/knowledge.js.");
  process.exit(0);
}
fs.writeFileSync(kbPath, emit(data));
console.log("Wrote", path.relative(root, kbPath));
