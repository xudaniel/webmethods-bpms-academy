// End-to-end checks for the local /rest/pub/opentask server.
// Starts the server in a child process so a Java client cannot deadlock the event loop.
// Run: node examples/task-engine-server/e2e.js
"use strict";

const { spawn, spawnSync } = require("child_process");
const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function request(port, method, pathname, body) {
  return new Promise((resolve, reject) => {
    const payload = body == null ? null : JSON.stringify(body);
    const req = http.request({
      hostname: "127.0.0.1",
      port,
      path: pathname,
      method,
      headers: Object.assign(
        { Accept: "application/json", Authorization: "Basic " + Buffer.from("academy:academy").toString("base64") },
        payload ? { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload) } : {}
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
    req.setTimeout(8000, () => { req.destroy(new Error("request timeout " + method + " " + pathname)); });
    if (payload) req.write(payload);
    req.end();
  });
}

function startServer() {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [path.join(__dirname, "server.js")], {
      env: Object.assign({}, process.env, { PORT: "0" }),
      stdio: ["ignore", "pipe", "pipe"]
    });
    let buf = "";
    const timer = setTimeout(() => reject(new Error("server did not start")), 8000);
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

async function restRoundTrip(port) {
  const health = await request(port, "GET", "/health");
  assert(health.status === 200 && health.json.ok, "health");

  const created = await request(port, "POST", "/rest/pub/opentask", {
    taskTypeID: "PurchaseApproval",
    TaskQueueInfo: { name: "Approve purchase PO-1001", priority: "medium" },
    TaskData: { orderId: "PO-1001", amount: "1200.00", requester: "mia" }
  });
  assert(created.status === 200 && created.json.taskID, "POST create returns taskID");
  const taskID = created.json.taskID;

  const got = await request(port, "GET", `/rest/pub/opentask?taskID=${taskID}&includeTaskData=true`);
  assert(got.status === 200 && got.json.taskID === taskID, "GET task");
  assert(got.json.TaskData && got.json.TaskData.orderId === "PO-1001", "includeTaskData");

  const listed = await request(port, "GET", "/rest/pub/opentask?queue=Managers&includeTaskData=true");
  assert(listed.json.tasks.some((t) => t.taskID === taskID), "search/list");

  const accepted = await request(port, "POST", "/rest/pub/opentask/accept", { taskID, userId: "sam" });
  assert(accepted.json.status === "Accepted", "accept/claim");

  const delegated = await request(port, "POST", "/rest/pub/opentask/delegate", { taskID, userId: "sam", toUserId: "lee" });
  assert(delegated.json.assignedTo[0] === "lee", "delegate");

  await request(port, "POST", "/rest/pub/opentask/accept", { taskID, userId: "lee" });
  const completed = await request(port, "PUT", "/rest/pub/opentask", {
    taskID, status: "Completed", userId: "lee", TaskData: { approved: "true", decision: "Approve" }
  });
  assert(completed.json.status === "Completed", "update/complete");

  const started = await request(port, "POST", "/api/process/start", { orderId: "PO-2002", amount: 8000, requester: "mia" });
  assert(started.json.ok && started.json.instance.waitingStep === "approve", "process pauses at user task");
  const processTask = started.json.instance.taskId;
  const resumed = await request(port, "POST", "/rest/pub/opentask/complete", {
    taskID: processTask, userId: "sam", TaskData: { approved: "true", decision: "Approve" }
  });
  assert(resumed.json.instance && resumed.json.instance.status === "Completed", "process resumes after complete");
}

function runJavaClient(port) {
  const src = path.resolve(__dirname, "../java-bpms/src/academy/bpms/client/TaskEngineRestClient.java");
  if (!fs.existsSync(src)) return { skipped: true, reason: "Java client missing" };
  const javac = spawnSync("javac", ["-version"], { encoding: "utf8" });
  if (javac.status !== 0) return { skipped: true, reason: "javac not available" };
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "te-java-"));
  const compiled = spawnSync("javac", ["-d", outDir, src], { encoding: "utf8" });
  if (compiled.status !== 0) throw new Error("javac failed: " + compiled.stderr);
  const env = Object.assign({}, process.env, {
    MWS_BASE: "http://127.0.0.1:" + port,
    MWS_USER: "academy",
    MWS_PASSWORD: "academy"
  });
  const posted = spawnSync("java", ["-cp", outDir, "academy.bpms.client.TaskEngineRestClient"], { encoding: "utf8", env, timeout: 15000 });
  if (posted.status !== 0) throw new Error("Java POST client failed: " + (posted.stderr || "") + (posted.stdout || "") + (posted.error || ""));
  const lines = posted.stdout.trim().split(/\n/);
  assert(lines[0] === "200", "Java client POST status 200, got " + lines[0]);
  const body = JSON.parse(lines.slice(1).join("\n"));
  assert(body.taskID, "Java client POST returned taskID");
  const got = spawnSync("java", ["-cp", outDir, "academy.bpms.client.TaskEngineRestClient", "get", body.taskID], { encoding: "utf8", env, timeout: 15000 });
  if (got.status !== 0) throw new Error("Java GET client failed: " + (got.stderr || "") + (got.stdout || ""));
  const getLines = got.stdout.trim().split(/\n/);
  assert(getLines[0] === "200", "Java client GET status 200");
  return { skipped: false, taskID: body.taskID };
}

async function runJsClient(port) {
  const created = await request(port, "POST", "/rest/pub/opentask", {
    taskTypeID: "PurchaseApproval",
    TaskQueueInfo: { name: "JS client task", priority: "low" },
    TaskData: { orderId: "PO-JS-1" }
  });
  assert(created.json.taskID, "JS client create");
  const got = await request(port, "GET", `/rest/pub/opentask?taskID=${created.json.taskID}&includeTaskData=true`);
  assert(got.json.TaskData.orderId === "PO-JS-1", "JS client get");
}

async function main() {
  const { child, port } = await startServer();
  try {
    await restRoundTrip(port);
    await runJsClient(port);
    const java = runJavaClient(port);
    if (java.skipped) console.log("Java client skipped: " + java.reason);
    else console.log("Java TaskEngineRestClient round-trip ok, taskID " + java.taskID);
    console.log("task-engine-server e2e passed");
  } finally {
    child.kill("SIGTERM");
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
