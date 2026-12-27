// Local Task Engine REST server. Zero npm dependencies.
// Teaching stand-in for My webMethods Server /rest/pub/opentask. Not IBM software.
// Default port 8788, or PORT.
"use strict";

const http = require("http");
const TE = require("../../js/task-engine/engine.js");
const DATA = require("../../js/task-engine/data.js");
const RT = require("../../js/task-engine/runtime.js");

function createApp() {
  const runtime = RT.create({ data: DATA });
  const engine = runtime.engine;
  const state = runtime.newState();

  function send(res, status, body) {
    const payload = JSON.stringify(body, null, 2);
    res.writeHead(status, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*"
    });
    res.end(payload);
  }

  function readBody(req) {
    return new Promise((resolve, reject) => {
      const chunks = [];
      req.on("data", (chunk) => chunks.push(chunk));
      req.on("end", () => {
        if (!chunks.length) return resolve({});
        try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8"))); }
        catch (error) { reject(error); }
      });
      req.on("error", reject);
    });
  }

  function queryOf(url) {
    const q = {};
    url.searchParams.forEach((v, k) => { q[k] = v; });
    return q;
  }

  async function handle(req, res) {
    if (req.method === "OPTIONS") {
      res.writeHead(204, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization, Accept"
      });
      return res.end();
    }
    const url = new URL(req.url, "http://127.0.0.1");
    const q = queryOf(url);

    if (req.method === "GET" && (url.pathname === "/health" || url.pathname === "/rest/pub/opentask/health")) {
      return send(res, 200, { ok: true, status: "UP", tasks: state.tasks.tasks.length, now: state.now });
    }

    if (url.pathname === "/rest/pub/opentask" && req.method === "GET") {
      if (q.taskID) {
        const include = q.includeTaskData === "true" || q.includeTaskData === true;
        const got = engine.get(state.tasks, q.taskID, include);
        if (!got.ok) return send(res, 404, got);
        return send(res, 200, got.task);
      }
      const listed = engine.search(state.tasks, {
        status: q.status,
        role: q.role,
        queue: q.queue,
        taskTypeID: q.taskTypeID,
        userId: q.userId,
        includeTaskData: q.includeTaskData
      });
      return send(res, 200, listed);
    }

    if (url.pathname === "/rest/pub/opentask" && req.method === "POST") {
      const body = await readBody(req);
      const queued = engine.queue(state.tasks, {
        taskTypeID: body.taskTypeID,
        name: body.TaskQueueInfo && body.TaskQueueInfo.name,
        priority: body.TaskQueueInfo && body.TaskQueueInfo.priority,
        role: body.role || "Managers",
        slaHours: body.slaHours,
        TaskData: body.TaskData || {}
      });
      if (!queued.ok) return send(res, 400, queued);
      return send(res, 200, { taskID: queued.taskID, task: queued.task });
    }

    if (url.pathname === "/rest/pub/opentask" && req.method === "PUT") {
      const body = await readBody(req);
      const taskID = body.taskID || q.taskID;
      if (!taskID) return send(res, 400, { ok: false, code: "NO_TASK" });
      if (body.status === "Completed" || body.complete) {
        const done = runtime.complete(state, taskID, body.userId || "sam", body.TaskData || body.result || {});
        if (!done.ok) return send(res, 400, done);
        return send(res, 200, done.task);
      }
      const updated = engine.update(state.tasks, taskID, body);
      if (!updated.ok) return send(res, 400, updated);
      return send(res, 200, updated.task);
    }

    if (url.pathname === "/rest/pub/opentask/accept" && req.method === "POST") {
      const body = await readBody(req);
      const claimed = engine.claim(state.tasks, body.taskID || q.taskID, body.userId || "sam");
      if (!claimed.ok) return send(res, 400, claimed);
      return send(res, 200, claimed.task);
    }

    if (url.pathname === "/rest/pub/opentask/release" && req.method === "POST") {
      const body = await readBody(req);
      const released = engine.release(state.tasks, body.taskID || q.taskID, body.userId || "sam");
      if (!released.ok) return send(res, 400, released);
      return send(res, 200, released.task);
    }

    if (url.pathname === "/rest/pub/opentask/delegate" && req.method === "POST") {
      const body = await readBody(req);
      const delegated = engine.delegate(state.tasks, body.taskID || q.taskID, body.userId || "sam", {
        userId: body.toUserId || body.user,
        role: body.toRole || body.role
      });
      if (!delegated.ok) return send(res, 400, delegated);
      return send(res, 200, delegated.task);
    }

    if (url.pathname === "/rest/pub/opentask/complete" && req.method === "POST") {
      const body = await readBody(req);
      const taskID = body.taskID || q.taskID;
      engine.claim(state.tasks, taskID, body.userId || "sam");
      const done = runtime.complete(state, taskID, body.userId || "sam", body.TaskData || body.result || {});
      if (!done.ok) return send(res, 400, done);
      return send(res, 200, done);
    }

    if (url.pathname === "/api/process/start" && req.method === "POST") {
      const body = await readBody(req);
      return send(res, 200, runtime.start(state, body));
    }

    if (url.pathname === "/api/state" && req.method === "GET") {
      return send(res, 200, runtime.snapshot(state));
    }

    if (url.pathname === "/api/advance" && req.method === "POST") {
      const body = await readBody(req);
      return send(res, 200, runtime.advance(state, body.ms || TE.HOUR));
    }

    send(res, 404, { ok: false, code: "NOT_FOUND" });
  }

  const server = http.createServer((req, res) => {
    handle(req, res).catch((error) => send(res, 400, { ok: false, error: error.message }));
  });

  return { server, state, runtime, engine };
}

if (require.main === module) {
  const app = createApp();
  const port = Number(process.env.PORT || 8788);
  app.server.listen(port, "127.0.0.1", () => {
    const actual = app.server.address().port;
    console.log(`Task Engine teaching server on http://127.0.0.1:${actual}`);
    console.log("GET /health  GET|POST|PUT /rest/pub/opentask");
  });
}

module.exports = { createApp };
