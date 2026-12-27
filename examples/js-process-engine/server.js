// HTTP backend for the JavaScript Process Engine example.
// No npm dependencies. Default port 8787, or PORT.
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const { createEngine } = require("./engine");
const { purchaseModel, createServices } = require("./purchase-model");

const services = createServices();
const engine = createEngine({ services });
engine.deploy(purchaseModel);
engine.enable(purchaseModel.id);

const page = fs.readFileSync(path.join(__dirname, "index.html"));

function send(res, status, body, type) {
  const payload = typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body, null, 2);
  res.writeHead(status, {
    "Content-Type": type || "application/json; charset=utf-8",
    "Cache-Control": "no-store"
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

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  try {
    if (req.method === "GET" && url.pathname === "/") return send(res, 200, page, "text/html; charset=utf-8");
    if (req.method === "GET" && url.pathname === "/api/state") return send(res, 200, engine.snapshot());
    if (req.method === "POST" && url.pathname === "/api/start") {
      const body = await readBody(req);
      return send(res, 200, engine.start(purchaseModel.id, body));
    }
    if (req.method === "POST" && url.pathname === "/api/correlate") {
      const body = await readBody(req);
      const key = body.correlationId || ("ORDER:" + body.orderId);
      return send(res, 200, engine.correlate(key, body));
    }
    if (req.method === "POST" && url.pathname.startsWith("/api/tasks/") && url.pathname.endsWith("/complete")) {
      const taskId = url.pathname.split("/")[3];
      const body = await readBody(req);
      return send(res, 200, engine.completeTask(taskId, body));
    }
    if (req.method === "POST" && url.pathname.startsWith("/api/instances/") && url.pathname.endsWith("/resubmit")) {
      const instanceId = url.pathname.split("/")[3];
      return send(res, 200, engine.resubmit(instanceId));
    }
    if (req.method === "POST" && url.pathname === "/api/services/budget") {
      const body = await readBody(req);
      services["academy.budget"].fail = !!body.fail;
      return send(res, 200, { ok: true, fail: services["academy.budget"].fail });
    }
    send(res, 404, { ok: false, code: "NOT_FOUND" });
  } catch (error) {
    send(res, 400, { ok: false, error: error.message });
  }
});

if (require.main === module) {
  const port = Number(process.env.PORT || 8787);
  server.listen(port, "127.0.0.1", () => {
    console.log(`JavaScript Process Engine example on http://127.0.0.1:${port}`);
  });
}

module.exports = { server, engine, services };
