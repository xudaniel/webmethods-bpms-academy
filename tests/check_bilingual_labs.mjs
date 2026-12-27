#!/usr/bin/env node
// Bilingual gate for Task Engine, Chaos Lab and Migration Assessor data and page strings.
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const failures = [];
const fail = (m) => failures.push(m);
const isBi = (v) => v && typeof v === "object" && typeof v.en === "string" && typeof v.zh === "string" && v.en.trim() && v.zh.trim();

function loadZh(file) {
  const sandbox = { window: { ZH: {} }, console };
  sandbox.ZH = sandbox.window.ZH;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), sandbox);
  return sandbox.window.ZH;
}

function htmlKeys(file) {
  const html = fs.readFileSync(path.join(root, file), "utf8");
  return [...html.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]);
}

const TASK = require(path.join(root, "js/task-engine/data.js"));
TASK.users.forEach((u) => { if (!isBi(u.title)) fail("task user title " + u.id); });
Object.entries(TASK.roles).forEach(([k, v]) => { if (!isBi(v)) fail("task role " + k); });
if (!isBi(TASK.processModel.label)) fail("process model label");
TASK.processModel.steps.forEach((s) => { if (!isBi(s.label)) fail("step " + s.id); });

const CHAOS = require(path.join(root, "js/chaos/data.js"));
CHAOS.scenarios.forEach((s) => {
  if (!isBi(s.title) || !isBi(s.symptom)) fail("chaos " + s.id + " title/symptom");
  s.causes.forEach((c) => { if (!isBi(c.label)) fail("chaos cause " + c.id); });
  s.fixes.forEach((f) => { if (!isBi(f.label)) fail("chaos fix " + f.id); });
});

const AS = require(path.join(root, "js/assessor/data.js"));
AS.fields.forEach((f) => {
  if (!isBi(f.label)) fail("assessor field " + f.id);
  f.options.forEach((o) => { if (!isBi(o.label)) fail("assessor option " + f.id + "." + o.id); });
});

[["tasks.html", "js/zh/tasks.js"], ["chaos.html", "js/zh/chaos.js"], ["assessor.html", "js/zh/assessor.js"], ["engine.html", "js/zh/engine.js"], ["agent-bpm.html", "js/zh/agent-bpm.js"], ["ops-lab.html", "js/zh/ops-lab.js"]].forEach(([html, zh]) => {
  const Z = loadZh(zh);
  const page = Z.page || {};
  htmlKeys(html).forEach((k) => { if (!page[k]) fail(`${html} missing ZH.page["${k}"]`); });
  if (!Z.title || !Z.description) fail(zh + " missing title or description");
});

const catalog = (() => {
  const code = fs.readFileSync(path.join(root, "js/knowledge.js"), "utf8");
  const cut = code.indexOf("// Resolve bilingual fields for the active language");
  const sandbox = { window: { LANG: "en", ACADEMY: null }, console, Object, Array, JSON };
  vm.createContext(sandbox);
  vm.runInContext(code.slice(0, cut), sandbox);
  const facts = new Set();
  (sandbox.window.KNOWLEDGE.topics || []).forEach((t) => (t.facts || []).forEach((f) => facts.add(f.id)));
  return facts;
})();

CHAOS.scenarios.forEach((s) => s.facts.forEach((id) => { if (!catalog.has(id)) fail("chaos cites unknown fact " + id); }));
const assessor = require(path.join(root, "js/assessor/engine.js"));
const sample = assessor.assess({ version: "10.15", mws: "caf", tasks: "high", deploy: "k8s", services: "java", monitor: "full" });
sample.risks.forEach((r) => (r.facts || []).forEach((id) => { if (!catalog.has(id)) fail("assessor cites unknown fact " + id); }));

if (failures.length) {
  console.error("check_bilingual_labs FAILED:\n  " + failures.join("\n  "));
  process.exit(1);
}
console.log("check_bilingual_labs OK");
