// Chaos Lab engine: four teaching failure modes, inject / inspect / fix / resubmit / verify.
// Uses the Mini Task Engine for the SLA scenario. Not IBM software.
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("../task-engine/runtime.js"), require("../task-engine/data.js"), require("./data.js"));
  } else {
    root.CHAOS = factory(root.TASK_RUNTIME, root.TASK_ENGINE_DATA, root.CHAOS_DATA);
  }
})(typeof self !== "undefined" ? self : this, function (RT, TASK_DATA, CHAOS_DATA) {
  "use strict";

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const runtime = RT.create({ data: TASK_DATA });

  function newState() {
    return {
      scenarioId: null,
      injected: false,
      fixed: false,
      verified: null,
      diagnosis: null,
      process: null,
      tasks: null,
      correlation: { expected: "ORDER:PO-1001", waiting: null, lastMessage: null },
      ledger: {},
      posts: 0,
      jms: { backlog: 0, retries: 0, maxRetries: 1, deadLetter: [], retryPolicy: "default" },
      monitor: emptyMonitor()
    };
  }

  function emptyMonitor() {
    return { instance: null, steps: [], pipeline: {}, audit: [], tasks: [], queue: null };
  }

  function scenario(id) {
    return (CHAOS_DATA.scenarios || []).find((s) => s.id === id);
  }

  function audit(state, en, zh) {
    state.monitor.audit.unshift({ at: Date.now(), msg: { en, zh: zh || en } });
  }

  function refreshMonitor(state) {
    const inst = state.process;
    state.monitor.instance = inst ? { id: inst.id, status: inst.status, waitingStep: inst.waitingStep, error: inst.error } : null;
    state.monitor.steps = inst ? clone(inst.rows) : [];
    state.monitor.pipeline = inst ? clone(inst.pipeline) : {};
    state.monitor.tasks = state.tasks ? runtime.engine.search(state.tasks, { includeTaskData: true }).tasks : [];
    state.monitor.queue = {
      correlation: clone(state.correlation),
      posts: state.posts,
      ledger: clone(state.ledger),
      jms: clone(state.jms)
    };
  }

  function startPurchase(state, doc) {
    state.process = {
      id: "C1",
      status: "Started",
      pipeline: clone(doc),
      rows: [],
      waitingStep: null,
      error: null
    };
    state.process.rows.push({ stepId: "start", status: "Completed", label: { en: "Start", zh: "开始" } });
    state.process.rows.push({ stepId: "post", status: "Completed", label: { en: "Post order", zh: "提交订单" } });
  }

  function inject(state, scenarioId) {
    const sc = scenario(scenarioId);
    if (!sc) return { ok: false, code: "NO_SCENARIO" };
    Object.assign(state, newState(), { scenarioId });
    state.injected = true;
    state.fixed = false;
    state.verified = null;

    if (scenarioId === "correlation") {
      startPurchase(state, { orderId: "PO-1001", amount: 1200 });
      state.correlation.waiting = "ORDER:PO-1001";
      state.process.waitingStep = "receive";
      state.process.rows.push({ stepId: "receive", status: "Waiting", label: { en: "Receive shipment", zh: "接收发货" } });
      state.correlation.lastMessage = { correlationId: "ORDER:PO-9999", shipmentId: "S-9" };
      audit(state, "Shipment arrived with correlation ORDER:PO-9999. The receive step is still waiting for ORDER:PO-1001.", "发货消息带着关联 ID ORDER:PO-9999 到达。接收步骤仍在等 ORDER:PO-1001。");
    }

    if (scenarioId === "duplicate") {
      startPurchase(state, { orderId: "PO-1001", amount: 1200 });
      state.posts = 2;
      state.process.pipeline.confirmationId = "CNF-PO-1001-2";
      state.process.pipeline.postCount = 2;
      state.process.status = "Failed";
      state.process.error = "non-idempotent post ran twice";
      state.process.rows.push({ stepId: "post2", status: "Failed", label: { en: "Post order (duplicate)", zh: "提交订单（重复）" }, error: state.process.error });
      audit(state, "The same start document was delivered twice. The post step created two confirmations.", "同一份启动文档被投递了两次。提交步骤生成了两个确认号。");
    }

    if (scenarioId === "sla") {
      const rt = runtime.newState();
      const started = runtime.start(rt, { orderId: "PO-1001", amount: 8000, requester: "mia" });
      runtime.advance(rt, 24 * 3600000);
      runtime.advance(rt, 8 * 3600000);
      state.runtime = rt;
      state.tasks = rt.tasks;
      state.process = clone(runtime.instById(rt, started.instance.id));
      audit(state, "The manager task expired after SLA timeout. The process is waiting on escalation or is blocked.", "经理任务在 SLA 超时后过期。流程在等升级处理，或已经卡住。");
    }

    if (scenarioId === "jms") {
      startPurchase(state, { orderId: "PO-1001", amount: 1200 });
      state.jms = { backlog: 12, retries: 3, maxRetries: 3, deadLetter: [{ orderId: "PO-1001", reason: "Retries Exceeded" }], retryPolicy: "exhausted" };
      state.process.status = "Failed";
      state.process.error = "Retries Exceeded";
      state.process.rows.push({ stepId: "jms", status: "Failed", label: { en: "JMS send", zh: "JMS 发送" }, error: "Retries Exceeded" });
      audit(state, "UM/JMS retries exhausted. The step is Failed and the message sits on the dead-letter path.", "UM/JMS 重试次数用尽。步骤 Failed，消息停在死信路径上。");
    }

    refreshMonitor(state);
    return { ok: true, state: snapshot(state) };
  }

  function diagnose(state, choice) {
    const sc = scenario(state.scenarioId);
    if (!sc || !state.injected) return { ok: false, code: "NOT_INJECTED" };
    state.diagnosis = choice;
    const correct = choice === sc.cause;
    refreshMonitor(state);
    return { ok: true, correct, expected: sc.cause, facts: sc.facts };
  }

  function applyFix(state, fixId) {
    const sc = scenario(state.scenarioId);
    if (!sc || !state.injected) return { ok: false, code: "NOT_INJECTED" };
    if (fixId !== sc.fix) return { ok: false, code: "WRONG_FIX", expected: sc.fix };

    if (state.scenarioId === "correlation") {
      state.correlation.lastMessage.correlationId = "ORDER:PO-1001";
      audit(state, "Correlation mapping repaired: shipment now carries ORDER:PO-1001.", "关联映射已修好：发货消息现在带着 ORDER:PO-1001。");
    }
    if (state.scenarioId === "duplicate") {
      state.ledger["PO-1001"] = "CNF-PO-1001";
      audit(state, "Idempotency guard enabled: a second post of PO-1001 returns the first confirmation.", "已打开幂等保护：PO-1001 的第二次提交返回第一次的确认号。");
    }
    if (state.scenarioId === "sla") {
      const rt = state.runtime;
      const expired = rt.tasks.tasks.find((t) => t.status === "Expired");
      // Re-queue a director task by starting escalation path: complete is not possible on Expired.
      // Teaching fix: queue a director task and attach it to the waiting instance.
      if (state.process.waitingStep === "escalate" || (expired && state.process.status === "Started")) {
        if (state.process.waitingStep !== "escalate") {
          // process already routed after expiry
        }
      }
      const waiting = rt.instances[0];
      if (waiting && waiting.waitingStep === "escalate") {
        const dir = rt.tasks.tasks.find((t) => t.stepId === "escalate" && (t.status === "Active" || t.status === "Accepted"));
        if (dir) runtime.delegate(rt, dir.id, "omar", { userId: "dana" });
      } else if (waiting && waiting.status === "Started") {
        runtime.escalate(rt, waiting.taskId, "omar");
      }
      state.tasks = rt.tasks;
      state.process = clone(rt.instances[0]);
      audit(state, "Escalated / reassigned the human task so a director can finish the approval.", "已升级或改派人工任务，总监可以完成审批。");
    }
    if (state.scenarioId === "jms") {
      state.jms.retryPolicy = "raised";
      state.jms.maxRetries = 5;
      state.jms.backlog = 0;
      audit(state, "Retry policy raised and the broker backlog drained. The failed step can be resubmitted.", "已提高重试策略并排空积压。失败步骤可以重新提交。");
    }

    state.fixed = true;
    refreshMonitor(state);
    return { ok: true, state: snapshot(state) };
  }

  function resubmit(state) {
    if (!state.injected) return { ok: false, code: "NOT_INJECTED" };
    if (!state.fixed) {
      refreshMonitor(state);
      return { ok: false, code: "NOT_FIXED", state: snapshot(state) };
    }

    if (state.scenarioId === "correlation") {
      const msg = state.correlation.lastMessage;
      if (msg && msg.correlationId === state.correlation.waiting) {
        state.process.pipeline.shipmentId = msg.shipmentId;
        state.process.waitingStep = null;
        state.process.status = "Completed";
        const row = state.process.rows.find((r) => r.stepId === "receive");
        if (row) row.status = "Completed";
        state.correlation.waiting = null;
        audit(state, "Resubmit joined the shipment. Instance Completed.", "重新提交后发货消息已加入。实例 Completed。");
      }
    }

    if (state.scenarioId === "duplicate") {
      const first = state.ledger["PO-1001"];
      state.posts = 1;
      state.process.pipeline.confirmationId = first;
      state.process.pipeline.postCount = 1;
      state.process.status = "Completed";
      state.process.error = null;
      const row = state.process.rows.find((r) => r.stepId === "post2");
      if (row) { row.status = "Completed"; row.error = null; }
      audit(state, "Resubmit ran the guarded post once. Instance Completed.", "重新提交只跑了一次受保护的提交。实例 Completed。");
    }

    if (state.scenarioId === "sla") {
      const rt = state.runtime;
      const inst = rt.instances[0];
      const open = rt.tasks.tasks.find((t) => t.instanceId === inst.id && (t.status === "Active" || t.status === "Accepted"));
      if (open) {
        runtime.claim(rt, open.id, open.assignedTo[0] || "dana");
        runtime.complete(rt, open.id, open.assignedTo[0] || "dana", { approved: "true", decision: "Approve" });
      }
      state.tasks = rt.tasks;
      state.process = clone(rt.instances[0]);
      audit(state, "Director completed the escalated task. Process resumed.", "总监完成了升级后的任务。流程继续运行。");
    }

    if (state.scenarioId === "jms") {
      state.jms.deadLetter = [];
      state.jms.retries = 1;
      state.process.status = "Completed";
      state.process.error = null;
      const row = state.process.rows.find((r) => r.stepId === "jms");
      if (row) { row.status = "Completed"; row.error = null; }
      audit(state, "Resubmit sent the message with the repaired retry policy. Instance Completed.", "重新提交用修好的重试策略发出消息。实例 Completed。");
    }

    refreshMonitor(state);
    return { ok: true, state: snapshot(state) };
  }

  function verify(state) {
    const sc = scenario(state.scenarioId);
    if (!sc) return { ok: false, pass: false };
    let pass = false;
    if (state.scenarioId === "correlation") pass = !!(state.process && state.process.status === "Completed" && state.process.pipeline.shipmentId === "S-9");
    if (state.scenarioId === "duplicate") pass = !!(state.process && state.process.status === "Completed" && state.process.pipeline.postCount === 1 && state.ledger["PO-1001"]);
    if (state.scenarioId === "sla") pass = !!(state.process && state.process.status === "Completed");
    if (state.scenarioId === "jms") pass = !!(state.process && state.process.status === "Completed" && state.jms.deadLetter.length === 0 && state.jms.retryPolicy === "raised");
    state.verified = pass ? "pass" : "fail";
    refreshMonitor(state);
    return { ok: true, pass, facts: sc.facts, state: snapshot(state) };
  }

  function snapshot(state) {
    return {
      scenarioId: state.scenarioId,
      injected: state.injected,
      fixed: state.fixed,
      verified: state.verified,
      diagnosis: state.diagnosis,
      monitor: clone(state.monitor)
    };
  }

  return { newState, inject, diagnose, applyFix, resubmit, verify, snapshot, scenario };
});
