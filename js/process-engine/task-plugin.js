// Native User Task plugin: wraps the Mini Task Engine so process tokens wait,
// resume, escalate or fail with Claim / Release / Delegate / Approve / Reject / SLA.
import { clone } from "./util.js";

export function createTaskPlugin(TE, DATA, options) {
  if (!TE) throw new Error("Task Engine factory is required");
  const data = DATA || { users: [], startClock: 0, taskTypeID: "ProcessUserTask" };
  const engine = TE.create({ users: data.users || [], startClock: (options && options.startClock) || data.startClock || 0 });

  function syncNow(state, now) {
    state.now = now;
  }

  return {
    engine,
    data,
    newState() { return engine.newState(); },
    queue(state, spec) { return engine.queue(state, spec); },
    claim(state, taskId, userId) { return engine.claim(state, taskId, userId); },
    release(state, taskId, userId) { return engine.release(state, taskId, userId); },
    delegate(state, taskId, userId, target) { return engine.delegate(state, taskId, userId, target); },
    complete(state, taskId, userId, payload) { return engine.complete(state, taskId, userId, payload); },
    escalate(state, taskId, userId) { return engine.escalate(state, taskId, userId); },
    expire(state, taskId) { return engine.expire(state, taskId); },
    fail(state, taskId, reason) { return engine.fail(state, taskId, reason); },
    cancel(state, taskId, reason) { return engine.cancel(state, taskId, reason); },
    suspend(state, taskId, userId) { return engine.suspend(state, taskId, userId); },
    resume(state, taskId, userId) { return engine.resume(state, taskId, userId); },
    get(state, taskId) { return engine.get(state, taskId, true); },
    search(state, query) { return engine.search(state, query || { includeTaskData: true }); },
    inbox(state, userId) { return engine.inbox(state, userId); },
    tick(state, until) { return engine.tick(state, until); },
    syncNow,
    snapshot(state) { return clone(state); }
  };
}
