// ServiceRegistry: mock JS handlers in the browser, HTTP/REST and local JS on Node.
import { clone } from "./util.js";
import { runAgentStep } from "./agent-step.js";

export class ServiceRegistry {
  constructor() {
    this.handlers = {};
  }
  register(name, fn) {
    this.handlers[name] = fn;
    return this;
  }
  has(name) { return typeof this.handlers[name] === "function"; }
  async invoke(name, input, ctx) {
    const fn = this.handlers[name];
    if (!fn) throw Object.assign(new Error("unknown service " + name), { code: "NO_SERVICE" });
    const result = await fn(clone(input || {}), ctx || {});
    return result == null ? {} : result;
  }
}

export function createServiceRegistry(map) {
  const registry = new ServiceRegistry();
  Object.keys(map || {}).forEach((name) => registry.register(name, map[name]));
  return registry;
}

export function defaultBrowserServices() {
  return createServiceRegistry({
    validateOrder: async (input) => {
      if (!input.orderId) throw Object.assign(new Error("orderId is required"), { code: "VALIDATION" });
      return { validated: true, orderId: input.orderId };
    },
    reserveStock: async (input) => ({ reserved: true, sku: input.sku || "SKU-1", qty: input.qty || 1 }),
    chargePayment: async (input) => {
      if (input.failPayment) throw Object.assign(new Error("payment declined"), { code: "PAYMENT" });
      return { charged: true, paymentId: "PAY-" + (input.orderId || "0") };
    },
    shipOrder: async (input) => ({ shipped: true, tracking: "TRK-" + (input.orderId || "0") }),
    notifyCustomer: async (input) => ({ notified: true, channel: input.channel || "email" }),
    cancelShipment: async (input) => ({ compensated: true, action: "cancelShipment", orderId: input.orderId }),
    refundPayment: async (input) => ({ compensated: true, action: "refundPayment", paymentId: input.paymentId }),
    releaseStock: async (input) => ({ compensated: true, action: "releaseStock", sku: input.sku }),
    recordError: async (input) => ({ failed: true, reason: input.error || "error" }),
    echo: async (input) => clone(input),
    creditCheck: async (input) => ({ creditOk: Number(input.amount || 0) < 20000, score: 720 }),
    increment: async (input) => ({ n: Number(input.n || 0) + 1 }),
    pickItem: async (input) => ({ picked: input.item || input, ok: true }),
    recordDecision: async (input) => ({ recorded: true, gate: input.gate || "approve" }),
    runAgent: async (input, ctx) => {
      const kind = (ctx && ctx.node && ctx.node.agentKind) || input.kind || "claims";
      const result = await runAgentStep({
        kind,
        input,
        scenario: input.agentScenario || "ok",
        endpoint: input.agentEndpoint || null
      });
      if (!result.ok) throw Object.assign(new Error(result.error || "agent failed"), { code: result.code || "AGENT" });
      return { agent: result.output, agentAudit: result.audit, confidence: result.output.confidence };
    }
  });
}

export function defaultNodeServices(options) {
  const registry = defaultBrowserServices();
  const fetchImpl = (options && options.fetch) || (typeof fetch === "function" ? fetch : null);
  registry.register("http", async (input) => {
    if (!fetchImpl) throw new Error("fetch is not available");
    const res = await fetchImpl(input.url, {
      method: input.method || "GET",
      headers: input.headers || { "Content-Type": "application/json" },
      body: input.body == null ? undefined : (typeof input.body === "string" ? input.body : JSON.stringify(input.body))
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch (e) { json = { raw: text }; }
    if (!res.ok) throw Object.assign(new Error("HTTP " + res.status), { code: "HTTP", status: res.status, body: json });
    return { status: res.status, body: json };
  });
  return registry;
}
