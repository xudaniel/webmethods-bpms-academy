// Unified isomorphic Process Engine backend. Zero npm dependencies.
// Default port 8790. Teaching server, not IBM software.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createNodeEngine } from "../../js/process-engine/node-runtime.js";
import { createMetrics, observeStart, observeComplete, observeFail, setDlq, setActive, renderPrometheus } from "../../js/process-engine/metrics.js";
import { auditToOtlp, recentOtlp } from "../../js/process-engine/otlp.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, Accept");
}

function send(res, status, body, type) {
  cors(res);
  const payload = typeof body === "string" ? body : JSON.stringify(body, null, 2);
  res.writeHead(status, {
    "Content-Type": type || "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(payload);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      if (!chunks.length) return resolve({});
      const text = Buffer.concat(chunks).toString("utf8");
      const type = req.headers["content-type"] || "";
      if (type.indexOf("xml") >= 0 || text.trim().startsWith("<")) return resolve({ xml: text });
      try { resolve(JSON.parse(text)); }
      catch (e) { reject(e); }
    });
    req.on("error", reject);
  });
}

export async function createApp(options) {
  const opt = options || {};
  const dataDir = opt.dataDir || process.env.PE_DATA || path.join(__dirname, "data");
  const engine = opt.engine || await createNodeEngine({
    virtual: opt.virtual === true || process.env.PE_VIRTUAL === "1",
    storeOptions: { dir: dataDir, prefer: process.env.PE_STORE || "auto" },
    memory: !!opt.memory
  });
  const metrics = opt.metrics || createMetrics();
  let ticker = null;
  if (engine.clock.kind === "system") {
    ticker = setInterval(() => {
      engine.kernel.fireDueTimers().then(() => engine.kernel.tickTasks()).catch(() => {});
    }, 250);
    if (ticker.unref) ticker.unref();
  }

  async function handle(req, res) {
    if (req.method === "OPTIONS") {
      cors(res);
      res.writeHead(204);
      return res.end();
    }
    const url = new URL(req.url, "http://127.0.0.1");
    const parts = url.pathname.split("/").filter(Boolean);

    if (req.method === "GET" && (url.pathname === "/health" || url.pathname === "/rest/pub/opentask/health")) {
      const instances = await engine.listInstances();
      return send(res, 200, { ok: true, status: "UP", store: engine.store.kind, instances: instances.length, now: engine.clock.now() });
    }

    if (req.method === "GET" && url.pathname === "/metrics") {
      const instances = await engine.listInstances();
      const dlq = await engine.listDlq();
      setActive(metrics, instances.filter((i) => i.status === "Started" || i.status === "Suspended").length);
      setDlq(metrics, (dlq || []).length);
      return send(res, 200, renderPrometheus(metrics), "text/plain; version=0.0.4; charset=utf-8");
    }

    if (req.method === "GET" && url.pathname === "/telemetry/otlp") {
      const id = url.searchParams.get("instanceId");
      if (id) {
        const snap = await engine.snapshot(id);
        if (!snap.instance) return send(res, 404, { ok: false, code: "NO_INSTANCE" });
        return send(res, 200, auditToOtlp(id, snap.audit || []));
      }
      const instances = await engine.listInstances();
      const audits = {};
      for (const inst of instances.slice(-8)) {
        audits[inst.id] = (await engine.snapshot(inst.id)).audit || [];
      }
      return send(res, 200, recentOtlp(instances.slice(-8), audits));
    }

    if (url.pathname === "/api/events" && req.method === "GET") {
      cors(res);
      res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive"
      });
      res.write("data: {\"type\":\"hello\"}\n\n");
      const off = engine.transport.addClient ? engine.transport.addClient(res) : () => {};
      req.on("close", off);
      return;
    }

    if (url.pathname === "/api/definitions" && req.method === "GET") {
      return send(res, 200, { ok: true, definitions: await engine.listDefinitions() });
    }
    if (url.pathname === "/api/definitions" && req.method === "POST") {
      const body = await readBody(req);
      const def = await engine.deploy(body.xml || body.definition || body);
      return send(res, 200, { ok: true, definition: def });
    }
    if (parts[0] === "api" && parts[1] === "definitions" && parts[2] && req.method === "GET") {
      const def = await engine.getDefinition(decodeURIComponent(parts[2]));
      if (!def) return send(res, 404, { ok: false, code: "NO_MODEL" });
      if (parts[3] === "bpmn") return send(res, 200, engine.exportBpmn(def), "application/xml; charset=utf-8");
      return send(res, 200, { ok: true, definition: def });
    }

    if (url.pathname === "/api/instances" && req.method === "GET") {
      return send(res, 200, { ok: true, instances: await engine.listInstances() });
    }
    if (url.pathname === "/api/instances" && req.method === "POST") {
      const body = await readBody(req);
      const instance = await engine.start(body.definitionId || body.modelId, body.pipeline || body.document || {});
      observeStart(metrics);
      if (instance.status === "Completed") observeComplete(metrics, 1);
      if (instance.status === "Failed") observeFail(metrics, 1);
      return send(res, 200, { ok: true, instance, snapshot: await engine.snapshot(instance.id) });
    }
    if (parts[0] === "api" && parts[1] === "instances" && parts[2]) {
      const id = decodeURIComponent(parts[2]);
      if (req.method === "GET" && !parts[3]) {
        const snap = await engine.snapshot(id);
        if (!snap.instance) return send(res, 404, { ok: false, code: "NO_INSTANCE" });
        return send(res, 200, { ok: true, snapshot: snap });
      }
      if (req.method === "POST" && parts[3] === "suspend") return send(res, 200, await engine.suspend(id));
      if (req.method === "POST" && parts[3] === "resume") return send(res, 200, await engine.resume(id));
      if (req.method === "POST" && parts[3] === "cancel") return send(res, 200, await engine.cancel(id));
      if (req.method === "POST" && parts[3] === "step") return send(res, 200, await engine.step(id));
      if (req.method === "POST" && parts[3] === "pipeline") {
        const body = await readBody(req);
        return send(res, 200, await engine.editPipeline(id, body.pipeline || body));
      }
      if (req.method === "POST" && parts[3] === "resubmit") {
        const body = await readBody(req);
        return send(res, 200, await engine.resubmit(id, body.nodeId || body.stepId, body.pipeline));
      }
    }

    if (url.pathname === "/api/messages" && req.method === "POST") {
      const body = await readBody(req);
      return send(res, 200, await engine.correlate(body));
    }
    if (url.pathname === "/api/messages/dlq" && req.method === "GET") {
      return send(res, 200, { ok: true, dlq: await engine.listDlq() });
    }
    if (parts[0] === "api" && parts[1] === "messages" && parts[2] === "dlq" && parts[3] && parts[4] === "replay" && req.method === "POST") {
      return send(res, 200, await engine.replayDlq(decodeURIComponent(parts[3])));
    }

    if (url.pathname === "/api/advance" && req.method === "POST") {
      const body = await readBody(req);
      return send(res, 200, await engine.advance(body.ms || 0));
    }

    if (url.pathname === "/rest/pub/opentask" && req.method === "GET") {
      const q = Object.fromEntries(url.searchParams.entries());
      const state = await engine.kernel.loadTaskState();
      if (q.taskID) {
        const got = engine.tasks.get(state, q.taskID);
        if (!got.ok) return send(res, 404, got);
        return send(res, 200, got.task);
      }
      return send(res, 200, engine.tasks.search(state, {
        status: q.status, role: q.role, queue: q.queue, taskTypeID: q.taskTypeID,
        userId: q.userId, includeTaskData: q.includeTaskData
      }));
    }
    if (url.pathname === "/rest/pub/opentask" && req.method === "POST") {
      const body = await readBody(req);
      const state = await engine.kernel.loadTaskState();
      engine.tasks.syncNow(state, engine.clock.now());
      const queued = engine.tasks.queue(state, {
        taskTypeID: body.taskTypeID,
        name: body.TaskQueueInfo && body.TaskQueueInfo.name,
        priority: body.TaskQueueInfo && body.TaskQueueInfo.priority,
        role: body.role || "Managers",
        slaHours: body.slaHours,
        TaskData: body.TaskData || {}
      });
      await engine.kernel.saveTaskState(state);
      if (!queued.ok) return send(res, 400, queued);
      return send(res, 200, { taskID: queued.taskID, task: queued.task });
    }
    if (url.pathname === "/rest/pub/opentask" && req.method === "PUT") {
      const body = await readBody(req);
      const taskID = body.taskID;
      if (body.status === "Completed" || body.complete) {
        const done = await engine.completeTask(taskID, body.userId || "sam", body.TaskData || body.result || {});
        if (!done.ok) return send(res, 400, done);
        return send(res, 200, done.task);
      }
      const state = await engine.kernel.loadTaskState();
      const updated = engine.tasks.engine.update(state, taskID, body);
      await engine.kernel.saveTaskState(state);
      if (!updated.ok) return send(res, 400, updated);
      return send(res, 200, updated.task);
    }
    if (url.pathname === "/rest/pub/opentask/accept" && req.method === "POST") {
      const body = await readBody(req);
      return send(res, 200, (await engine.claimTask(body.taskID, body.userId || "sam")).task || { ok: false });
    }
    if (url.pathname === "/rest/pub/opentask/release" && req.method === "POST") {
      const body = await readBody(req);
      return send(res, 200, (await engine.releaseTask(body.taskID, body.userId || "sam")).task);
    }
    if (url.pathname === "/rest/pub/opentask/delegate" && req.method === "POST") {
      const body = await readBody(req);
      const r = await engine.delegateTask(body.taskID, body.userId || "sam", { userId: body.toUserId || body.user, role: body.toRole || body.role });
      return send(res, 200, r.task);
    }
    if (url.pathname === "/rest/pub/opentask/complete" && req.method === "POST") {
      const body = await readBody(req);
      const done = await engine.completeTask(body.taskID, body.userId || "sam", body.TaskData || body.result || {});
      if (!done.ok) return send(res, 400, done);
      return send(res, 200, done);
    }

    send(res, 404, { ok: false, code: "NOT_FOUND" });
  }

  const server = http.createServer((req, res) => {
    handle(req, res).catch((error) => send(res, 400, { ok: false, error: error.message, code: error.code || "ERROR" }));
  });

  server.on("close", () => { if (ticker) clearInterval(ticker); });
  return { server, engine };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const app = await createApp({ virtual: process.env.PE_VIRTUAL === "1" });
  const port = Number(process.env.PORT || 8790);
  app.server.listen(port, "127.0.0.1", () => {
    const actual = app.server.address().port;
    console.log(`BPMS Process Engine server on http://127.0.0.1:${actual}`);
    console.log("GET /health  /metrics  /telemetry/otlp  /api/definitions  /api/instances  /api/events  /rest/pub/opentask");
  });
}
