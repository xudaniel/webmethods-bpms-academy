# IBM webMethods BPMS Academy 4.2.0: Still Waters, Living Currents

**27 December 2026 · Daniel Yuanpeng Xu**

**English** · [中文](RELEASE-NOTES-v4.2.0.zh.md)

Still water keeps the shape of the riverbed; the current is what moves the boat. v4.2.0 keeps the teaching kernel still and lets you watch the tokens, the agent and the operations desk move. Open the [Process Engine studio](https://xudaniel.github.io/webmethods-bpms-academy/engine.html) on a phone or a laptop. Nothing to install, no account, and it works offline. Every lab is a teaching simulation, not IBM software.

Compare: [v4.1.0...v4.2.0](https://github.com/xudaniel/webmethods-bpms-academy/compare/v4.1.0...v4.2.0).

## What you can do

| Page | You can |
| --- | --- |
| **[Process Engine studio](https://xudaniel.github.io/webmethods-bpms-academy/engine.html)** | Draw a BPMN model, validate it, deploy and run it, share the link, then replay the instance event by event and read the pipeline diff |
| **[Agent guardrails lab](https://xudaniel.github.io/webmethods-bpms-academy/agent-bpm.html)** | Run an offline teaching agent for claims, AML/KYC or credit; pass the JSON through a DMN gate; escalate to a human task; inspect the audit and resubmit |
| **[Day-2 operations lab](https://xudaniel.github.io/webmethods-bpms-academy/ops-lab.html)** | Keep v1 instances running, deploy v2, dry-run a migration, generate load, watch SVG charts, download OTLP JSON |

### Visual BPMN 2.0 modeler and time-travel replay

`engine.html` gains a Modeler tab: palette, drag, connect, inspector, structural validation, BPMN XML import/export, Deploy & Run, and Copy Share Link (`#model=`). Monitor gains Play / Pause / Step Back / Step Forward and a slider. `replayAt(events, stepIndex)` rebuilds state from the kernel audit log and shows Pipeline Diff.

### Agent × BPMS compliance and guardrails

`agent-bpm.html` and `js/process-engine/agent-step.js` run in the browser and in Node. The default agent is a deterministic offline simulator. An optional OpenAI-compatible endpoint stays in memory only. Schema, budget, timeout, retry and circuit breaker wrap every call. Three regulated templates send exceptions to the Mini Task Engine.

### Day-2 operations, Prometheus and OTLP

`ops-lab.html` shows coexistence and controlled migration, a load generator, Storage Cleaner reclaim and pure-SVG charts. `examples/bpms-server` adds `GET /metrics` and `GET /telemetry/otlp`. Starter Prometheus and Grafana files live in `examples/bpms-server/observability/`.

## Try it

```bash
git clone https://github.com/Xudaniel/webmethods-bpms-academy.git
cd webmethods-bpms-academy
python3 -m http.server 8000   # then open http://localhost:8000/engine.html
node examples/bpms-server/server.js   # GET /metrics and GET /telemetry/otlp
```

*Personal project by Daniel Yuanpeng Xu. Not affiliated with, sponsored or endorsed by IBM, Software AG or any IBM competitor. Public, official IBM sources only; no customer data. Teaching simulation, not IBM software.*
