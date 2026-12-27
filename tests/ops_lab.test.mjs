#!/usr/bin/env node
import { opsV1, opsV2, defaultMapping, validateMigration, previewMigration, applyMigration, createLoadState, tickLoad, percentile, svgChart } from "../js/process-engine/ops.js";
import { createMetrics, observeStart, observeComplete, renderPrometheus } from "../js/process-engine/metrics.js";
import { auditToOtlp } from "../js/process-engine/otlp.js";
import { createEngine } from "../js/process-engine/engine.js";
import { createMemoryStore } from "../js/process-engine/store-memory.js";
import { createVirtualClock } from "../js/process-engine/clock.js";
import { createInMemoryEventBus } from "../js/process-engine/transport.js";
import { defaultBrowserServices } from "../js/process-engine/services.js";
import { createRequire } from "module";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const TE = require(path.join(root, "js/task-engine/engine.js"));
const DATA = require(path.join(root, "js/task-engine/data.js"));

let passed = 0;
const failures = [];
function test(name, fn) {
  return Promise.resolve().then(fn).then(() => { passed++; }).catch((e) => { failures.push(name + "\n      " + (e.stack || e.message)); });
}
const ok = (v, what) => { if (!v) throw new Error(what || "expected true"); };

await test("v1 and v2 coexist as separate definition ids", async () => {
  const engine = await createEngine({
    store: createMemoryStore(),
    clock: createVirtualClock(),
    transport: createInMemoryEventBus(),
    services: defaultBrowserServices(),
    taskEngine: TE,
    taskData: DATA
  });
  await engine.deploy(opsV1);
  const a = await engine.start(opsV1.id, { claimId: "C1", amount: 500 });
  await engine.deploy(opsV2);
  const b = await engine.start(opsV2.id, { claimId: "C2", amount: 500 });
  const ia = await engine.getInstance(a.id);
  const ib = await engine.getInstance(b.id);
  ok(ia.definitionId === "OpsClaim:v1", "v1 stays");
  ok(ib.definitionId === "OpsClaim:v2", "v2 starts");
});

await test("unsafe migration that drops an active wait is blocked", () => {
  const tokens = [{ id: "t1", nodeId: "review", status: "Waiting", wait: { type: "user" } }];
  const bad = validateMigration(opsV1, opsV2, defaultMapping.filter((r) => r.from !== "review"), tokens);
  ok(!bad.ok, "blocked");
  const good = validateMigration(opsV1, opsV2, defaultMapping, tokens);
  ok(good.ok, "safe mapping");
  const preview = previewMigration([{ id: "i1", definitionId: opsV1.id, tokens }], defaultMapping);
  ok(preview[0].tokens[0].to === "review", "preview");
  const moved = applyMigration({ id: "i1", definitionId: opsV1.id }, tokens, defaultMapping, opsV2.id);
  ok(moved.instance.definitionId === opsV2.id, "migrated");
});

await test("load generator records throughput, latency, DLQ and cleaner reclaim", () => {
  const state = createLoadState();
  tickLoad(state, { batch: 5, faultRate: 0.4, qos: "persisted", cleaner: { retain: 8, batch: 6 } });
  tickLoad(state, { batch: 5, faultRate: 0.4, qos: "persisted", cleaner: { retain: 8, batch: 6 } });
  ok(state.started === 10, "started");
  ok(state.series.length === 2, "series");
  ok(percentile(state.latencies, 95) >= percentile(state.latencies, 50), "p95");
  ok(svgChart(state.series, "throughput").indexOf("<svg") >= 0, "svg");
});

await test("prometheus text and OTLP JSON have the required fields", () => {
  const m = createMetrics();
  observeStart(m);
  observeComplete(m, 12);
  const text = renderPrometheus(m);
  ok(text.indexOf("bpms_instances_started_total") >= 0, "started");
  ok(text.indexOf("bpms_step_duration_ms_bucket") >= 0, "hist");
  const otlp = auditToOtlp("inst-1", [{ at: 1, op: "Start", nodeId: "start" }, { at: 2, op: "Enter", nodeId: "intake" }]);
  const span = otlp.resourceSpans[0].scopeSpans[0].spans[1];
  ok(span.traceId && span.spanId && span.parentSpanId, "otlp ids");
});

if (failures.length) {
  console.error("ops_lab FAILED:\n  " + failures.join("\n  "));
  process.exit(1);
}
console.log("ops_lab OK (" + passed + " tests)");
