#!/usr/bin/env node
// Migration Assessor: scoring and Markdown export.
// Run: node tests/assessor.test.mjs
import path from "path";
import { createRequire } from "module";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const A = require(path.join(root, "js/assessor/engine.js"));
const DATA = require(path.join(root, "js/assessor/data.js"));

let passed = 0;
const failures = [];
function test(name, fn) {
  try { fn(); passed++; } catch (e) { failures.push(`${name}\n      ${e.message}`); }
}
function eq(actual, expected, what) {
  const a = JSON.stringify(actual), b = JSON.stringify(expected);
  if (a !== b) throw new Error(`${what || "value"}: expected ${b}, got ${a}`);
}
const ok = (v, what) => { if (!v) throw new Error(what || "expected a true value"); };

test("every field and option is bilingual", () => {
  DATA.fields.forEach((f) => {
    ok(f.label.en && f.label.zh, f.id);
    f.options.forEach((o) => ok(o.label.en && o.label.zh, f.id + "." + o.id));
  });
});

test("9.12 profile requires the 10.15 hop and scores higher than a 12.1 estate", () => {
  const old = A.assess({ version: "9.12", mws: "caf", tasks: "high", deploy: "k8s", services: "java", monitor: "full" });
  const now = A.assess({ version: "12.1", mws: "none", tasks: "none", deploy: "vm", services: "flow", monitor: "basic" });
  ok(old.risks.some((r) => r.id === "path-1015"), "9.12 path");
  ok(old.riskScore > now.riskScore, "older CAF estate scores higher risk");
  ok(old.phases.length === 4, "four phases");
});

test("no MWS plus human tasks raises the post-MWS risk", () => {
  const r = A.assess({ version: "10.15", mws: "none", tasks: "high", deploy: "k8s", services: "mixed", monitor: "full" });
  const post = r.risks.find((x) => x.id === "post-mws");
  ok(post, "post-mws item");
  eq(post.risk, 5);
  ok(post.facts.indexOf("bpm-1015-to-121.04") >= 0);
});

test("CAF dependency adds the transform risk", () => {
  const r = A.assess({ version: "10.15", mws: "caf", tasks: "low", deploy: "vm", services: "flow", monitor: "basic" });
  ok(r.risks.some((x) => x.id === "caf"));
});

test("Markdown export is bilingual and lists facts, phases and component links", () => {
  const r = A.assess({ version: "10.15", mws: "inbox", tasks: "low", deploy: "vm", services: "mixed", monitor: "full" });
  const en = A.markdown(r, "en");
  const zh = A.markdown(r, "zh");
  ok(en.startsWith("# Upgrade and Post-MWS migration assessment"), "EN title");
  ok(zh.startsWith("# 升级与去 MWS 迁移评估报告"), "ZH title");
  ok(en.indexOf("`java-task-engine.08`") >= 0 || en.indexOf("java-task-engine.08") >= 0, "cites REST fact");
  ok(en.indexOf("examples/java-bpms/README.md") >= 0, "links Java examples");
  ok(zh.indexOf("分阶段路线") >= 0, "ZH roadmap");
  ok(en.indexOf("Author's view") >= 0, "labels author's view");
});

if (failures.length) {
  console.error("assessor tests FAILED:\n  " + failures.join("\n  "));
  process.exit(1);
}
console.log(`assessor tests passed (${passed})`);
