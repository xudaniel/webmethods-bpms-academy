#!/usr/bin/env node
/**
 * Review-age report: warns about facts and topics whose `reviewed` date is
 * older than MAX_DAYS (default 90). A warning does not fail the build, because
 * the weekly IBM check (tools/verify_official.py) is what catches wording that
 * changed on IBM's side; this one nudges a human to re-read a fact.
 *
 * Usage:
 *   node tests/check_fact_age.mjs               # warn only
 *   node tests/check_fact_age.mjs --strict      # exit 1 if anything is stale
 *   node tests/check_fact_age.mjs --days 60     # change the limit
 *   node tests/check_fact_age.mjs --today 2027-03-01   # for testing
 */
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : dflt;
};
const strict = argv.includes("--strict");
const maxDays = Number(opt("--days", process.env.MAX_FACT_AGE_DAYS || 90));
const today = new Date(opt("--today", new Date().toISOString().slice(0, 10)) + "T00:00:00Z");
if (Number.isNaN(today.getTime()) || !Number.isFinite(maxDays)) {
  console.error("check_fact_age: bad --today or --days");
  process.exit(2);
}

const code = fs.readFileSync(path.join(root, "js/knowledge.js"), "utf8");
const cut = code.indexOf("// Resolve bilingual fields");
const sandbox = { window: { LANG: "en", ACADEMY: null }, console, Object, Array, JSON };
vm.createContext(sandbox);
vm.runInContext(cut > 0 ? code.slice(0, cut) : code, sandbox);
const K = sandbox.window.KNOWLEDGE;

const ageOf = (d) => Math.floor((today - new Date(d + "T00:00:00Z")) / 86400000);
const rows = [];
K.topics.forEach((t) => {
  rows.push({ id: t.id, kind: "topic", reviewed: t.reviewed, age: ageOf(t.reviewed) });
  t.facts.forEach((f) => rows.push({ id: f.id, kind: "fact", reviewed: f.reviewed, age: ageOf(f.reviewed) }));
});

const stale = rows.filter((r) => r.age > maxDays).sort((a, b) => b.age - a.age);
const future = rows.filter((r) => r.age < 0);
const facts = rows.filter((r) => r.kind === "fact");
const oldest = facts.reduce((m, r) => (r.age > m.age ? r : m), facts[0]);
const median = facts.map((r) => r.age).sort((a, b) => a - b)[Math.floor(facts.length / 2)];

console.log(
  `check_fact_age: ${facts.length} facts, oldest review ${oldest.age} days ago (${oldest.id}, ${oldest.reviewed}), median ${median} days, limit ${maxDays} days.`
);

future.forEach((r) => console.error(`check_fact_age FAILED: ${r.kind} ${r.id} has a review date in the future (${r.reviewed})`));
if (future.length) process.exit(1);

if (stale.length) {
  const onGitHub = !!process.env.GITHUB_ACTIONS;
  stale.slice(0, 50).forEach((r) => {
    const msg = `${r.kind} ${r.id} was last reviewed ${r.reviewed} (${r.age} days ago, limit ${maxDays}). Re-read it against the cited IBM page, then update "reviewed".`;
    console.log(onGitHub ? `::warning file=js/knowledge.js,title=Stale knowledge ${r.kind}::${msg}` : `WARNING: ${msg}`);
  });
  if (stale.length > 50) console.log(`... and ${stale.length - 50} more`);
  console.log(`check_fact_age: ${stale.length} item(s) older than ${maxDays} days${strict ? " (strict: failing)" : " (warning only)"}.`);
  if (strict) process.exit(1);
} else {
  console.log("check_fact_age OK: nothing past the review limit.");
}
