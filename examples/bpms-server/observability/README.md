# Observability for the teaching Process Engine server

This folder is a starter kit for scraping the academy server. It is not IBM software.

1. Start the server: `node examples/bpms-server/server.js`
2. Confirm `GET http://127.0.0.1:8790/metrics` returns Prometheus text, including `bpms_instances_started_total`.
3. Confirm `GET http://127.0.0.1:8790/telemetry/otlp` returns OTLP JSON with `resourceSpans`.
4. Optional: `docker compose -f examples/bpms-server/observability/docker-compose.yml up`

Prometheus listens on port 9090. Grafana listens on port 3000 and loads `grafana-dashboard.json`.

The Node server stays zero-dependency. Docker is only for this optional stack.
