// End-to-end checks for the unified Process Engine server: REST, SSE, persistence, opentask.
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function request(port, method, pathname, body, headers) {
  return new Promise((resolve, reject) => {
    const payload = body == null ? null : (typeof body === "string" ? body : JSON.stringify(body));
    const req = http.request({
      hostname: "127.0.0.1",
      port,
      path: pathname,
      method,
      headers: Object.assign(
        { Accept: "application/json" },
        payload ? { "Content-Type": typeof body === "string" ? "application/xml" : "application/json", "Content-Length": Buffer.byteLength(payload) } : {},
        headers || {}
      )
    }, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => {
        const text = Buffer.concat(chunks).toString("utf8");
        let json = null;
        try { json = JSON.parse(text); } catch (e) { json = { raw: text }; }
        resolve({ status: res.statusCode, json, text });
      });
    });
    req.on("error", reject);
    req.setTimeout(8000, () => { req.destroy(new Error("timeout " + method + " " + pathname)); });
    if (payload) req.write(payload);
    req.end();
  });
}

function startServer(dataDir) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [path.join(__dirname, "server.js")], {
      env: Object.assign({}, process.env, { PORT: "0", PE_DATA: dataDir, PE_VIRTUAL: "1", PE_STORE: "json" }),
      stdio: ["ignore", "pipe", "pipe"]
    });
    let buf = "";
    const timer = setTimeout(() => reject(new Error("server did not start: " + buf)), 8000);
    child.stdout.on("data", (chunk) => {
      buf += chunk.toString("utf8");
      const m = buf.match(/127\.0\.0\.1:(\d+)/);
      if (m) {
        clearTimeout(timer);
        resolve({ child, port: Number(m[1]) });
      }
    });
    child.stderr.on("data", (chunk) => { buf += chunk.toString("utf8"); });
    child.on("exit", (code) => {
      clearTimeout(timer);
      reject(new Error("server exited " + code + " " + buf));
    });
  });
}

function readSse(port) {
  return new Promise((resolve, reject) => {
    const req = http.get({ hostname: "127.0.0.1", port, path: "/api/events" }, (res) => {
      res.on("data", (chunk) => {
        const text = chunk.toString("utf8");
        if (text.indexOf("hello") >= 0) {
          req.destroy();
          resolve(text);
        }
      });
    });
    req.on("error", reject);
    setTimeout(() => { req.destroy(); reject(new Error("sse timeout")); }, 4000);
  });
}

async function main() {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "bpms-e2e-"));
  let srv = await startServer(dataDir);
  try {
    const health = await request(srv.port, "GET", "/health");
    assert(health.status === 200 && health.json.ok, "health");

    const listed = await request(srv.port, "GET", "/api/definitions");
    assert(listed.json.definitions.some((d) => d.id === "OrderToCash"), "templates deployed");

    const xml = fs.readFileSync(path.join(__dirname, "samples/order-to-cash.bpmn"), "utf8");
    const deployed = await request(srv.port, "POST", "/api/definitions", xml);
    assert(deployed.json.ok && deployed.json.definition.id === "OrderToCash", "deploy BPMN");

    const started = await request(srv.port, "POST", "/api/instances", {
      definitionId: "OrderToCash",
      pipeline: { orderId: "PO-E2E", amount: 900, tier: "STD" }
    });
    assert(started.json.ok && started.json.instance.status === "Started", "start waits");
    const instId = started.json.instance.id;
    const task = (started.json.snapshot.tokens || []).find((t) => t.wait && t.wait.taskId);
    const taskId = task.wait.taskId;

    const sse = await readSse(srv.port);
    assert(sse.indexOf("hello") >= 0, "sse hello");

    const accepted = await request(srv.port, "POST", "/rest/pub/opentask/accept", { taskID: taskId, userId: "sam" });
    assert(accepted.json.status === "Accepted", "opentask accept");
    const completed = await request(srv.port, "POST", "/rest/pub/opentask/complete", {
      taskID: taskId, userId: "sam", TaskData: { decision: "Approve" }
    });
    assert(completed.json.ok, "opentask complete resumes process");

    const afterTask = await request(srv.port, "GET", "/api/instances/" + instId);
    const waiting = (afterTask.json.snapshot.tokens || []).some((t) => t.wait && t.wait.type === "message");
    assert(waiting, "waits for shipment message");

    const corr = await request(srv.port, "POST", "/api/messages", {
      message: "Shipment", correlationKey: "PO-E2E", payload: { shipped: true }, idempotencyKey: "e2e-1"
    });
    assert(corr.json.delivered, "correlate shipment");
    const done = await request(srv.port, "GET", "/api/instances/" + instId);
    assert(done.json.snapshot.instance.status === "Completed", "instance completed");

    const dup = await request(srv.port, "POST", "/api/messages", {
      message: "Shipment", correlationKey: "PO-E2E", payload: {}, idempotencyKey: "e2e-1"
    });
    assert(dup.json.duplicate, "idempotent replay");

    const metrics = await request(srv.port, "GET", "/metrics");
    assert(metrics.status === 200, "metrics status");
    assert(metrics.text.indexOf("bpms_instances_started_total") >= 0, "prometheus started counter");
    assert(metrics.text.indexOf("bpms_instances_completed_total") >= 0, "prometheus completed counter");
    assert(metrics.text.indexOf("bpms_step_duration_ms_bucket") >= 0, "prometheus histogram");
    assert(metrics.text.indexOf("bpms_dlq_depth") >= 0, "prometheus dlq");
    assert(metrics.text.indexOf("bpms_active_instances") >= 0, "prometheus active");

    const otlp = await request(srv.port, "GET", "/telemetry/otlp?instanceId=" + instId);
    assert(otlp.status === 200 && otlp.json.resourceSpans, "otlp resourceSpans");
    const spans = otlp.json.resourceSpans[0].scopeSpans[0].spans;
    assert(spans.length > 0 && spans[0].traceId && spans[0].spanId, "otlp spans");

    srv.child.kill("SIGTERM");
    await new Promise((r) => setTimeout(r, 200));
    srv = await startServer(dataDir);
    const reloaded = await request(srv.port, "GET", "/api/instances/" + instId);
    assert(reloaded.json.snapshot.instance.status === "Completed", "persisted across restart");
    console.log("bpms-server e2e passed");
  } finally {
    srv.child.kill("SIGTERM");
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
