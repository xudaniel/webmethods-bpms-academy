# Unified Process Engine server

A zero-dependency Node HTTP server for the isomorphic teaching Process Engine. It is not IBM software.

```bash
node examples/bpms-server/e2e.js
node examples/bpms-server/server.js
# health: http://127.0.0.1:8790/health
```

The same engine runs in the browser studio at [`engine.html`](../../engine.html). Switch the studio to **Connected Backend Server** to talk to this process.

State is stored with Node `node:sqlite` when the runtime provides it, otherwise an atomic JSON file under `examples/bpms-server/data/`.

## Endpoints

| Call | What it does |
| --- | --- |
| `GET /health` | Server is up |
| `GET/POST /api/definitions` | List or deploy JSON IR / BPMN 2.0 XML |
| `GET /api/definitions/:id` | Read one definition |
| `GET /api/definitions/:id/bpmn` | Export BPMN 2.0 XML |
| `GET/POST /api/instances` | List or start |
| `GET /api/instances/:id` | Tokens, pipeline, audit |
| `POST /api/instances/:id/suspend\|resume\|cancel\|resubmit` | Monitor operations |
| `POST /api/messages` | Correlate a message (`correlationKey`, `idempotencyKey`) |
| `GET /api/messages/dlq` | Inspect the dead-letter queue |
| `GET /api/events` | Server-Sent Events |
| `GET /metrics` | Prometheus text exposition |
| `GET /telemetry/otlp` | OpenTelemetry OTLP JSON traces |
| `/rest/pub/opentask` | Task Engine REST, same shape as `examples/task-engine-server` |

Optional Prometheus and Grafana files: [`observability/`](observability/README.md).
