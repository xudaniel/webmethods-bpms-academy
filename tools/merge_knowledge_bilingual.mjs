#!/usr/bin/env node
/**
 * One-shot (re-runnable) merge: English js/knowledge.js + ZH.knowledge in
 * js/zh/guides.js → a single bilingual source of truth in js/knowledge.js.
 *
 * After this runs, delete Z.knowledge from guides.js (this script does that too
 * when --apply is passed). Re-run only if you still have a split ZH overlay.
 *
 * Usage: node tools/merge_knowledge_bilingual.mjs --apply
 */
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const apply = process.argv.includes("--apply");

function load() {
  const ZH = new Proxy(
    { page: {}, done: [] },
    {
      get(t, p) {
        if (p in t) return t[p];
        t[p] = {};
        return t[p];
      },
      set(t, p, v) {
        t[p] = v;
        return true;
      },
    }
  );
  const sandbox = {
    window: { LANG: "en", ZH, ACADEMY: null },
    console,
    Object,
    Array,
    JSON,
    structuredClone,
  };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(root, "js/knowledge.js"), "utf8"), sandbox);
  const en = structuredClone(sandbox.window.KNOWLEDGE);
  sandbox.window.LANG = "zh";
  sandbox.window.ZH = ZH;
  vm.runInContext(fs.readFileSync(path.join(root, "js/zh/guides.js"), "utf8"), sandbox);
  const zh = sandbox.window.ZH.knowledge;
  if (!zh || !zh.topics) {
    throw new Error("ZH.knowledge not found — already merged, or guides.js changed shape");
  }
  return { en, zh };
}

function bi(en, zh) {
  if (zh == null) throw new Error("missing Chinese string");
  return { en, zh };
}

function merge({ en, zh }) {
  if (en.family.length !== zh.family.length) {
    throw new Error(`family length mismatch: en ${en.family.length} zh ${zh.family.length}`);
  }
  const family = en.family.map(([name, role], i) => {
    const [zn, zr] = zh.family[i];
    return { name: bi(name, zn), role: bi(role, zr) };
  });

  const topics = en.topics.map((t) => {
    const z = zh.topics[t.id];
    if (!z) throw new Error(`missing ZH topic: ${t.id}`);
    if (!Array.isArray(z.facts) || z.facts.length !== t.facts.length) {
      throw new Error(
        `fact count mismatch for ${t.id}: en ${t.facts.length} zh ${(z.facts || []).length}`
      );
    }
    const out = {
      id: t.id,
      title: bi(t.title, z.title),
      summary: bi(t.summary, z.summary),
      facts: t.facts.map((f, i) => bi(f, z.facts[i])),
      practice: bi(t.practice, z.practice),
      sources: t.sources,
    };
    if (t.reviewed) out.reviewed = t.reviewed;
    if (t.image) out.image = t.image;
    if (t.official) out.official = true;
    return out;
  });

  return {
    family,
    topics,
    glossary: en.glossary,
    quiz: en.quiz,
    familySources: en.familySources,
    sources: en.sources,
  };
}

function esc(s) {
  return JSON.stringify(s);
}

function emit(data) {
  const lines = [];
  lines.push("// IBM webMethods BPMS knowledge base. Every topic lists facts with a public source.");
  lines.push("// Bilingual source of truth: family / title / summary / facts / practice hold { en, zh }.");
  lines.push("// Localized for window.LANG at the end of this file (the language toggle reloads the page).");
  lines.push("// Glossary and quiz Chinese still come from js/zh overlays; topic text no longer does.");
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
      lines.push(`        { en: ${esc(f.en)}, zh: ${esc(f.zh)} },`);
    }
    lines.push(`      ],`);
    lines.push(`      practice: { en: ${esc(t.practice.en)}, zh: ${esc(t.practice.zh)} },`);
    lines.push(`      sources: ${JSON.stringify(t.sources)}`);
    lines.push(`    },`);
  }
  lines.push("  ],");
  lines.push("");

  // Re-emit glossary / quiz / sources from the original file body so we do not
  // reformat those blocks. Pull them as JSON from the merged data.
  lines.push("  glossary: " + JSON.stringify(data.glossary, null, 2).replace(/\n/g, "\n  ") + ",");
  lines.push("");
  lines.push("  quiz: " + JSON.stringify(data.quiz, null, 2).replace(/\n/g, "\n  ") + ",");
  lines.push("");
  lines.push(`  familySources: ${JSON.stringify(data.familySources)},`);
  lines.push("  sources: " + JSON.stringify(data.sources, null, 2).replace(/\n/g, "\n  "));
  lines.push("};");
  lines.push("");
  lines.push(`// Resolve { en, zh } fields for the active language. Ids, sources, images and review dates stay shared.`);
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
  lines.push(`    t.facts = t.facts.map(pick);`);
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

function stripGuidesKnowledge(src) {
  const start = src.indexOf("  // ---------- 知识库 ----------");
  const end = src.indexOf("  // ---------- 使用指南 ----------");
  if (start < 0 || end < 0 || end <= start) {
    throw new Error("could not find ZH knowledge block markers in js/zh/guides.js");
  }
  return (
    src.slice(0, start) +
    "  // Knowledge base topics/family are bilingual in js/knowledge.js (no ZH.knowledge overlay).\n\n" +
    src.slice(end)
  );
}

const { en, zh } = load();
const data = merge({ en, zh });
const out = emit(data);
const outPath = path.join(root, "js/knowledge.js");
const guidesPath = path.join(root, "js/zh/guides.js");

console.log(
  `Merged ${data.topics.length} topics, ${data.topics.reduce((n, t) => n + t.facts.length, 0)} facts, ${data.family.length} family rows.`
);

if (!apply) {
  console.log("Dry run only. Pass --apply to write js/knowledge.js and strip ZH.knowledge from guides.js.");
  process.exit(0);
}

fs.writeFileSync(outPath, out);
const guides = fs.readFileSync(guidesPath, "utf8");
fs.writeFileSync(guidesPath, stripGuidesKnowledge(guides));
console.log("Wrote", path.relative(root, outPath));
console.log("Updated", path.relative(root, guidesPath));
