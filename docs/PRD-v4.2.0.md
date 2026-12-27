# PRD: v4.2.0, Still Waters, Living Currents

**Author:** Daniel Yuanpeng Xu · **Date:** 27 December 2026 · **Status:** shipped in v4.2.0

**English** · [中文](PRD-v4.2.0.zh.md) · Main product document: [PRD.md](PRD.md)

## 1. Summary

v4.1.0 let a reader run a teaching Process Engine, work a task inbox, inject a fault and take a migration assessment. The model still arrived as JSON or a BPMN file, an AI step had no teaching guardrail, and Day-2 operations lived only in prose.

v4.2.0, **Still Waters, Living Currents** (`静水深流`), adds three teaching surfaces on the same isomorphic kernel: a visual BPMN 2.0 modeler with time-travel replay, an Agent × BPMS compliance lab, and a Day-2 operations lab with Prometheus and OpenTelemetry export. Every page is a teaching simulation, not IBM software.

## 2. Problem

- A reader can import BPMN, but cannot draw a start event, a gateway and a user task with their own hands on a phone.
- After an instance runs, Monitor shows the end state. Nobody can walk the event log backward and see which pipeline key changed.
- Banks and insurers ask how an agent can sit inside a deterministic process without becoming the system of record.
- Operators ask what happens to in-flight instances when v2 ships, and how Storage Cleaner, QoS and metrics look on a quiet operations desk.

## 3. Who it is for

| Person | What they do in v4.2.0 |
| --- | --- |
| Process developer | Draw a model, validate it, deploy and run it, share the link |
| Operations | Replay an instance, migrate only when the mapping is safe, watch load charts |
| Compliance / BA | Run claims, AML/KYC and credit templates; escalate low confidence to a human |
| Trainer | Open the three labs on phones, offline, in English or Chinese |
| Platform engineer | Scrape `/metrics` and download OTLP JSON from `examples/bpms-server` |

## 4. Goals and non-goals

**Goals**

1. A reader can model, run, replay, guard an agent step, and practise Day-2 operations in the browser, offline, in English or Chinese.
2. The kernel stays isomorphic: the same modules run in the page and in Node.
3. Guardrails are deterministic: schema, budget, timeout, retry, circuit breaker, DMN gate, human task, immutable audit.
4. Version coexistence and migration stay honest: v1 instances finish on v1 unless an explicit mapping is safe.
5. Observability uses standard Prometheus text and OTLP JSON, with zero runtime npm dependencies on the teaching server.

**Non-goals**

- This is not IBM software and does not run IBM Process Engine, Task Engine or Monitor.
- The agent default is an offline teaching simulator, not a production LLM.
- The modeler is not a pixel copy of Designer.
- Metrics and traces describe the teaching server, not a customer estate.

## 5. Functional requirements

### Pillar 1 — Visual modeler and time-travel replay (`engine.html`)

- Palette: Start Event, Service Task, User Task, Rule Task (DMN), Exclusive Gateway, Parallel Gateway, Timer Event, Boundary Error Event, End Event.
- Drag nodes, click-to-connect sequence flows with condition or Default, inspect name, type, handler, SLA/timer, retry and error-boundary target.
- Live validation: missing start/end, orphan nodes, exclusive gateway missing Default, duplicate IDs. Diagnostics are clickable.
- Bidirectional BPMN 2.0 XML (`importBpmnXml` / `exportBpmnXml`) and one-click Deploy & Run into the live kernel.
- Time-travel: `replayAt(events, stepIndex)` rebuilds state from the ordered audit log. Play, Pause, Step Back, Step Forward, slider. Highlight active, completed and failed tokens. Pipeline Diff between `stepIndex - 1` and `stepIndex`.
- Share: compact base64url `#model=` hash with a size guard, Copy Share Link, auto-load on open.

### Pillar 2 — Agent × BPMS guardrails (`agent-bpm.html`)

- Isomorphic `js/process-engine/agent-step.js` in browser and Node.
- Default: deterministic offline simulator with structured JSON, confidence, tool traces, simulated latency and token counts, and injectable low confidence, policy breach, hallucinated tool call and timeout.
- Optional BYO OpenAI-compatible `/v1/chat/completions` URL, model and key, held in memory only, never written to localStorage.
- Guardrails: JSON schema validator, token/cost budget, timeout, retry, circuit breaker, immutable audit record.
- DMN gate on confidence, amount and compliance flags → auto-approve, auto-reject or escalate to a Mini Task Engine user task (claim / approve / reject / override).
- Monitor: inspect the audit trace, edit the guardrail or payload, Resubmit.
- Templates: Insurance Claims Triage; AML / KYC Alert Investigation; Commercial Credit Underwriting.

### Pillar 3 — Day-2 operations (`ops-lab.html`, `examples/bpms-server`)

- Deploy v1, spawn N in-flight instances paused on user tasks, waits or timers.
- Deploy v2 (added step, changed gateway threshold, updated SLA). Coexistence: existing v1 instances finish on v1; new instances start on v2.
- Controlled migration: step-mapping table, compatibility validator that blocks unsafe migrations such as removing an active wait state, dry-run preview, safe batch migration with audit log.
- Load generator: concurrency, fault rate, QoS Volatile vs Persisted / Audit Logged, Storage Cleaner retention and batch. Pure-SVG charts for throughput, P50/P95 latency, queue depth, DLQ and audit-row growth vs reclaim.
- `GET /metrics` Prometheus text: `bpms_instances_started_total`, `bpms_instances_completed_total`, `bpms_instances_failed_total`, `bpms_step_duration_ms_bucket`, `bpms_dlq_depth`, `bpms_active_instances`.
- `GET /telemetry/otlp` OTLP JSON (`resourceSpans` → `scopeSpans` → `spans` with `traceId`, `spanId`, `parentSpanId`).
- `examples/bpms-server/observability/`: `docker-compose.yml`, `prometheus.yml`, `grafana-dashboard.json`, README.

## 6. Non-functional requirements

- Zero external runtime dependencies on browser pages.
- Phone-first layout; English and 中文 (`I18N`); offline `sw.js`.
- Author credit Daniel Yuanpeng Xu; “Teaching simulation, not IBM software” on every lab.
- McCabe cyclomatic complexity ≤ 15 per function.
- Verified IBM facts are cited by existing `js/knowledge.js` IDs only (`engine.01`, `engine.07`, `engine-ops.01`, `engine-ops.03`, `diagnose.03`, `diagnose.04`, `diagnose.05`, `diagnose.06`, `repair.06`). No new IBM claims.

## 7. Architecture

```
engine.html ── studio-ui.js ── modeler.js / replay.js / share.js
                 │
                 └── kernel audit log (pipeline snapshot on each event)
agent-bpm.html ── agent-step.js ── dmn.js ── Mini Task Engine
ops-lab.html ── ops.js ── browser kernel
examples/bpms-server ── metrics.js / otlp.js ── GET /metrics, GET /telemetry/otlp
```

The kernel remains the source of truth for tokens. Replay is a pure fold over the audit log. The agent adapter is a service-shaped function, not a second engine. Versioned definitions use distinct IDs (`OpsClaim:v1`, `OpsClaim:v2`) so coexistence does not overwrite a running model.

## 8. Security and disclaimer boundaries

- Teaching simulation, not IBM software. Not affiliated with IBM.
- BYO API keys stay in page memory. They are not written to localStorage, cookies or the teaching server.
- The offline simulator uses synthetic data only.
- Share links carry the model JSON in the URL hash; the size guard refuses oversized models.
- Prometheus and OTLP endpoints expose teaching-server counters, not customer data.

## 9. Verification and acceptance

| # | Criterion | Check |
| --- | --- | --- |
| 1 | Modeler validation, BPMN round-trip, share hash, replay and pipeline diff | `tests/modeler_replay.test.mjs` |
| 2 | Agent schema, edge cases, budget, circuit breaker, DMN gates | `tests/agent_step.test.mjs` |
| 3 | Version coexistence, unsafe migration block, load tick, Prometheus and OTLP shapes | `tests/ops_lab.test.mjs` |
| 4 | `/metrics` and `/telemetry/otlp` on the teaching server | `examples/bpms-server/e2e.js` |
| 5 | engine modeler + time-travel, agent-bpm, ops-lab in English and Chinese, desktop and phone | `tests/v42_play.py` |
| 6 | Bilingual page strings | `tests/check_bilingual_labs.mjs` |
| 7 | Fact catalog and source list stay green | `tests/check_bilingual_kb.mjs`, `tests/check_sources.mjs`, `tests/check_fact_age.mjs`, `tools/verify_fact_claims.py` |

## 10. What stays with the author

Publishing the GitHub Release for v4.2.0, and any later user test of the three new labs.
