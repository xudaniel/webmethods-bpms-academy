// ClockAdapter: VirtualClock for labs/tests, SystemClock for the Node backend.

export class VirtualClock {
  constructor(start) {
    this.kind = "virtual";
    this._now = start == null ? Date.UTC(2026, 11, 1, 9, 0, 0) : Number(start);
    this.timers = [];
    this.seq = 0;
  }
  now() { return this._now; }
  schedule(at, fn) {
    const id = ++this.seq;
    this.timers.push({ id, at: Number(at), fn });
    this.timers.sort((a, b) => a.at - b.at);
    return id;
  }
  cancel(id) {
    this.timers = this.timers.filter((t) => t.id !== id);
  }
  async advance(ms) {
    return this.advanceTo(this._now + Number(ms || 0));
  }
  async advanceTo(target) {
    const due = [];
    this.timers = this.timers.filter((t) => {
      if (t.at <= target) { due.push(t); return false; }
      return true;
    });
    due.sort((a, b) => a.at - b.at);
    for (const t of due) {
      this._now = Math.max(this._now, t.at);
      await t.fn();
    }
    this._now = target;
    return this._now;
  }
  async tick() { return this.advance(0); }
}

export class SystemClock {
  constructor() {
    this.kind = "system";
    this.handles = new Map();
    this.seq = 0;
  }
  now() { return Date.now(); }
  schedule(at, fn) {
    const id = ++this.seq;
    const delay = Math.max(0, Number(at) - Date.now());
    const handle = setTimeout(() => {
      this.handles.delete(id);
      Promise.resolve().then(fn).catch(() => {});
    }, delay);
    this.handles.set(id, handle);
    return id;
  }
  cancel(id) {
    const handle = this.handles.get(id);
    if (handle) clearTimeout(handle);
    this.handles.delete(id);
  }
  async advance() { return this.now(); }
  async advanceTo() { return this.now(); }
  async tick() { return this.now(); }
  close() {
    this.handles.forEach((h) => clearTimeout(h));
    this.handles.clear();
  }
}

export function createVirtualClock(start) { return new VirtualClock(start); }
export function createSystemClock() { return new SystemClock(); }
