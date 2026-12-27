// Same client API for the local browser engine and the connected Node server.
export function createLocalClient(engine) {
  return {
    mode: "local",
    async health() { return { ok: true, status: "UP", mode: "local", store: engine.store.kind }; },
    async listDefinitions() { return { ok: true, definitions: await engine.listDefinitions() }; },
    async getDefinition(id) { return { ok: true, definition: await engine.getDefinition(id) }; },
    async deploy(body) {
      const def = await engine.deploy(body.xml || body.definition || body);
      return { ok: true, definition: def };
    },
    async start(definitionId, pipeline) {
      const instance = await engine.start(definitionId, pipeline);
      return { ok: true, instance, snapshot: await engine.snapshot(instance.id) };
    },
    async listInstances() { return { ok: true, instances: await engine.listInstances() }; },
    async getInstance(id) { return { ok: true, snapshot: await engine.snapshot(id) }; },
    async suspend(id) { return engine.suspend(id); },
    async resume(id) { return engine.resume(id); },
    async cancel(id) { return engine.cancel(id); },
    async resubmit(id, nodeId, pipeline) { return engine.resubmit(id, nodeId, pipeline); },
    async editPipeline(id, patch) { return engine.editPipeline(id, patch); },
    async correlate(msg) { return engine.correlate(msg); },
    async listDlq() { return { ok: true, dlq: await engine.listDlq() }; },
    async replayDlq(id) { return engine.replayDlq(id); },
    async completeTask(taskId, userId, payload) { return engine.completeTask(taskId, userId, payload); },
    async claimTask(taskId, userId) { return engine.claimTask(taskId, userId); },
    async listTasks() { return { ok: true, tasks: await engine.listTasks() }; },
    async step(id) { return engine.step(id); },
    async advance(ms) { return engine.advance(ms); },
    async exportXml(id) { return { ok: true, xml: await engine.exportDefinition(id) }; },
    subscribe() { return () => {}; }
  };
}

export function createRemoteClient(baseUrl) {
  const base = String(baseUrl || "http://localhost:8790").replace(/\/$/, "");
  async function req(method, path, body) {
    const res = await fetch(base + path, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined
    });
    const json = await res.json();
    if (!res.ok) throw Object.assign(new Error(json.error || json.code || "request failed"), json);
    return json;
  }
  return {
    mode: "remote",
    health: () => req("GET", "/health"),
    listDefinitions: () => req("GET", "/api/definitions"),
    getDefinition: (id) => req("GET", "/api/definitions/" + encodeURIComponent(id)),
    deploy: (body) => req("POST", "/api/definitions", body.xml ? { xml: body.xml } : { definition: body.definition || body }),
    start: (definitionId, pipeline) => req("POST", "/api/instances", { definitionId, pipeline }),
    listInstances: () => req("GET", "/api/instances"),
    getInstance: (id) => req("GET", "/api/instances/" + encodeURIComponent(id)),
    suspend: (id) => req("POST", "/api/instances/" + encodeURIComponent(id) + "/suspend"),
    resume: (id) => req("POST", "/api/instances/" + encodeURIComponent(id) + "/resume"),
    cancel: (id) => req("POST", "/api/instances/" + encodeURIComponent(id) + "/cancel"),
    resubmit: (id, nodeId, pipeline) => req("POST", "/api/instances/" + encodeURIComponent(id) + "/resubmit", { nodeId, pipeline }),
    editPipeline: (id, patch) => req("POST", "/api/instances/" + encodeURIComponent(id) + "/pipeline", { pipeline: patch }),
    correlate: (msg) => req("POST", "/api/messages", msg),
    listDlq: () => req("GET", "/api/messages/dlq"),
    replayDlq: (id) => req("POST", "/api/messages/dlq/" + encodeURIComponent(id) + "/replay"),
    completeTask: (taskId, userId, payload) => req("POST", "/rest/pub/opentask/complete", { taskID: taskId, userId, TaskData: payload }),
    claimTask: (taskId, userId) => req("POST", "/rest/pub/opentask/accept", { taskID: taskId, userId }),
    listTasks: () => req("GET", "/rest/pub/opentask?includeTaskData=true"),
    step: (id) => req("POST", "/api/instances/" + encodeURIComponent(id) + "/step"),
    advance: (ms) => req("POST", "/api/advance", { ms }),
    exportXml: async (id) => {
      const res = await fetch(base + "/api/definitions/" + encodeURIComponent(id) + "/bpmn");
      const xml = await res.text();
      return { ok: res.ok, xml };
    },
    subscribe(onEvent) {
      const es = new EventSource(base + "/api/events");
      es.onmessage = (ev) => { try { onEvent(JSON.parse(ev.data)); } catch (e) { /* ignore */ } };
      return () => es.close();
    }
  };
}
