// TransportAdapter: in-memory bus for the browser, SSE/webhook dispatch for Node.

export class InMemoryEventBus {
  constructor() {
    this.kind = "memory";
    this.listeners = [];
    this.history = [];
  }
  subscribe(fn) {
    this.listeners.push(fn);
    return () => { this.listeners = this.listeners.filter((x) => x !== fn); };
  }
  async publish(event) {
    const row = Object.assign({ at: Date.now() }, event);
    this.history.push(row);
    if (this.history.length > 500) this.history.shift();
    for (const fn of this.listeners.slice()) {
      try { await fn(row); } catch (e) { /* listener errors stay isolated */ }
    }
    return row;
  }
}

export class ServerEventTransport extends InMemoryEventBus {
  constructor(options) {
    super();
    this.kind = "server";
    this.clients = new Set();
    this.webhooks = (options && options.webhooks) || [];
    this.fetchImpl = (options && options.fetch) || (typeof fetch === "function" ? fetch : null);
  }
  addClient(res) {
    this.clients.add(res);
    return () => this.clients.delete(res);
  }
  async publish(event) {
    const row = await super.publish(event);
    const payload = `data: ${JSON.stringify(row)}\n\n`;
    this.clients.forEach((res) => {
      try { res.write(payload); } catch (e) { this.clients.delete(res); }
    });
    if (this.fetchImpl) {
      for (const url of this.webhooks) {
        try {
          await this.fetchImpl(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(row)
          });
        } catch (e) { /* webhook failure does not stop the engine */ }
      }
    }
    return row;
  }
}

export function createInMemoryEventBus() { return new InMemoryEventBus(); }
export function createServerEventTransport(options) { return new ServerEventTransport(options); }
