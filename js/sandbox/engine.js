// BPM Sandbox engine (sandbox.html). A DOM-free model of how IBM webMethods BPM 12.1 runs a process,
// following IBM's public documentation: versions and "enabled for execution", joins with dead paths,
// tasks, decision tables, Monitor actions, logging levels and quality of service. Each rule cites the
// knowledge fact (js/knowledge.js) or IBM page (js/ibm-sources.js) it follows; see js/sandbox/data.js.
// The whole state is one JSON object, so it can be saved in the browser and tested in Node
// (tests/sandbox_engine.test.mjs). This is a teaching simulation, not IBM software.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SBX = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // Process instance statuses, as Monitor names them (Monitor 12.1, About process statuses).
  // Not simulated: Failed (Escalated) and Revised.
  const ST = { STARTED: "Started", COMPLETED: "Completed", FAILED: "Failed", SUSPENDED: "Suspended", STOPPED: "Stopped", RESUMED: "Resumed" };
  // Step statuses in the Step Summary (Monitor 12.1, About process instance step statuses).
  const STEP = { STARTED: "Started", WAITING: "Waiting", COMPLETED: "Completed", FAILED: "Failed", UNSATISFIED: "Unsatisfied Join" };
  // Task statuses (Task Engine 12.1, task status life cycle). Not simulated: New, Scheduled, Suspended, Error.
  const TASK = { ACTIVE: "Active", COMPLETED: "Completed", CANCELED: "Canceled", EXPIRED: "Expired" };
  // Process model logging levels, named as Monitor names them (Monitor 12.1, About process model logging levels).
  const LEVELS = [
    { n: 1, name: "None" },
    { n: 2, name: "Errors only" },
    { n: 3, name: "Process only" },
    { n: 4, name: "Process and start events" },
    { n: 5, name: "Process and all events, activities, and looped activities" }
  ];
  const running = (inst) => inst.status === ST.STARTED || inst.status === ST.RESUMED;
  // A parallel gateway joins with AND and an exclusive gateway with OR; any other step uses its Join type.
  const joinOf = (step) => (step.type === "and" ? "AND" : step.type === "xor" ? "OR" : step.join === "AND" ? "AND" : "OR");
  const HOUR = 3600000, DAY = 24 * HOUR;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const OPS = ["=", "!=", "<", "<=", ">", ">="];

  function coerce(v) {
    if (v === true || v === false) return v;
    if (v == null) return null;
    const s = String(v).trim();
    if (s === "true") return true;
    if (s === "false") return false;
    if (s !== "" && !isNaN(Number(s))) return Number(s);
    return s;
  }
  function test(cond, data) {
    if (!cond || !cond.field) return true;
    const a = coerce(data[cond.field]), b = coerce(cond.value);
    if (a === null) return false; // a condition on a field that is not in the pipeline is false (Process Engine 12.1, expression evaluation)
    switch (cond.op) {
      case "=": return a === b;
      case "!=": return a !== b;
      case "<": return a < b;
      case "<=": return a <= b;
      case ">": return a > b;
      case ">=": return a >= b;
      default: return false;
    }
  }

  // ---------- decision tables (facts rules.03, rules-in-practice.04) ----------
  // Each row is one rule; a row applies when it is In Effect and every non-empty condition cell is true.
  // Every row that applies fires, top to bottom, and a later row's result overwrites an earlier one.
  function evalTable(table, data) {
    const outputs = {}, fired = [];
    table.rows.forEach((row, i) => {
      if (!row.inEffect) return;
      const ok = table.conditions.every((c) => {
        const cell = row.when[c.field];
        return !cell || cell.value === "" || cell.value == null || test({ field: c.field, op: cell.op, value: cell.value }, data);
      });
      if (!ok) return;
      fired.push(i + 1);
      table.results.forEach((r) => { if (row.then[r.field] !== "" && row.then[r.field] != null) outputs[r.field] = coerce(row.then[r.field]); });
    });
    return { outputs, fired };
  }

  // ---------- model validation: the Problems a build reports ----------
  function validate(def, state, lib) {
    const P = [], steps = def.steps, tx = def.transitions;
    const err = (stepId, en, zh) => P.push({ level: "error", stepId: stepId || null, msg: { en, zh } });
    const warn = (stepId, en, zh) => P.push({ level: "warning", stepId: stepId || null, msg: { en, zh } });
    const byId = {}; steps.forEach((s) => { byId[s.id] = s; });
    const name = (s) => (s.label && s.label.en) || s.id;
    const nameZh = (s) => (s.label && (s.label.zh || s.label.en)) || s.id;
    if (!def.version || !String(def.version).trim()) err(null, "The process has no Version value.", "流程没有填 Version（版本）。");
    else if (String(def.version).length > 50) err(null, "The Version value is longer than 50 characters.", "Version（版本）超过 50 个字符。");
    const starts = steps.filter((s) => s.type === "start"), ends = steps.filter((s) => s.type === "end");
    if (starts.length !== 1) err(null, "The process needs exactly one start event.", "流程必须有且只有一个开始事件。");
    if (!ends.length) err(null, "The process needs at least one end event.", "流程至少需要一个结束事件。");
    tx.forEach((t) => {
      if (!byId[t.from] || !byId[t.to]) err(null, "A transition points to a step that does not exist.", "有一条连线指向不存在的步骤。");
    });
    steps.forEach((s) => {
      const ins = tx.filter((t) => t.to === s.id), outs = tx.filter((t) => t.from === s.id);
      const normal = outs;
      if (s.type !== "start" && !ins.length) err(s.id, `"${name(s)}" has no incoming transition, so it can never run.`, `「${nameZh(s)}」没有进入的连线，永远不会运行。`);
      if (s.type === "start" && ins.length) err(s.id, "A start event cannot have an incoming transition.", "开始事件不能有进入的连线。");
      if (s.type !== "end" && !normal.length) err(s.id, `"${name(s)}" has no outgoing transition.`, `「${nameZh(s)}」没有离开的连线。`);
      if (s.type === "end" && outs.length) err(s.id, "An end event cannot have an outgoing transition.", "结束事件不能有离开的连线。");
      if (s.type === "service") {
        if (!s.service) err(s.id, `Service task "${name(s)}" has no service to invoke.`, `服务任务「${nameZh(s)}」没有指定要调用的服务。`);
        else if (lib && !lib.services[s.service]) err(s.id, `Service ${s.service} does not exist on the server.`, `服务器上没有服务 ${s.service}。`);
      }
      if (s.type === "rule") {
        if (!s.rule) err(s.id, `Rule task "${name(s)}" has no rule set.`, `规则任务「${nameZh(s)}」没有指定规则集。`);
        else if (state && !state.rules[s.rule]) err(s.id, `Rule set ${s.rule} does not exist.`, `规则集 ${s.rule} 不存在。`);
      }
      if (s.type === "user" && !s.role) err(s.id, `User task "${name(s)}" is not assigned to a role.`, `用户任务「${nameZh(s)}」没有分配给任何角色。`);
      if (s.type === "xor") {
        if (normal.length < 2) warn(s.id, `Exclusive gateway "${name(s)}" has only one way out.`, `排他网关「${nameZh(s)}」只有一条出路。`);
        if (!normal.some((t) => t.else)) warn(s.id, `Exclusive gateway "${name(s)}" has no Default transition. If no condition is true at run time, a run-time exception occurs.`, `排他网关「${nameZh(s)}」没有 Default 连线。运行时如果没有条件成立，会发生运行时异常。`);
        if (normal.filter((t) => t.else).length > 1) err(s.id, `Exclusive gateway "${name(s)}" has more than one Default transition.`, `排他网关「${nameZh(s)}」有不止一条 Default 连线。`);
      }
    });
    // Loops: this sandbox waits for every input of a join (the synchronized OR), which a loop would block.
    const seen = {}, stack = {};
    let loop = false;
    (function walk(id) {
      if (stack[id]) { loop = true; return; }
      if (seen[id]) return;
      seen[id] = stack[id] = true;
      tx.filter((t) => t.from === id).forEach((t) => walk(t.to));
      stack[id] = false;
    })(starts[0] ? starts[0].id : null);
    if (loop) err(null, "The model has a loop. Loops are not supported in this sandbox.", "模型里有循环。这个沙盒不支持循环。");
    if (starts[0]) steps.forEach((s) => { if (!seen[s.id] && tx.some((t) => t.to === s.id)) warn(s.id, `"${name(s)}" cannot be reached from the start event.`, `从开始事件走不到「${nameZh(s)}」。`); });
    return P;
  }

  function create(lib) {
    const users = lib.users, userById = {};
    users.forEach((u) => { userById[u.id] = u; });
    const can = (userId, privilege) => !!(userById[userId] && userById[userId].privileges.indexOf(privilege) >= 0);
    const members = (role) => users.filter((u) => u.roles.indexOf(role) >= 0).map((u) => u.id);

    function log(state, level, en, zh) { state.log.unshift({ at: state.now, level, msg: { en, zh: zh || en } }); if (state.log.length > 200) state.log.length = 200; }

    // ---------- state ----------
    function newState() {
      const s = { v: 2, now: lib.startClock, seq: { inst: 1000, task: 100, build: 0 }, user: users[0].id,
        models: {}, defs: {}, rules: {}, services: {}, instances: [], tasks: [], log: [], restarts: 0,
        // stats: things that happened (the missions read them); flags: things the reader looked at (the UI sets them)
        stats: { notEnabled: 0, notEnabledSeq: 0, disabled: 0, restartKept: 0, restartLost: 0 }, flags: {}, missions: {} };
      Object.keys(lib.services).forEach((n) => { s.services[n] = { fail: false, calls: 0 }; });
      lib.seed.rules.forEach((r) => { s.rules[r.id] = { id: r.id, draft: clone(r), deployed: null, deployedAt: null, deploys: 0 }; hotDeploy(s, r.id, null, true); });
      lib.seed.models.forEach((m) => { s.models[m.id] = { id: m.id, draft: clone(m), versions: {}, enabled: null }; buildAndUpload(s, m.id, { enable: true, quiet: true }); });
      log(s, "info", "Server started. Process Engine and Rules Engine are running.", "服务器已启动。Process Engine 和 Rules Engine 正在运行。");
      return s;
    }

    // ---------- Designer: Build and upload for execution ----------
    // A build is not enabled automatically (Process Engine 12.1, About enabling processes). The draft's
    // Minimum Logging Level becomes the model version's logging level in Monitor at generation time.
    function buildAndUpload(state, modelId, opts) {
      opts = opts || {};
      const m = state.models[modelId];
      const problems = validate(m.draft, state, lib);
      if (problems.some((p) => p.level === "error")) return { ok: false, problems };
      const ver = String(m.draft.version).trim();
      const key = modelId + "@" + ver + "#" + (++state.seq.build);
      const def = clone(m.draft);
      def.level = def.logging;
      state.defs[key] = def;
      const isNew = !m.versions[ver];
      m.versions[ver] = { version: ver, defKey: key, builtAt: state.now, used: !isNew && m.versions[ver].used };
      if (opts.enable) m.enabled = ver;
      if (!opts.quiet) log(state, "info",
        `Designer: built and uploaded ${modelId} version ${ver} for execution${isNew ? "" : " (replaced the earlier build)"}. ${m.enabled === ver ? "It is enabled for execution." : "It is not enabled for execution."}`,
        `Designer：已生成并上传 ${modelId} 版本 ${ver} 供执行${isNew ? "" : "（替换了之前的生成结果）"}。${m.enabled === ver ? "该版本已启用执行。" : "该版本未启用执行。"}`);
      return { ok: true, problems, version: ver, enabled: m.enabled === ver, isNew };
    }

    // Only one version of a process model can be enabled at any time (Monitor 12.1).
    // userId null = Designer's "enable after build" prompt; otherwise the Business Processes page, which needs a privilege.
    function setEnabled(state, modelId, version, userId) {
      const m = state.models[modelId];
      if (userId && !can(userId, "admin.processes")) return { ok: false, code: "NO_PRIVILEGE" };
      if (version != null && !m.versions[version]) return { ok: false, code: "NO_VERSION" };
      m.enabled = version;
      if (version == null) state.stats.disabled++;
      log(state, "info", version == null ? `${modelId}: no version is enabled for execution.` : `${modelId}: version ${version} is enabled for execution.`,
        version == null ? `${modelId}：没有任何版本启用执行。` : `${modelId}：版本 ${version} 已启用执行。`);
      return { ok: true };
    }
    // Monitor: the logging level of a model version. It cannot go below the Minimum Logging Level set in Designer.
    function setLogging(state, modelId, version, level, userId) {
      const m = state.models[modelId];
      if (userId && !can(userId, "admin.processes")) return { ok: false, code: "NO_PRIVILEGE" };
      if (!m.versions[version]) return { ok: false, code: "NO_VERSION" };
      level = Number(level);
      if (!(level >= 1 && level <= 5)) return { ok: false, code: "BAD_LEVEL" };
      const def = state.defs[m.versions[version].defKey];
      if (level < def.logging) return { ok: false, code: "BELOW_MINIMUM", minimum: def.logging };
      def.level = level;
      log(state, "info", `${modelId} version ${version}: logging level set to ${level} - ${LEVELS[level - 1].name}. Instances that start from now on use it.`,
        `${modelId} 版本 ${version}：日志级别设为 ${level} - ${LEVELS[level - 1].name}。此后启动的实例使用这个级别。`);
      return { ok: true };
    }
    const defOf = (state, inst) => state.defs[inst.defKey];

    // ---------- a start document arrives ----------
    // The Process Engine starts the process only if a version of the model is enabled.
    function publish(state, modelId, doc, userId) {
      const m = state.models[modelId];
      if (!m.enabled) {
        log(state, "warn", `A ${modelId} document arrived, but no version of the model is enabled for execution. The Process Engine started no process instance.`,
          `收到一份 ${modelId} 文档，但该模型没有任何版本启用执行。Process Engine 没有启动流程实例。`);
        state.stats.notEnabled++; state.stats.notEnabledSeq = state.seq.inst;
        return { ok: false, code: "NOT_ENABLED" };
      }
      const v = m.versions[m.enabled], def = state.defs[v.defKey];
      v.used = true;
      const inst = { id: String(++state.seq.inst), modelId, version: v.version, defKey: v.defKey, status: ST.STARTED,
        started: state.now, updated: state.now, ended: null, by: userId || null, logging: def.level, iteration: 1,
        pipeline: clone(doc || {}), st: {}, tx: {}, iter: {}, rows: [], actions: [], error: null, lost: false, resubmits: 0 };
      state.instances.unshift(inst);
      if (state.instances.length > 150) state.instances.length = 150;
      log(state, "info", `Process Engine: started ${modelId} version ${v.version} as instance ${inst.id}.`, `Process Engine：已启动 ${modelId} 版本 ${v.version}，实例 ${inst.id}。`);
      settle(state, inst);
      return { ok: true, id: inst.id, instance: inst, def };
    }

    // ---------- execution ----------
    function openRow(state, inst, step) {
      inst.iter[step.id] = (inst.iter[step.id] || 0) + 1;
      const row = { stepId: step.id, iteration: inst.iter[step.id], status: STEP.STARTED, started: state.now, ended: null, pipeline: clone(inst.pipeline), error: null, note: null, taskId: null };
      inst.rows.push(row);
      return row;
    }
    const lastRow = (inst, stepId) => { for (let i = inst.rows.length - 1; i >= 0; i--) if (inst.rows[i].stepId === stepId) return inst.rows[i]; return null; };

    // Decide the outgoing transitions of a step that has finished (Process Engine 12.1, step transition behavior).
    function leave(inst, def, step) {
      const outs = def.transitions.filter((t) => t.from === step.id);
      const isIf = (t) => !t.else && t.cond && t.cond.field;
      if (step.type === "xor") {
        // Exclusive gateway: only one path is taken; the Default path when no condition is true; otherwise a run-time exception.
        // The real engine picks at random when several conditions are true; this sandbox takes the first.
        let chosen = outs.find((t) => !t.else && (!isIf(t) || test(t.cond, inst.pipeline)));
        if (!chosen) chosen = outs.find((t) => t.else);
        if (!chosen) throw new Error("No transition condition is true and the gateway has no Default transition.");
        outs.forEach((t) => { inst.tx[t.id] = t === chosen; });
        return;
      }
      // Any other step: transitions without a condition are taken, every If Condition that is true is taken,
      // and the Default transition is taken when no If Condition matched.
      const ifs = outs.filter(isIf), anyIf = ifs.some((t) => test(t.cond, inst.pipeline));
      outs.forEach((t) => { inst.tx[t.id] = t.else ? (ifs.length ? !anyIf : true) : isIf(t) ? test(t.cond, inst.pipeline) : true; });
    }

    // A failed step fails the process, but only once the other tracks have reached a logical conclusion
    // (Process Engine 12.1, step failure behavior, version 9.7 and later). Its own path goes dead.
    function fail(state, inst, def, step, row, message) {
      row.status = STEP.FAILED; row.ended = state.now; row.error = message;
      inst.st[step.id] = "failed";
      def.transitions.filter((t) => t.from === step.id).forEach((t) => { inst.tx[t.id] = false; });
      log(state, "error", `Instance ${inst.id}: step "${step.label.en}" failed: ${message}`, `实例 ${inst.id}：步骤「${step.label.zh || step.label.en}」失败：${message}`);
    }
    const firstError = (inst, def) => {
      const s = def.steps.find((x) => inst.st[x.id] === "failed");
      return s ? { stepId: s.id, message: (lastRow(inst, s.id) || {}).error || "" } : null;
    };

    function execute(state, inst, def, step) {
      const row = openRow(state, inst, step);
      try {
        if (step.type === "service") {
          const svc = lib.services[step.service], flag = state.services[step.service];
          if (!svc) throw new Error(`Service ${step.service} does not exist.`);
          flag.calls++;
          if (flag.fail) throw new Error(`${step.service}: ${svc.failMessage || "the service threw an exception"}`);
          Object.assign(inst.pipeline, svc.run(inst.pipeline, { instId: inst.id, now: state.now }) || {});
        } else if (step.type === "rule") {
          const r = state.rules[step.rule];
          if (!r || !r.deployed) throw new Error(`Rule set ${step.rule} is not deployed to the Rules Engine.`);
          const res = evalTable(r.deployed, inst.pipeline);
          Object.assign(inst.pipeline, res.outputs);
          row.note = res.fired.length ? "Rules fired: " + res.fired.join(", ") + " (deployment " + r.deploys + ")" : "No rule fired (deployment " + r.deploys + ")";
        } else if (step.type === "user") {
          const task = { id: "T" + (++state.seq.task), instId: inst.id, stepId: step.id, name: clone(step.label), role: step.role,
            status: TASK.ACTIVE, assignedTo: members(step.role), acceptedBy: null, created: state.now, priority: step.priority || "none",
            expires: Number(step.expireHours) > 0 ? state.now + Number(step.expireHours) * HOUR : null,
            data: clone(inst.pipeline), result: null,
            audit: [{ at: state.now, by: "Process Engine", op: "Queued" }] };
          state.tasks.unshift(task);
          if (state.tasks.length > 200) state.tasks.length = 200;
          row.status = STEP.WAITING; row.taskId = task.id;
          inst.st[step.id] = "waiting";
          return;
        }
        leave(inst, def, step);
        row.status = STEP.COMPLETED; row.ended = state.now;
        inst.st[step.id] = "done";
      } catch (e) {
        fail(state, inst, def, step, row, e.message);
      }
    }

    // Run every step whose inputs are decided. A join waits until each incoming transition is true or
    // false; an input that can no longer arrive (a dead path) counts as false. AND needs every input
    // true, OR needs one (Process Engine 12.1, About joins; knowledge fact process-design.02).
    function settle(state, inst) {
      const def = defOf(state, inst);
      let progress = true;
      while (progress && running(inst) && !inst.lost) {
        progress = false;
        for (let i = 0; i < def.steps.length; i++) {
          const step = def.steps[i];
          if (inst.st[step.id]) continue;
          const ins = def.transitions.filter((t) => t.to === step.id);
          if (ins.some((t) => inst.tx[t.id] === undefined)) continue;
          const trues = ins.filter((t) => inst.tx[t.id] === true).length;
          const run = step.type === "start" ? true : joinOf(step) === "AND" ? trues === ins.length : trues > 0;
          progress = true;
          if (run) { execute(state, inst, def, step); continue; }
          inst.st[step.id] = "dead";
          def.transitions.filter((t) => t.from === step.id).forEach((t) => { inst.tx[t.id] = false; });
          if (trues > 0) { const row = openRow(state, inst, step); row.status = STEP.UNSATISFIED; row.ended = state.now; row.note = `${trues} of ${ins.length} inputs arrived`; }
        }
      }
      if (running(inst) && !inst.lost && def.steps.every((s) => inst.st[s.id] && inst.st[s.id] !== "waiting")) {
        inst.error = firstError(inst, def);
        inst.status = inst.error ? ST.FAILED : ST.COMPLETED; inst.ended = state.now;
        log(state, inst.error ? "error" : "info", `Instance ${inst.id} ${inst.error ? "failed" : "completed"}.`, `实例 ${inst.id} ${inst.error ? "失败" : "已完成"}。`);
      }
      inst.updated = state.now;
    }

    // ---------- Task Engine and My Inbox ----------
    const taskById = (state, id) => state.tasks.find((t) => t.id === id);
    const instById = (state, id) => state.instances.find((x) => x.id === id);
    // Only Active tasks appear in inboxes. A task assigned to a role is in the inbox of every member, and by
    // default stays there after a colleague accepts it (hiding it takes a task filter rule).
    function inbox(state, userId) { return state.tasks.filter((t) => t.status === TASK.ACTIVE && t.assignedTo.indexOf(userId) >= 0); }
    function audit(state, task, by, op, detail) { task.audit.push({ at: state.now, by: by ? userById[by].name : "Task Engine", op, detail: detail || null }); }
    function taskGuard(state, taskId, userId) {
      const t = taskById(state, taskId);
      if (!t) return { ok: false, code: "NO_TASK" };
      if (t.status !== TASK.ACTIVE) return { ok: false, code: "NOT_ACTIVE" };
      if (t.assignedTo.indexOf(userId) < 0) return { ok: false, code: "NOT_ASSIGNED" };
      return { ok: true, task: t };
    }
    // By default a task can be accepted by only one user at a time.
    function accept(state, taskId, userId) {
      const g = taskGuard(state, taskId, userId); if (!g.ok) return g;
      if (g.task.acceptedBy && g.task.acceptedBy !== userId) return { ok: false, code: "ACCEPTED_BY_OTHER", by: userById[g.task.acceptedBy].name };
      g.task.acceptedBy = userId; audit(state, g.task, userId, "Accepted");
      return { ok: true };
    }
    function release(state, taskId, userId) {
      const g = taskGuard(state, taskId, userId); if (!g.ok) return g;
      if (g.task.acceptedBy !== userId) return { ok: false, code: "NOT_ACCEPTED" };
      g.task.acceptedBy = null; audit(state, g.task, userId, "Released");
      return { ok: true };
    }
    // Tasks can be delegated only to individual users.
    function delegate(state, taskId, userId, toUserId) {
      const g = taskGuard(state, taskId, userId); if (!g.ok) return g;
      if (!userById[toUserId]) return { ok: false, code: "NO_USER" };
      g.task.assignedTo = [toUserId]; g.task.acceptedBy = null;
      audit(state, g.task, userId, "Delegated", "to " + userById[toUserId].name);
      return { ok: true };
    }
    // Submit: update the task's data without completing it (the status does not change).
    function submit(state, taskId, userId, data) {
      const g = taskGuard(state, taskId, userId); if (!g.ok) return g;
      if (g.task.acceptedBy !== userId) return { ok: false, code: "NOT_ACCEPTED" };
      Object.assign(g.task.data, clone(data || {})); audit(state, g.task, userId, "Submitted");
      return { ok: true };
    }
    // When a task is Completed (or Expired), its business data is delivered to the process and the process
    // continues; the task status is an output of the task step that a transition can test.
    function taskDone(state, t, status, data) {
      const inst = instById(state, t.instId);
      if (!inst || inst.lost || (!running(inst) && inst.status !== ST.SUSPENDED)) return { ok: true, orphan: true };
      const def = defOf(state, inst), step = def.steps.find((s) => s.id === t.stepId), row = lastRow(inst, t.stepId);
      if (!step || inst.st[step.id] !== "waiting") return { ok: true, orphan: true };
      Object.assign(inst.pipeline, data || {}, { taskStatus: status });
      try {
        leave(inst, def, step);
        row.status = STEP.COMPLETED; row.ended = state.now; row.note = "Task " + t.id + " " + status + (t.completedBy ? " by " + userById[t.completedBy].name : "");
        inst.st[step.id] = "done";
      } catch (e) { fail(state, inst, def, step, row, e.message); }
      settle(state, inst); // does nothing while the instance is suspended; Resume picks it up
      return { ok: true };
    }
    function complete(state, taskId, userId, data) {
      const g = taskGuard(state, taskId, userId); if (!g.ok) return g;
      const t = g.task;
      if (t.acceptedBy !== userId) return { ok: false, code: "NOT_ACCEPTED" };
      t.status = TASK.COMPLETED; t.result = clone(data || {}); t.completedBy = userId; t.ended = state.now;
      Object.assign(t.data, t.result);
      audit(state, t, userId, "Completed");
      return taskDone(state, t, TASK.COMPLETED, t.result);
    }

    // ---------- the sandbox clock: task expiry ----------
    // When a task's expire date is reached, the Task Engine sets the task to Expired (fact tasks.07).
    function nextDue(state, until) {
      let best = null;
      state.tasks.forEach((t) => {
        if (t.status !== TASK.ACTIVE || t.expires == null || t.expires > until) return;
        const inst = instById(state, t.instId);
        if (!inst || inst.lost || !running(inst)) return;
        if (!best || t.expires < best.expires) best = t;
      });
      return best;
    }
    function fireDue(state, until) {
      let fired = 0;
      for (let guard = 0; guard < 500; guard++) {
        const t = nextDue(state, until);
        if (!t) break;
        state.now = Math.max(state.now, t.expires);
        t.status = TASK.EXPIRED; t.ended = state.now; audit(state, t, null, "Expired", "expire date reached");
        log(state, "warn", `Task Engine: task ${t.id} expired. Instance ${t.instId} continues with task status Expired.`, `Task Engine：任务 ${t.id} 已过期。实例 ${t.instId} 带着任务状态 Expired 继续运行。`);
        taskDone(state, t, TASK.EXPIRED, null);
        fired++;
      }
      return fired;
    }
    function advance(state, ms) {
      const target = state.now + ms;
      const fired = fireDue(state, target);
      state.now = target;
      return { fired };
    }

    // ---------- Business Rules: Hot Deploy ----------
    function hotDeploy(state, ruleId, userId, quiet) {
      const r = state.rules[ruleId];
      r.deployed = clone(r.draft); r.deployedAt = state.now; r.deploys++;
      if (!quiet) log(state, "info", `Business Rules: hot deployed rule project ${r.draft.project} (deployment ${r.deploys}) to the Rules Engine.`, `Business Rules：已把规则项目 ${r.draft.project} 热部署到 Rules Engine（第 ${r.deploys} 次部署）。`);
      return { ok: true, deploys: r.deploys };
    }
    const ruleDirty = (state, ruleId) => JSON.stringify(state.rules[ruleId].draft) !== JSON.stringify(state.rules[ruleId].deployed);

    // ---------- Monitor actions ----------
    function control(state, inst, action, userId, stepId) {
      inst.actions.push({ at: state.now, action, stepId: stepId || null, user: userById[userId].name, iteration: inst.iteration });
      inst.updated = state.now;
    }
    function guard(state, instId, userId, privilege, refused) {
      const inst = instById(state, instId);
      if (!inst) return { ok: false, code: "NO_INSTANCE" };
      if (!can(userId, privilege)) return { ok: false, code: "NO_PRIVILEGE" };
      if (inst.lost) return { ok: false, code: "LOST" };
      if (refused.indexOf(inst.status) >= 0) return { ok: false, code: "WRONG_STATUS" };
      return { ok: true, inst };
    }
    // You can pause any instance except Completed, Failed or Suspended (and, here, Stopped).
    function suspend(state, instId, userId) {
      const g = guard(state, instId, userId, "monitor.control", [ST.COMPLETED, ST.FAILED, ST.SUSPENDED, ST.STOPPED]); if (!g.ok) return g;
      g.inst.status = ST.SUSPENDED; control(state, g.inst, "suspend", userId);
      log(state, "info", `Monitor: instance ${instId} suspended by ${userById[userId].name}.`, `Monitor：${userById[userId].name} 挂起了实例 ${instId}。`);
      return { ok: true };
    }
    // Resume works only on a Suspended instance; its status then reads Resumed.
    function resume(state, instId, userId) {
      const g = guard(state, instId, userId, "monitor.control", [ST.COMPLETED, ST.FAILED, ST.STARTED, ST.RESUMED, ST.STOPPED]); if (!g.ok) return g;
      g.inst.status = ST.RESUMED; control(state, g.inst, "resume", userId);
      log(state, "info", `Monitor: instance ${instId} resumed by ${userById[userId].name}.`, `Monitor：${userById[userId].name} 恢复了实例 ${instId}。`);
      settle(state, g.inst);
      fireDue(state, state.now);
      return { ok: true };
    }
    // You can stop any instance except Completed, Failed or Stopped. Stop is permanent.
    function stop(state, instId, userId) {
      const g = guard(state, instId, userId, "monitor.control", [ST.COMPLETED, ST.FAILED, ST.STOPPED]); if (!g.ok) return g;
      g.inst.status = ST.STOPPED; g.inst.ended = state.now; control(state, g.inst, "stop", userId);
      state.tasks.forEach((t) => { if (t.instId === instId && t.status === TASK.ACTIVE) { t.status = TASK.CANCELED; t.ended = state.now; audit(state, t, null, "Canceled", "process instance stopped"); } });
      log(state, "info", `Monitor: instance ${instId} stopped by ${userById[userId].name}.`, `Monitor：${userById[userId].name} 停止了实例 ${instId}。`);
      return { ok: true };
    }
    // Which steps of an instance can be resubmitted. A failed step is automatically enabled for
    // resubmission and its pipeline is logged from level 2 up. A step of a Completed instance must have been
    // enabled for resubmission before the instance started, and its input pipeline must have been logged (level 5).
    function resubmittable(state, inst) {
      const def = defOf(state, inst), out = [];
      if (inst.lost || inst.logging < 2 || (inst.status !== ST.FAILED && inst.status !== ST.COMPLETED)) return out;
      def.steps.forEach((s) => {
        const row = lastRow(inst, s.id);
        if (!row || s.type === "start" || s.type === "end") return;
        if (inst.st[s.id] === "failed") out.push(s.id);
        else if (inst.logging >= 5 && row.status === STEP.COMPLETED && s.resubmit) out.push(s.id);
      });
      return out;
    }
    function resubmit(state, instId, stepId, pipeline, userId) {
      const inst = instById(state, instId);
      if (!inst) return { ok: false, code: "NO_INSTANCE" };
      if (!can(userId, "monitor.resubmit")) return { ok: false, code: "NO_PRIVILEGE" };
      if (pipeline && !can(userId, "monitor.modify")) return { ok: false, code: "NO_PRIVILEGE_MODIFY" };
      if (inst.lost) return { ok: false, code: "LOST" };
      if (resubmittable(state, inst).indexOf(stepId) < 0) return { ok: false, code: "NOT_RESUBMITTABLE" };
      const def = defOf(state, inst), row = lastRow(inst, stepId);
      // Run again from this step: it and everything downstream of it is undone; other tracks keep their results.
      const down = {};
      (function walk(id) { if (down[id]) return; down[id] = true; def.transitions.filter((t) => t.from === id).forEach((t) => walk(t.to)); })(stepId);
      Object.keys(down).forEach((id) => {
        delete inst.st[id];
        def.transitions.filter((t) => t.from === id).forEach((t) => { delete inst.tx[t.id]; });
      });
      state.tasks.forEach((t) => { if (t.instId === instId && down[t.stepId] && t.status === TASK.ACTIVE) { t.status = TASK.CANCELED; t.ended = state.now; audit(state, t, null, "Canceled", "step resubmitted"); } });
      // The pipeline of the original iteration is left unchanged; an edited pipeline belongs to the new iteration.
      inst.pipeline = clone(pipeline || row.pipeline);
      inst.status = ST.STARTED; inst.ended = null; inst.error = null; inst.resubmits++; inst.iteration++;
      control(state, inst, pipeline ? "resubmit (pipeline edited)" : "resubmit", userId, stepId);
      const name = def.steps.find((s) => s.id === stepId).label;
      log(state, "info", `Monitor: instance ${instId} resubmitted from "${name.en}" by ${userById[userId].name}.`, `Monitor：${userById[userId].name} 从「${name.zh || name.en}」重新提交了实例 ${instId}。`);
      settle(state, inst);
      return { ok: true };
    }

    // What Monitor can show for an instance depends on the logging level it ran with:
    // 1 nothing; 2 status and the failed step, only when a step failed; 3 status (plus failed steps);
    // 4 also the start step; 5 every step.
    function view(state, inst) {
      const def = defOf(state, inst), level = inst.logging;
      const typeOf = (r) => { const s = def.steps.find((x) => x.id === r.stepId); return s ? s.type : ""; };
      const failedRows = inst.rows.filter((r) => r.status === STEP.FAILED);
      let visible = level > 1, rows = [];
      if (level === 2) { visible = failedRows.length > 0; rows = failedRows; }
      else if (level === 3) rows = failedRows;
      else if (level === 4) rows = inst.rows.filter((r) => r.status === STEP.FAILED || typeOf(r) === "start");
      else if (level >= 5) rows = inst.rows;
      return { visible, level, status: inst.status, rows, full: level >= 5, stale: !!inst.lost };
    }

    // ---------- server: services that can fail, and a restart ----------
    function setServiceFail(state, name, on) {
      state.services[name].fail = !!on;
      log(state, on ? "warn" : "info", `Server: service ${name} ${on ? "now throws an exception when it is invoked" : "works again"}.`, `服务器：服务 ${name} ${on ? "现在一被调用就抛出异常" : "已恢复正常"}。`);
      return { ok: true };
    }
    // Restart while instances are running. With Volatile Tracking off (the default) process status is stored
    // in the Process Engine database, so instances carry on. With it on, status is kept in memory and is lost.
    function restart(state) {
      state.restarts++;
      let kept = 0, lost = 0;
      state.instances.forEach((inst) => {
        if (inst.lost || (!running(inst) && inst.status !== ST.SUSPENDED)) return;
        const def = defOf(state, inst);
        if (def.qos.volatileTracking) {
          inst.lost = true; lost++;
          state.tasks.forEach((t) => { if (t.instId === inst.id && t.status === TASK.ACTIVE) audit(state, t, null, "Orphaned", "process status was lost in a server restart"); });
        } else kept++;
      });
      state.stats.restartKept += kept; state.stats.restartLost += lost;
      log(state, lost ? "error" : "info",
        `Server restarted. ${kept} running instance(s) recovered from the Process Engine database.${lost ? ` ${lost} instance(s) with Volatile Tracking lost their status and will not continue.` : ""}`,
        `服务器已重启。${kept} 个运行中的实例从 Process Engine 数据库恢复。${lost ? `${lost} 个开启了 Volatile Tracking 的实例丢失了状态，不会继续运行。` : ""}`);
      return { ok: true, kept, lost };
    }

    return { newState, validate: (def, state) => validate(def, state, lib), buildAndUpload, setEnabled, setLogging, publish, settle,
      inbox, accept, release, delegate, submit, complete, advance, hotDeploy, ruleDirty, suspend, resume, stop, resubmittable, resubmit,
      view, setServiceFail, restart, can, members, defOf, taskById, instById, lastRow, userById, log };
  }

  return { create, evalTable, validate, test, coerce, clone, running, joinOf, ST, STEP, TASK, LEVELS, OPS, HOUR, DAY };
});
