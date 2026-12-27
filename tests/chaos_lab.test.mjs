#!/usr/bin/env node
// Chaos Lab: inject, diagnose, fix, resubmit, verify for all four scenarios.
// Run: node tests/chaos_lab.test.mjs
import path from "path";
import { createRequire } from "module";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const CHAOS = require(path.join(root, "js/chaos/engine.js"));
const DATA = require(path.join(root, "js/chaos/data.js"));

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

test("four bilingual scenarios exist with facts, causes and fixes", () => {
  eq(DATA.scenarios.length, 4);
  DATA.scenarios.forEach((s) => {
    ok(s.title.en && s.title.zh, s.id + " title");
    ok(s.symptom.en && s.symptom.zh, s.id + " symptom");
    ok(s.facts.length >= 3, s.id + " facts");
    ok(s.causes.every((c) => c.label.en && c.label.zh), s.id + " causes");
    ok(s.fixes.every((f) => f.label.en && f.label.zh), s.id + " fixes");
  });
});

function play(id) {
  const s = CHAOS.newState();
  const sc = CHAOS.scenario(id);
  CHAOS.inject(s, id);
  ok(s.injected, id + " injected");
  ok(s.monitor.audit.length > 0, id + " audit");
  const wrong = CHAOS.diagnose(s, sc.causes.find((c) => c.id !== sc.cause).id);
  eq(wrong.correct, false, id + " wrong diagnosis");
  const right = CHAOS.diagnose(s, sc.cause);
  eq(right.correct, true, id + " right diagnosis");
  eq(CHAOS.applyFix(s, sc.fixes.find((f) => f.id !== sc.fix).id).ok, false, id + " wrong fix rejected");
  eq(CHAOS.applyFix(s, sc.fix).ok, true, id + " fix");
  eq(CHAOS.resubmit(s).ok, true, id + " resubmit");
  const v = CHAOS.verify(s);
  eq(v.pass, true, id + " verify");
  ok(v.facts.indexOf(sc.facts[0]) >= 0, id + " citations");
}

test("correlation mismatch: inject hang, repair mapping, resubmit completes", () => play("correlation"));
test("duplicate delivery: inject double post, enable idempotency, resubmit completes", () => play("duplicate"));
test("SLA expiry: inject expired approval, escalate/reassign, resubmit completes", () => play("sla"));
test("JMS retry exhaustion: inject dead letter, fix retry policy, resubmit completes", () => play("jms"));

test("resubmit without a fix fails verification", () => {
  const s = CHAOS.newState();
  CHAOS.inject(s, "correlation");
  eq(CHAOS.resubmit(s).ok, false);
  eq(CHAOS.verify(s).pass, false);
});

if (failures.length) {
  console.error("chaos_lab tests FAILED:\n  " + failures.join("\n  "));
  process.exit(1);
}
console.log(`chaos_lab tests passed (${passed})`);
