// Multi-token execution kernel. Deterministic checkpoint after every step.
import { clone, uid, applyMap, safeGet, safeSet } from "./util.js";
import { evaluate, evaluateBool } from "./expr.js";
import { evaluateDecision } from "./dmn.js";
import { parseDuration, resolveDue } from "./duration.js";
import { indexDefinition, startNode, boundaryEvents, NODE } from "./ir.js";

const INST = { STARTED: "Started", COMPLETED: "Completed", FAILED: "Failed", SUSPENDED: "Suspended", CANCELED: "Canceled" };
const TOK = { ACTIVE: "Active", WAITING: "Waiting", COMPLETED: "Completed", FAILED: "Failed", CANCELED: "Canceled" };

export function createKernel(runtime) {
  const { store, clock, transport, services, tasks } = runtime;

  async function audit(instanceId, tokenId, nodeId, op, detail) {
    let pipeline = null;
    if (instanceId) {
      const inst = await store.getInstance(instanceId);
      if (inst) pipeline = clone(inst.pipeline || {});
    }
    const entry = {
      at: clock.now(),
      instanceId,
      tokenId: tokenId || null,
      nodeId: nodeId || null,
      op,
      detail: detail == null ? null : clone(detail),
      pipeline
    };
    await store.appendAudit(entry);
    if (transport) await transport.publish({ type: "audit", ...entry });
    return entry;
  }

  async function refresh(inst) {
    const fresh = await store.getInstance(inst.id);
    if (fresh) Object.assign(inst, fresh);
    return inst;
  }

  async function checkpoint(inst) {
    inst.updated = clock.now();
    await store.putInstance(inst);
    const tokens = await store.listTokens(inst.id);
    if (transport) await transport.publish({ type: "checkpoint", instanceId: inst.id, status: inst.status, tokens: tokens.map((t) => ({ id: t.id, nodeId: t.nodeId, status: t.status })) });
  }

  function graph(def) { return indexDefinition(def); }

  async function loadTaskState() {
    const meta = await store.get("meta", "taskState");
    if (meta) return meta;
    const fresh = tasks ? tasks.newState() : { tasks: [], now: clock.now(), seq: { task: 1000 }, log: [] };
    await store.put("meta", "taskState", fresh);
    return fresh;
  }
  async function saveTaskState(state) {
    await store.put("meta", "taskState", state);
    for (const t of state.tasks || []) await store.putTask(t);
  }

  async function newToken(inst, nodeId, extra) {
    const token = Object.assign({
      id: uid(store.seq(), "tok"),
      instanceId: inst.id,
      nodeId,
      status: TOK.ACTIVE,
      scopeId: "root",
      parentTokenId: null,
      wait: null,
      loopCount: 0,
      miIndex: null,
      retries: 0
    }, extra || {});
    await store.putToken(token);
    return token;
  }

  function outgoing(g, nodeId) { return g.outgoing[nodeId] || []; }
  function incoming(g, nodeId) { return g.incoming[nodeId] || []; }

  async function moveToken(token, nodeId) {
    token.nodeId = nodeId;
    token.status = TOK.ACTIVE;
    token.wait = null;
    await store.putToken(token);
  }

  async function completeToken(token) {
    token.status = TOK.COMPLETED;
    token.wait = null;
    await store.putToken(token);
  }

  async function failToken(token, error) {
    token.status = TOK.FAILED;
    token.error = error;
    await store.putToken(token);
  }

  function pickExclusive(flows, pipeline, defaultId) {
    for (const f of flows) {
      if (f.default || f.id === defaultId) continue;
      if (!f.condition || evaluateBool(f.condition, { pipeline })) return f;
    }
    return flows.find((f) => f.default || f.id === defaultId) || flows.find((f) => !f.condition) || null;
  }

  function pickInclusive(flows, pipeline, defaultId) {
    const taken = flows.filter((f) => f.condition && evaluateBool(f.condition, { pipeline }));
    if (taken.length) return taken;
    const d = flows.find((f) => f.default || f.id === defaultId || !f.condition);
    return d ? [d] : [];
  }

  async function leave(inst, token, node, g) {
    const flows = outgoing(g, node.id);
    if (!flows.length) {
      await completeToken(token);
      return;
    }
    if (node.type === NODE.XOR || (flows.some((f) => f.condition) && node.type !== NODE.AND && node.type !== NODE.OR && node.type !== NODE.EVENT)) {
      const chosen = pickExclusive(flows, inst.pipeline, node.default);
      if (!chosen) {
        await failToken(token, "no exclusive path");
        inst.status = INST.FAILED;
        inst.error = "no exclusive path from " + node.id;
        return;
      }
      await moveToken(token, chosen.to);
      return;
    }
    if (node.type === NODE.AND || node.type === NODE.OR || flows.length > 1) {
      const taken = node.type === NODE.OR ? pickInclusive(flows, inst.pipeline, node.default) : flows;
      if (!taken.length) {
        await failToken(token, "no inclusive path");
        inst.status = INST.FAILED;
        return;
      }
      inst.splits = inst.splits || {};
      inst.splits[node.id] = { taken: taken.map((f) => f.id), join: node.join || null };
      await completeToken(token);
      for (const f of taken) await newToken(inst, f.to, { scopeId: token.scopeId, parentTokenId: token.id, splitId: node.id });
      return;
    }
    await moveToken(token, flows[0].to);
  }

  async function arriveJoin(inst, token, node, g) {
    const ins = incoming(g, node.id);
    if (node.type === NODE.AND) {
      const failed = (await store.listTokens(inst.id)).filter((t) => t.status === TOK.FAILED);
      if (ins.some((f) => failed.some((t) => t.nodeId === f.from))) {
        token.status = TOK.WAITING;
        token.wait = { type: "join", nodeId: node.id };
        await store.putToken(token);
        await markUnsatisfiedJoin(inst, node.id);
        return;
      }
    }
    token.status = TOK.WAITING;
    token.wait = { type: "join", nodeId: node.id };
    await store.putToken(token);
    const waiting = (await store.listTokens(inst.id)).filter((t) => t.nodeId === node.id && t.wait && t.wait.type === "join" && t.status === TOK.WAITING);
    let needed = ins.length;
    if (node.type === NODE.XOR) needed = 1;
    if (node.type === NODE.OR && token.splitId && inst.splits && inst.splits[token.splitId]) {
      needed = inst.splits[token.splitId].taken.length;
    }
    if (node.type === NODE.AND) needed = ins.length;
    if (waiting.length >= needed) {
      await clearJoinTimers(inst, node.id);
      for (const w of waiting) await completeToken(w);
      const next = await newToken(inst, node.id, { scopeId: token.scopeId, joined: true });
      await leave(inst, next, node, g);
      return;
    }
    if (node.type === NODE.AND && node.joinTimeout) await armJoinTimeout(inst, token, node);
  }

  async function armJoinTimeout(inst, token, node) {
    const timers = await store.listTimers();
    if (timers.some((t) => t.kind === "join" && t.instanceId === inst.id && t.nodeId === node.id)) return;
    await store.putTimer({
      id: uid(store.seq(), "tmr"),
      instanceId: inst.id,
      tokenId: token.id,
      nodeId: node.id,
      due: resolveDue({ duration: node.joinTimeout }, clock.now()),
      kind: "join",
      interrupting: true
    });
  }

  async function clearJoinTimers(inst, nodeId) {
    const timers = await store.listTimers();
    for (const t of timers) {
      if (t.instanceId === inst.id && t.kind === "join" && t.nodeId === nodeId) await store.deleteTimer(t.id);
    }
  }

  async function markUnsatisfiedJoin(inst, nodeId) {
    const tokens = await store.listTokens(inst.id);
    const waiting = tokens.filter((t) => t.nodeId === nodeId && t.wait && t.wait.type === "join");
    for (const w of waiting) {
      w.status = TOK.FAILED;
      w.error = "Unsatisfied Join";
      w.wait = null;
      await store.putToken(w);
    }
    inst.pipeline.unsatisfiedJoin = nodeId;
    inst.status = INST.FAILED;
    inst.error = "Unsatisfied Join at " + nodeId;
    await audit(inst.id, null, nodeId, "UnsatisfiedJoin", { nodeId });
    await clearJoinTimers(inst, nodeId);
  }

  async function checkDeadJoins(inst, def) {
    const g = graph(def);
    const tokens = await store.listTokens(inst.id);
    const failed = tokens.filter((t) => t.status === TOK.FAILED);
    if (!failed.length) return;
    for (const node of Object.values(g.nodes)) {
      if (node.type !== NODE.AND) continue;
      const waiting = tokens.filter((t) => t.nodeId === node.id && t.wait && t.wait.type === "join");
      if (!waiting.length) continue;
      const ins = incoming(g, node.id);
      const dead = ins.some((f) => failed.some((t) => t.nodeId === f.from || t.nodeId === node.id));
      if (dead) await markUnsatisfiedJoin(inst, node.id);
    }
  }

  function slaHours(node) {
    if (node.slaHours != null) return Number(node.slaHours);
    if (node.sla) return parseDuration(node.sla) / 3600000;
    return 24;
  }

  async function armBoundaries(inst, token, node, def) {
    const bounds = boundaryEvents(def, node.id);
    for (const b of bounds) {
      if (b.event === "timer" || b.type === "timer") {
        const due = resolveDue({ duration: b.duration, cron: b.cron }, clock.now());
        const timer = {
          id: uid(store.seq(), "tmr"),
          instanceId: inst.id,
          tokenId: token.id,
          nodeId: b.id,
          attachedTo: node.id,
          interrupting: b.interrupting !== false,
          due,
          kind: "boundary"
        };
        await store.putTimer(timer);
      }
    }
  }

  async function cancelBoundaries(inst, nodeId) {
    const timers = await store.listTimers();
    for (const t of timers) {
      if (t.instanceId === inst.id && t.attachedTo === nodeId) await store.deleteTimer(t.id);
    }
  }

  async function runService(inst, token, node) {
    const input = applyMap(node.inputMap, inst.pipeline, clone(inst.pipeline));
    const retry = node.retry || { max: 0, backoffMs: 0 };
    let attempt = token.retries || 0;
    while (true) {
      try {
        const result = await services.invoke(node.service || node.implementation || "echo", input, { instance: inst, token, node });
        applyMap(node.outputMap || defaultOut(result), result, inst.pipeline);
        if (node.outputMap) applyMap(node.outputMap, result, inst.pipeline);
        else Object.assign(inst.pipeline, result || {});
        token.retries = 0;
        return { ok: true };
      } catch (err) {
        attempt++;
        token.retries = attempt;
        await audit(inst.id, token.id, node.id, "Retry", { attempt, error: err.message });
        if (attempt <= (retry.max || 0)) {
          const wait = (retry.backoffMs || 0) * Math.pow(2, attempt - 1);
          if (wait && clock.kind === "virtual") await clock.advance(wait);
          continue;
        }
        return { ok: false, error: err };
      }
    }
  }

  function defaultOut(result) {
    const map = {};
    Object.keys(result || {}).forEach((k) => { map[k] = k; });
    return map;
  }

  async function handleError(inst, token, node, def, err) {
    const bounds = boundaryEvents(def, node.id).filter((b) => b.event === "error" || b.type === "error");
    const match = bounds.find((b) => !b.errorCode || b.errorCode === err.code) || bounds[0];
    await audit(inst.id, token.id, node.id, "Error", { message: err.message, code: err.code || null });
    if (match) {
      await cancelBoundaries(inst, node.id);
      const target = match.to || (outgoing(graph(def), match.id)[0] || {}).to;
      if (target) {
        await moveToken(token, target);
        return true;
      }
    }
    await failToken(token, err.message);
    inst.error = err.message;
    inst.failedNode = node.id;
    await compensate(inst, def);
    await checkDeadJoins(inst, def);
    return false;
  }

  async function compensate(inst, def) {
    const list = (inst.compensations || []).slice().reverse();
    for (const c of list) {
      try {
        if (c.handler && services.has(c.handler)) {
          const result = await services.invoke(c.handler, inst.pipeline, { instance: inst, compensation: true });
          Object.assign(inst.pipeline, result || {});
        }
        await audit(inst.id, null, c.nodeId, "Compensate", { handler: c.handler });
      } catch (e) {
        await audit(inst.id, null, c.nodeId, "CompensateFailed", { error: e.message });
      }
    }
    inst.compensations = [];
  }

  async function executeNode(inst, token, def) {
    const g = graph(def);
    const node = g.nodes[token.nodeId];
    if (!node) {
      await failToken(token, "unknown node " + token.nodeId);
      inst.status = INST.FAILED;
      return;
    }
    await audit(inst.id, token.id, node.id, "Enter", { type: node.type });

    if ((node.type === NODE.AND || node.type === NODE.OR || node.type === NODE.XOR) && incoming(g, node.id).length > 1 && !token.joined) {
      await arriveJoin(inst, token, node, g);
      return;
    }

    if (node.type === NODE.START) {
      await leave(inst, token, node, g);
      return;
    }

    if (node.type === NODE.END) {
      await completeToken(token);
      if (token.scopeId && token.scopeId !== "root") {
        await finishScope(inst, token, def);
      }
      return;
    }

    if (node.type === NODE.XOR || node.type === NODE.AND || node.type === NODE.OR) {
      await leave(inst, token, node, g);
      return;
    }

    if (node.type === NODE.EVENT) {
      const flows = outgoing(g, node.id);
      await completeToken(token);
      for (const f of flows) {
        const child = await newToken(inst, f.to, { scopeId: token.scopeId, parentTokenId: token.id, eventGroup: node.id });
        child.status = TOK.ACTIVE;
        await store.putToken(child);
      }
      return;
    }

    if (node.type === NODE.CATCH) {
      if (node.event === "timer" || node.timer || node.duration) {
        const due = resolveDue({ duration: node.duration || node.timer, cron: node.cron }, clock.now());
        token.status = TOK.WAITING;
        token.wait = { type: "timer", due };
        await store.putToken(token);
        await store.putTimer({
          id: uid(store.seq(), "tmr"),
          instanceId: inst.id,
          tokenId: token.id,
          nodeId: node.id,
          due,
          kind: "catch",
          interrupting: true
        });
        return;
      }
      const correlation = node.correlationKey ? String(safeGet(inst.pipeline, node.correlationKey) ?? safeGet({ pipeline: inst.pipeline }, node.correlationKey) ?? inst.pipeline[node.correlationKey] ?? "") : (inst.pipeline.correlationId || inst.pipeline.orderId || inst.id);
      const sub = {
        id: uid(store.seq(), "sub"),
        instanceId: inst.id,
        tokenId: token.id,
        nodeId: node.id,
        message: node.message || node.messageName || "Message",
        correlationKey: String(correlation),
        eventGroup: token.eventGroup || null
      };
      await store.putSubscription(sub);
      token.status = TOK.WAITING;
      token.wait = { type: "message", subscriptionId: sub.id, correlationKey: sub.correlationKey };
      await store.putToken(token);
      await store.putInstance(inst);
      await drainBuffer(sub);
      await refresh(inst);
      return;
    }

    if (node.type === NODE.SCRIPT) {
      const assigns = node.assignments || {};
      Object.keys(assigns).forEach((path) => {
        const value = evaluate(assigns[path], { pipeline: inst.pipeline });
        if (path.indexOf(".") >= 0) safeSet(inst.pipeline, path, value);
        else inst.pipeline[path] = value;
      });
      if (node.expression) inst.pipeline.scriptResult = evaluate(node.expression, { pipeline: inst.pipeline });
      await leave(inst, token, node, g);
      return;
    }

    if (node.type === NODE.RULE) {
      const decision = evaluateDecision(node.decision || node.table, inst.pipeline);
      inst.pipeline.decision = decision.result;
      if (decision.result && !Array.isArray(decision.result)) Object.assign(inst.pipeline, decision.result);
      await audit(inst.id, token.id, node.id, "Decision", decision);
      await leave(inst, token, node, g);
      return;
    }

    if (node.type === NODE.USER) {
      if (!tasks) throw new Error("Task Engine plugin is required for user tasks");
      const state = await loadTaskState();
      tasks.syncNow(state, clock.now());
      const queued = tasks.queue(state, {
        taskTypeID: node.taskTypeID || (tasks.data && tasks.data.taskTypeID) || "ProcessUserTask",
        name: (node.name && (node.name.en || node.name)) || node.id,
        role: node.role || "Managers",
        slaHours: slaHours(node),
        escalateRole: node.escalateRole || "Directors",
        instanceId: inst.id,
        stepId: node.id,
        TaskData: clone(inst.pipeline)
      });
      await saveTaskState(state);
      token.status = TOK.WAITING;
      token.wait = { type: "user", taskId: queued.taskID };
      await store.putToken(token);
      await armBoundaries(inst, token, node, def);
      await audit(inst.id, token.id, node.id, "UserTask", { taskId: queued.taskID });
      if (transport) await transport.publish({ type: "task", taskId: queued.taskID, instanceId: inst.id, nodeId: node.id });
      return;
    }

    if (node.type === NODE.SUB) {
      await armBoundaries(inst, token, node, def);
      const scope = node.subProcessId || node.id;
      const start = Object.values(g.nodes).find((n) => n.type === NODE.START && n.scope === scope);
      token.status = TOK.WAITING;
      token.wait = { type: "subprocess", scope };
      await store.putToken(token);
      if (start) await newToken(inst, start.id, { scopeId: scope, parentTokenId: token.id });
      return;
    }

    if (node.type === NODE.CALL) {
      token.status = TOK.WAITING;
      token.wait = { type: "call", childId: null };
      await store.putToken(token);
      const child = await startInstance(node.calledElement, clone(inst.pipeline), { parentInstanceId: inst.id, parentTokenId: token.id });
      await refresh(inst);
      const latest = await store.getToken(token.id);
      if (latest && latest.status === TOK.WAITING) {
        latest.wait = { type: "call", childId: child.id };
        await store.putToken(latest);
      }
      await store.putInstance(inst);
      return;
    }

    if (node.type === NODE.SERVICE || !node.type) {
      if (node.multiInstance) {
        await runMultiInstance(inst, token, node, def);
        return;
      }
      await armBoundaries(inst, token, node, def);
      const result = await runService(inst, token, node);
      if (!result.ok) {
        await handleError(inst, token, node, def, result.error);
        return;
      }
      if (node.compensate) {
        inst.compensations = inst.compensations || [];
        inst.compensations.push({ nodeId: node.id, handler: node.compensate });
      }
      await cancelBoundaries(inst, node.id);
      if (node.loop) {
        token.loopCount = (token.loopCount || 0) + 1;
        const max = node.loop.max || 100;
        const again = evaluateBool(node.loop.condition, { pipeline: inst.pipeline });
        if (token.loopCount < max && again) {
          await store.putToken(token);
          await audit(inst.id, token.id, node.id, "Loop", { count: token.loopCount });
          return;
        }
        if (again && token.loopCount >= max) {
          await audit(inst.id, token.id, node.id, "IterationsExceeded", { count: token.loopCount, max });
          if (node.loop.exceededTo) {
            await moveToken(token, node.loop.exceededTo);
            return;
          }
        }
      }
      await leave(inst, token, node, g);
    }
  }

  async function runMultiInstance(inst, token, node, def) {
    const spec = node.multiInstance;
    const collection = safeGet(inst.pipeline, spec.collection) || inst.pipeline[spec.collection] || [];
    const items = Array.isArray(collection) ? collection : [];
    if (!items.length) {
      await leave(inst, token, node, graph(def));
      return;
    }
    token.status = TOK.WAITING;
    token.wait = { type: "mi", remaining: items.length, total: items.length };
    await store.putToken(token);
    const sequential = !!spec.sequential;
    const launch = sequential ? items.slice(0, 1) : items;
    for (let i = 0; i < launch.length; i++) {
      const child = await newToken(inst, node.id, {
        scopeId: token.scopeId,
        parentTokenId: token.id,
        miIndex: sequential ? 0 : i,
        miItem: launch[i],
        miChild: true
      });
      inst.pipeline[spec.element || "item"] = launch[i];
      const result = await runService(inst, child, node);
      if (!result.ok) {
        await handleError(inst, child, node, def, result.error);
        return;
      }
      await completeToken(child);
      token.wait.remaining--;
    }
    if (sequential && items.length > 1) {
      token.wait.nextIndex = 1;
      token.wait.items = items;
      await store.putToken(token);
      await continueSequentialMi(inst, token, node, def);
      return;
    }
    await finishMi(inst, token, node, def);
  }

  async function continueSequentialMi(inst, token, node, def) {
    const spec = node.multiInstance;
    const items = token.wait.items || [];
    while (token.wait.nextIndex < items.length) {
      const i = token.wait.nextIndex;
      inst.pipeline[spec.element || "item"] = items[i];
      const child = await newToken(inst, node.id, { parentTokenId: token.id, miIndex: i, miChild: true });
      const result = await runService(inst, child, node);
      if (!result.ok) {
        await handleError(inst, child, node, def, result.error);
        return;
      }
      await completeToken(child);
      token.wait.nextIndex++;
      token.wait.remaining--;
    }
    await finishMi(inst, token, node, def);
  }

  async function finishMi(inst, token, node, def) {
    token.wait = null;
    token.status = TOK.ACTIVE;
    await store.putToken(token);
    await leave(inst, token, node, graph(def));
  }

  async function finishScope(inst, token, def) {
    const tokens = await store.listTokens(inst.id);
    const live = tokens.filter((t) => t.scopeId === token.scopeId && (t.status === TOK.ACTIVE || t.status === TOK.WAITING));
    if (live.length) return;
    const parent = tokens.find((t) => t.wait && t.wait.type === "subprocess" && t.wait.scope === token.scopeId)
      || (token.parentTokenId ? await store.getToken(token.parentTokenId) : null);
    if (parent && parent.wait && parent.wait.type === "subprocess") {
      const g = graph(def);
      const node = g.nodes[parent.nodeId];
      parent.status = TOK.ACTIVE;
      parent.wait = null;
      await store.putToken(parent);
      await cancelBoundaries(inst, parent.nodeId);
      await leave(inst, parent, node, g);
    }
  }

  async function drainBuffer(sub) {
    const buffers = await store.listBuffers();
    const hit = buffers.find((m) => m.message === sub.message && String(m.correlationKey) === String(sub.correlationKey));
    if (hit) {
      await deliverToSubscription(sub, hit, { nested: true });
      await store.deleteBuffer(hit.id);
    }
  }

  async function deliverToSubscription(sub, msg, options) {
    const inst = await store.getInstance(sub.instanceId);
    const token = await store.getToken(sub.tokenId);
    if (!inst || !token || inst.status !== INST.STARTED) return false;
    Object.assign(inst.pipeline, msg.payload || {});
    inst.pipeline.lastMessage = clone(msg);
    await store.deleteSubscription(sub.id);
    if (token.eventGroup) {
      const siblings = (await store.listTokens(inst.id)).filter((t) => t.eventGroup === token.eventGroup && t.id !== token.id);
      for (const s of siblings) {
        s.status = TOK.CANCELED;
        await store.putToken(s);
        const subs = await store.listSubscriptions();
        for (const other of subs.filter((x) => x.tokenId === s.id)) await store.deleteSubscription(other.id);
        const timers = await store.listTimers();
        for (const tm of timers.filter((x) => x.tokenId === s.id)) await store.deleteTimer(tm.id);
      }
    }
    const def = await store.getDefinition(inst.definitionId);
    const g = graph(def);
    const node = g.nodes[token.nodeId];
    token.status = TOK.ACTIVE;
    token.wait = null;
    await store.putToken(token);
    await leave(inst, token, node, g);
    await checkpoint(inst);
    if (!(options && options.nested)) await runUntilIdle(inst.id);
    return true;
  }

  async function fireTimer(timer) {
    const inst = await store.getInstance(timer.instanceId);
    if (!inst || inst.status !== INST.STARTED) {
      await store.deleteTimer(timer.id);
      return;
    }
    const def = await store.getDefinition(inst.definitionId);
    const token = await store.getToken(timer.tokenId);
    await store.deleteTimer(timer.id);
    if (timer.kind === "catch" && token) {
      const g = graph(def);
      const node = g.nodes[token.nodeId];
      token.status = TOK.ACTIVE;
      token.wait = null;
      await store.putToken(token);
      if (token.eventGroup) {
        const siblings = (await store.listTokens(inst.id)).filter((t) => t.eventGroup === token.eventGroup && t.id !== token.id);
        for (const s of siblings) {
          s.status = TOK.CANCELED;
          await store.putToken(s);
        }
      }
      await leave(inst, token, node, g);
      await checkpoint(inst);
      return;
    }
    if (timer.kind === "join") {
      const waiting = (await store.listTokens(inst.id)).filter((t) => t.nodeId === timer.nodeId && t.wait && t.wait.type === "join");
      if (waiting.length) await markUnsatisfiedJoin(inst, timer.nodeId);
      await checkpoint(inst);
      return;
    }
    if (timer.kind === "boundary" && token) {
      const bound = (def.boundaryEvents || []).find((b) => b.id === timer.nodeId);
      await audit(inst.id, token.id, timer.attachedTo, "BoundaryTimer", { interrupting: timer.interrupting });
      if (timer.interrupting) {
        token.status = TOK.CANCELED;
        await store.putToken(token);
        if (token.wait && token.wait.taskId && tasks) {
          const state = await loadTaskState();
          tasks.cancel(state, token.wait.taskId, "boundary timer");
          await saveTaskState(state);
        }
        const target = (bound && bound.to) || ((outgoing(graph(def), timer.nodeId)[0] || {}).to);
        if (target) await newToken(inst, target, { scopeId: token.scopeId });
      } else {
        const target = (bound && bound.to) || ((outgoing(graph(def), timer.nodeId)[0] || {}).to);
        if (target) await newToken(inst, target, { scopeId: token.scopeId });
      }
      await checkpoint(inst);
    }
  }

  async function fireDueTimers() {
    const now = clock.now();
    const timers = (await store.listTimers()).filter((t) => t.due <= now).sort((a, b) => a.due - b.due);
    for (const t of timers) await fireTimer(t);
  }

  async function tickTasks() {
    if (!tasks) return;
    const state = await loadTaskState();
    tasks.syncNow(state, clock.now());
    const before = {};
    (state.tasks || []).forEach((t) => { before[t.id] = t.status; });
    tasks.tick(state, clock.now());
    await saveTaskState(state);
    for (const t of state.tasks || []) {
      if (before[t.id] !== t.status && (t.status === "Expired" || t.status === "Error" || t.status === "Completed")) {
        await resumeFromTask(t);
      }
    }
  }

  async function settle(inst) {
    if (inst.status !== INST.STARTED) return inst;
    const tokens = await store.listTokens(inst.id);
    const live = tokens.filter((t) => t.status === TOK.ACTIVE || t.status === TOK.WAITING);
    const failed = tokens.filter((t) => t.status === TOK.FAILED);
    if (failed.length && !live.length) {
      inst.status = INST.FAILED;
    } else if (!live.length) {
      inst.status = INST.COMPLETED;
      await audit(inst.id, null, null, "Completed", null);
      if (inst.parentInstanceId && inst.parentTokenId) {
        await resumeParentCall(inst);
      }
    }
    await checkpoint(inst);
    return inst;
  }

  async function resumeParentCall(child) {
    const parent = await store.getInstance(child.parentInstanceId);
    const token = await store.getToken(child.parentTokenId);
    if (!parent || !token || parent.status !== INST.STARTED) return;
    if (!token.wait || token.wait.type !== "call") return;
    Object.assign(parent.pipeline, child.pipeline || {});
    const def = await store.getDefinition(parent.definitionId);
    const g = graph(def);
    const node = g.nodes[token.nodeId];
    token.status = TOK.ACTIVE;
    token.wait = null;
    await store.putToken(token);
    if (child.status === INST.FAILED) {
      await handleError(parent, token, node, def, { message: child.error || "called process failed", code: "CALL" });
    } else {
      await leave(parent, token, node, g);
    }
    await checkpoint(parent);
    await runUntilIdle(parent.id);
  }

  async function runUntilIdle(instanceId, options) {
    const opt = options || {};
    let steps = 0;
    const limit = opt.maxSteps || 5000;
    while (steps < limit) {
      const inst = await store.getInstance(instanceId);
      if (!inst || inst.status !== INST.STARTED) break;
      const tokens = await store.listTokens(instanceId);
      const ready = tokens.filter((t) => t.status === TOK.ACTIVE);
      if (!ready.length) break;
      const def = await store.getDefinition(inst.definitionId);
      await executeNode(inst, ready[0], def);
      await checkpoint(inst);
      steps++;
      if (opt.oneStep) break;
    }
    const inst = await store.getInstance(instanceId);
    if (inst) await settle(inst);
    return { steps, instance: await store.getInstance(instanceId) };
  }

  async function deploy(definition) {
    const def = clone(definition);
    def.enabled = def.enabled !== false;
    def.deployedAt = clock.now();
    await store.putDefinition(def);
    await audit(null, null, null, "Deploy", { id: def.id });
    return def;
  }

  async function startInstance(definitionId, pipeline, extra) {
    const def = await store.getDefinition(definitionId);
    if (!def) throw Object.assign(new Error("unknown definition"), { code: "NO_MODEL" });
    if (def.enabled === false) throw Object.assign(new Error("definition not enabled"), { code: "NOT_ENABLED" });
    const inst = Object.assign({
      id: uid(store.seq(), "inst"),
      definitionId,
      status: INST.STARTED,
      pipeline: clone(pipeline || {}),
      created: clock.now(),
      updated: clock.now(),
      compensations: [],
      splits: {},
      error: null
    }, extra || {});
    await store.putInstance(inst);
    const g = graph(def);
    const start = startNode(g, null);
    if (!start) throw new Error("definition has no start event");
    await newToken(inst, start.id, { scopeId: "root" });
    await audit(inst.id, null, start.id, "Start", { definitionId });
    await checkpoint(inst);
    await runUntilIdle(inst.id);
    return store.getInstance(inst.id);
  }

  async function resumeFromTask(task) {
    if (!task || !task.instanceId) return { ok: true, orphan: true };
    const inst = await store.getInstance(task.instanceId);
    if (!inst || inst.status !== INST.STARTED) return { ok: true, orphan: true };
    const tokens = await store.listTokens(inst.id);
    const token = tokens.find((t) => t.wait && t.wait.taskId === (task.taskID || task.id));
    if (!token) return { ok: true, orphan: true };
    Object.assign(inst.pipeline, task.TaskData || task.data || {}, task.result || {}, {
      taskStatus: task.status,
      taskID: task.taskID || task.id
    });
    const def = await store.getDefinition(inst.definitionId);
    const g = graph(def);
    const node = g.nodes[token.nodeId];
    await cancelBoundaries(inst, token.nodeId);
    if (task.status === "Expired") {
      const bounds = boundaryEvents(def, node.id).filter((b) => b.event === "timer" || b.type === "timer" || b.event === "escalation");
      if (bounds[0]) {
        token.status = TOK.CANCELED;
        await store.putToken(token);
        const target = bounds[0].to || ((outgoing(g, bounds[0].id)[0] || {}).to);
        if (target) await newToken(inst, target);
        await checkpoint(inst);
        await runUntilIdle(inst.id);
        return { ok: true };
      }
    }
    if (task.status === "Error") {
      await handleError(inst, token, node, def, { message: task.error || "task error", code: "TASK" });
      await checkpoint(inst);
      return { ok: true };
    }
    token.status = TOK.ACTIVE;
    token.wait = null;
    await store.putToken(token);
    await leave(inst, token, node, g);
    await checkpoint(inst);
    await runUntilIdle(inst.id);
    return { ok: true, instance: await store.getInstance(inst.id) };
  }

  async function completeTask(taskId, userId, payload) {
    const state = await loadTaskState();
    tasks.syncNow(state, clock.now());
    tasks.claim(state, taskId, userId);
    const done = tasks.complete(state, taskId, userId, payload || {});
    await saveTaskState(state);
    if (done.ok) await resumeFromTask(done.task);
    return done;
  }

  async function correlate(message) {
    const msg = {
      id: uid(store.seq(), "msg"),
      message: message.message || message.name || "Message",
      correlationKey: String(message.correlationKey || message.correlationId || ""),
      payload: clone(message.payload || message.document || {}),
      idempotencyKey: message.idempotencyKey || null,
      at: clock.now()
    };
    if (msg.idempotencyKey) {
      const seen = await store.getIdempotency(msg.idempotencyKey);
      if (seen) return { ok: true, duplicate: true, prior: seen };
    }
    const subs = await store.listSubscriptions();
    const match = subs.find((s) => s.message === msg.message && String(s.correlationKey) === String(msg.correlationKey));
    if (match) {
      await deliverToSubscription(match, msg);
      const result = { ok: true, delivered: true, instanceId: match.instanceId, tokenId: match.tokenId };
      if (msg.idempotencyKey) await store.putIdempotency(msg.idempotencyKey, result);
      return result;
    }
    if (message.buffer !== false) {
      await store.putBuffer(msg);
      const result = { ok: true, buffered: true, id: msg.id };
      if (msg.idempotencyKey) await store.putIdempotency(msg.idempotencyKey, result);
      return result;
    }
    await store.putDlq({ id: uid(store.seq(), "dlq"), reason: "undeliverable", message: msg, at: clock.now() });
    return { ok: false, dlq: true };
  }

  async function replayDlq(id) {
    const item = await store.get("dlq", id);
    if (!item) return { ok: false, code: "NO_DLQ" };
    await store.deleteDlq(id);
    return correlate(Object.assign({}, item.message, { buffer: true }));
  }

  async function suspend(instanceId) {
    const inst = await store.getInstance(instanceId);
    if (!inst) return { ok: false, code: "NO_INSTANCE" };
    inst.status = INST.SUSPENDED;
    await checkpoint(inst);
    await audit(instanceId, null, null, "Suspend", null);
    return { ok: true, instance: inst };
  }

  async function resume(instanceId) {
    const inst = await store.getInstance(instanceId);
    if (!inst) return { ok: false, code: "NO_INSTANCE" };
    inst.status = INST.STARTED;
    await checkpoint(inst);
    await audit(instanceId, null, null, "Resume", null);
    await runUntilIdle(instanceId);
    return { ok: true, instance: await store.getInstance(instanceId) };
  }

  async function cancel(instanceId, reason) {
    const inst = await store.getInstance(instanceId);
    if (!inst) return { ok: false, code: "NO_INSTANCE" };
    const def = await store.getDefinition(inst.definitionId);
    const tokens = await store.listTokens(instanceId);
    for (const t of tokens) {
      if (t.status === TOK.ACTIVE || t.status === TOK.WAITING) {
        t.status = TOK.CANCELED;
        await store.putToken(t);
      }
    }
    inst.status = INST.CANCELED;
    inst.error = reason || "canceled";
    await compensate(inst, def);
    await checkpoint(inst);
    await audit(instanceId, null, null, "Cancel", { reason });
    return { ok: true, instance: inst };
  }

  async function editPipeline(instanceId, patch) {
    const inst = await store.getInstance(instanceId);
    if (!inst) return { ok: false, code: "NO_INSTANCE" };
    inst.pipeline = Object.assign({}, inst.pipeline, clone(patch || {}));
    await checkpoint(inst);
    await audit(instanceId, null, null, "EditPipeline", patch);
    return { ok: true, instance: inst };
  }

  async function resubmit(instanceId, nodeId, pipelinePatch) {
    const inst = await store.getInstance(instanceId);
    if (!inst) return { ok: false, code: "NO_INSTANCE" };
    if (pipelinePatch) inst.pipeline = Object.assign({}, inst.pipeline, clone(pipelinePatch));
    inst.status = INST.STARTED;
    inst.error = null;
    const tokens = await store.listTokens(instanceId);
    for (const t of tokens) {
      if (t.status === TOK.FAILED || t.status === TOK.WAITING || t.status === TOK.ACTIVE) {
        t.status = TOK.CANCELED;
        await store.putToken(t);
      }
    }
    const target = nodeId || inst.failedNode;
    if (!target) return { ok: false, code: "NO_STEP" };
    await newToken(inst, target);
    await audit(instanceId, null, target, "Resubmit", { pipeline: inst.pipeline });
    await checkpoint(inst);
    await runUntilIdle(instanceId);
    return { ok: true, instance: await store.getInstance(instanceId) };
  }

  async function step(instanceId) {
    return runUntilIdle(instanceId, { oneStep: true });
  }

  async function advance(ms) {
    if (clock.kind === "virtual") await clock.advance(ms);
    await fireDueTimers();
    await tickTasks();
    const instances = await store.listInstances();
    for (const inst of instances) {
      if (inst.status === INST.STARTED) await runUntilIdle(inst.id);
    }
    return { now: clock.now() };
  }

  async function snapshot(instanceId) {
    const inst = instanceId ? await store.getInstance(instanceId) : null;
    return {
      now: clock.now(),
      instance: inst,
      instances: await store.listInstances(),
      tokens: instanceId ? await store.listTokens(instanceId) : await store.list("tokens"),
      tasks: await store.listTasks(),
      audit: await store.listAudit(instanceId),
      timers: await store.listTimers(),
      subscriptions: await store.listSubscriptions(),
      buffers: await store.listBuffers(),
      dlq: await store.listDlq(),
      definitions: await store.listDefinitions()
    };
  }

  return {
    INST, TOK,
    deploy, startInstance, runUntilIdle, step, executeNode,
    completeTask, resumeFromTask, correlate, replayDlq,
    suspend, resume, cancel, editPipeline, resubmit,
    advance, fireDueTimers, tickTasks, snapshot, audit,
    loadTaskState, saveTaskState
  };
}
