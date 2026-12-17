// BPM Sandbox data (sandbox.html): the cast, the services on the pretend server, the sample process
// "Purchase request", its decision table, and the missions. Everything is bilingual ({ en, zh }).
// The engine (js/sandbox/engine.js) reads it; the UI (js/sandbox/app.js) shows it. No customer data.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SBX_DATA = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const B = (en, zh) => ({ en, zh });

  // ---------- who uses the system ----------
  // Privileges follow the idea in fact monitor.05: an administrator grants each action separately.
  const users = [
    { id: "mia", name: "Mia", title: B("Buyer (requester)", "采购员（申请人）"), roles: ["Employees"], privileges: [] },
    { id: "sam", name: "Sam", title: B("Manager", "经理"), roles: ["Managers"], privileges: [] },
    { id: "dana", name: "Dana", title: B("Director", "总监"), roles: ["Directors"], privileges: [] },
    { id: "priya", name: "Priya", title: B("Business analyst, owns the rule", "业务分析师，负责规则"), roles: ["Rule Authors"], privileges: ["rules.edit", "rules.deploy"] },
    { id: "leo", name: "Leo", title: B("Developer", "开发人员"), roles: ["Developers"], privileges: ["designer.build", "rules.edit", "rules.deploy", "monitor.resubmit"] },
    { id: "omar", name: "Omar", title: B("Operations (administrator)", "运维（管理员）"), roles: ["Administrators"], privileges: ["monitor.control", "monitor.resubmit", "monitor.modify", "admin.processes", "server.admin"] }
  ];
  const privileges = {
    "designer.build": B("Designer in Process Developer mode: Build and upload for execution", "Process Developer 模式的 Designer：Build and upload for execution"),
    "rules.edit": B("Business Rules: edit decision tables", "Business Rules：编辑决策表"),
    "rules.deploy": B("Business Rules: Hot Deploy", "Business Rules：Hot Deploy"),
    "monitor.control": B("Business Monitoring > Processes > Stop, Suspend, Resume", "Business Monitoring > Processes > Stop, Suspend, Resume"),
    "monitor.resubmit": B("Business Monitoring > Resubmit", "Business Monitoring > Resubmit"),
    "monitor.modify": B("Business Monitoring > Modify and Resubmit", "Business Monitoring > Modify and Resubmit"),
    "admin.processes": B("Business Processes: enable or disable a model version, change its logging level", "Business Processes：启用或停用模型版本、修改日志级别"),
    "server.admin": B("Integration Server Administrator", "Integration Server Administrator")
  };
  const roles = {
    Employees: B("Employees", "员工"), Managers: B("Managers", "经理"), Directors: B("Directors", "总监"),
    "Rule Authors": B("Rule Authors", "规则作者"), Developers: B("Developers", "开发人员"), Administrators: B("Administrators", "管理员")
  };

  // ---------- services on the pretend Integration Server ----------
  const services = {
    "finance.budget:check": {
      desc: B("Checks the budget. Sets budgetOk to true when the amount is 10,000 or less.", "检查预算。金额不超过 10,000 时把 budgetOk 设为 true。"),
      failMessage: "Finance system did not answer (connection timed out)",
      run: (p) => ({ budgetOk: Number(p.amount) <= 10000 })
    },
    "procurement.po:create": {
      desc: B("Creates a purchase order in the procurement system and returns its number.", "在采购系统里创建采购订单，并返回订单号。"),
      failMessage: "Procurement system is down (HTTP 503)",
      run: (p, ctx) => ({ poNumber: "PO-" + ctx.instId })
    },
    "notify.email:send": {
      desc: B("Sends an e-mail to the requester.", "给申请人发一封电子邮件。"),
      failMessage: "Mail server refused the connection",
      run: () => ({ notified: true })
    }
  };

  // ---------- the decision table ----------
  const approvalPolicy = {
    id: "ApprovalPolicy", name: B("Approval policy", "审批政策"), project: "PurchaseRules",
    conditions: [
      { field: "amount", label: B("amount", "amount（金额）"), type: "number" },
      { field: "budgetOk", label: B("budgetOk", "budgetOk（预算充足）"), type: "boolean" }
    ],
    results: [{ field: "route", label: B("route", "route（走向）"), options: ["auto", "manager"] }],
    rows: [
      { inEffect: true, when: { amount: { op: "<=", value: "500" }, budgetOk: { op: "=", value: "true" } }, then: { route: "auto" } },
      { inEffect: true, when: { amount: { op: ">", value: "500" }, budgetOk: { op: "=", value: "" } }, then: { route: "manager" } },
      { inEffect: true, when: { amount: { op: "=", value: "" }, budgetOk: { op: "=", value: "false" } }, then: { route: "manager" } }
    ]
  };

  // ---------- the sample process ----------
  const T = (id, from, to, extra) => Object.assign({ id, from, to }, extra || {});
  const purchaseRequest = {
    id: "PurchaseRequest", name: B("Purchase request", "采购申请"), version: "1",
    logging: 5, qos: { optimizeLocally: true, expressPipeline: true, volatileTransition: true, volatileTracking: false },
    steps: [
      { id: "start", type: "start", label: B("Request received", "收到申请") },
      { id: "budget", type: "service", label: B("Check budget", "检查预算"), service: "finance.budget:check", resubmit: true },
      { id: "policy", type: "rule", label: B("Approval policy", "审批政策"), rule: "ApprovalPolicy", resubmit: true },
      { id: "g1", type: "xor", label: B("Needs approval?", "需要审批吗？") },
      { id: "manager", type: "user", label: B("Manager approval", "经理审批"), role: "Managers", expireHours: 48, priority: "medium" },
      { id: "g2", type: "xor", label: B("Manager decided?", "经理的决定？") },
      { id: "director", type: "user", label: B("Director approval", "总监审批"), role: "Directors", priority: "high" },
      { id: "g3", type: "xor", label: B("Director decided?", "总监的决定？") },
      { id: "endRejected", type: "end", label: B("Request rejected", "申请被拒绝") },
      { id: "merge", type: "xor", label: B("Go ahead", "可以下单") },
      { id: "fork", type: "and", label: B("Order and notify", "下单并通知") },
      { id: "po", type: "service", label: B("Create purchase order", "创建采购订单"), service: "procurement.po:create", resubmit: true },
      { id: "notify", type: "service", label: B("Notify requester", "通知申请人"), service: "notify.email:send" },
      { id: "join", type: "and", label: B("Both done", "两件事都完成") },
      { id: "endOrdered", type: "end", label: B("Request ordered", "已下单") }
    ],
    transitions: [
      T("t1", "start", "budget"), T("t2", "budget", "policy"), T("t3", "policy", "g1"),
      T("t4", "g1", "merge", { cond: { field: "route", op: "=", value: "auto" } }),
      T("t5", "g1", "manager", { else: true }),
      T("t6", "manager", "g2"),
      // Nobody answered: the Task Engine set the task to Expired and the process carried on with that status.
      T("t7", "g2", "director", { cond: { field: "taskStatus", op: "=", value: "Expired" } }),
      T("t8", "g2", "endRejected", { cond: { field: "approved", op: "=", value: "false" } }),
      T("t9", "g2", "merge", { else: true }),
      T("t10", "director", "g3"),
      T("t11", "g3", "merge", { cond: { field: "approved", op: "=", value: "true" } }),
      T("t12", "g3", "endRejected", { else: true }),
      T("t13", "merge", "fork"),
      T("t14", "fork", "po"), T("t15", "fork", "notify"),
      T("t16", "po", "join"), T("t17", "notify", "join"),
      T("t18", "join", "endOrdered")
    ]
  };

  const stepTypes = {
    start: B("Start event", "开始事件"), end: B("End event", "结束事件"), service: B("Service task", "服务任务"),
    rule: B("Rule task", "规则任务"), user: B("User task", "用户任务"), xor: B("Exclusive gateway", "排他网关"), and: B("Parallel gateway", "并行网关")
  };
  // The start document: what Mia fills in.
  const docFields = [
    { field: "requester", type: "text", label: B("Requester", "申请人") },
    { field: "item", type: "text", label: B("Item", "物品") },
    { field: "amount", type: "number", label: B("Amount (USD)", "金额（美元）") }
  ];
  const startDoc = { requester: "Mia", item: "Laptop", amount: 1200 };
  // Pipeline fields a condition can test.
  const fields = ["amount", "budgetOk", "route", "approved", "taskStatus", "requester", "item"];

  // ---------- missions: each step checks itself against the sandbox state ----------
  const num = (v) => Number(v);
  const insts = (s) => s.instances;
  const tasksOf = (s, stepId) => s.tasks.filter((t) => t.stepId === stepId);
  const enabledDef = (s) => { const m = s.models.PurchaseRequest; return m.enabled ? s.defs[m.versions[m.enabled].defKey] : null; };
  const tableRoute = (table, amount) => {
    // mirrors SBX.evalTable for one question: where does this amount go when the budget is fine?
    let route = null;
    table.rows.forEach((r) => {
      if (!r.inEffect) return;
      const ok = table.conditions.every((c) => {
        const cell = r.when[c.field]; if (!cell || cell.value === "" || cell.value == null) return true;
        const a = c.field === "amount" ? amount : true, b = cell.value === "true" ? true : cell.value === "false" ? false : Number(cell.value);
        return cell.op === "=" ? a === b : cell.op === "!=" ? a !== b : cell.op === "<" ? a < b : cell.op === "<=" ? a <= b : cell.op === ">" ? a > b : a >= b;
      });
      if (ok && r.then.route) route = r.then.route;
    });
    return route;
  };

  const missions = [
    { id: "first", who: ["mia"], app: "request",
      title: B("1. Run your first process", "1. 跑通第一个流程"),
      story: B("Mia needs a 300-dollar monitor. The policy says small purchases need no approval, so the process should finish on its own.",
        "Mia 要买一台 300 美元的显示器。政策规定小额采购不需要审批，所以流程应该自己跑完。"),
      steps: [
        { text: B("Open <strong>Request</strong>, stay signed in as Mia, set the amount to <strong>300</strong> and submit.", "打开 <strong>Request</strong>，保持以 Mia 登录，把金额改成 <strong>300</strong> 后提交。"),
          done: (s) => insts(s).some((i) => num(i.pipeline.amount) <= 500) },
        { text: B("Open <strong>Monitor</strong> and tap the instance. Its status is Completed and no person touched it.", "打开 <strong>Monitor</strong>，点开这个实例。状态是 Completed，全程没有人工参与。"),
          done: (s) => !!s.flags.sawCompleted && insts(s).some((i) => i.status === "Completed" && i.pipeline.route === "auto") }
      ] },
    { id: "approve", who: ["mia", "sam"], app: "request",
      title: B("2. Approve as a person", "2. 以真人身份审批"),
      story: B("Now Mia needs a 1,200-dollar laptop. That is above the limit, so the process stops and waits for a manager.",
        "这次 Mia 要买一台 1,200 美元的笔记本。超过了限额，流程会停下来等经理。"),
      steps: [
        { text: B("As Mia, submit a request for <strong>1200</strong>.", "以 Mia 身份提交一份金额 <strong>1200</strong> 的申请。"),
          done: (s) => tasksOf(s, "manager").length > 0 },
        { text: B("Switch to <strong>Sam</strong>, open <strong>My Inbox</strong>, open the task and <strong>Accept</strong> it.", "切换到 <strong>Sam</strong>，打开 <strong>My Inbox</strong>，点开任务并 <strong>Accept</strong>。"),
          done: (s) => tasksOf(s, "manager").some((t) => t.audit.some((a) => a.op === "Accepted")) },
        { text: B("Choose Approve and <strong>Complete</strong> the task. The process carries on and finishes.", "选择批准，然后 <strong>Complete</strong>。流程继续往下走并完成。"),
          done: (s) => tasksOf(s, "manager").some((t) => t.status === "Completed" && t.result && t.result.approved === true) && insts(s).some((i) => i.status === "Completed" && i.pipeline.approved === true) }
      ] },
    { id: "enable", who: ["omar", "mia"], app: "monitor",
      title: B("3. Why did it not start?", "3. 为什么没有启动？"),
      story: B("A classic support call: \"I sent the request and nothing happened.\" Reproduce it, then fix it.",
        "一个经典的支持电话：“我提交了申请，但什么都没发生。”先重现，再修好。"),
      steps: [
        { text: B("As <strong>Omar</strong>, open <strong>Monitor › Business Processes</strong> and disable the enabled version.", "以 <strong>Omar</strong> 身份打开 <strong>Monitor › Business Processes</strong>，停用当前启用的版本。"),
          done: (s) => s.stats.disabled > 0 },
        { text: B("As Mia, submit a request. Nothing starts. Open <strong>Server</strong> and read the log line that says why.", "以 Mia 身份提交申请。什么都没启动。打开 <strong>Server</strong>，看日志里说明原因的那一行。"),
          done: (s) => s.stats.notEnabled > 0 },
        { text: B("Enable the version again and submit once more. This time an instance starts.", "重新启用该版本，再提交一次。这次实例启动了。"),
          done: (s) => s.stats.notEnabled > 0 && insts(s).some((i) => Number(i.id) > s.stats.notEnabledSeq) }
      ] },
    { id: "rule", who: ["priya", "mia"], app: "rules",
      title: B("4. Change the policy without a developer", "4. 不找开发也能改政策"),
      story: B("Finance raises the no-approval limit from 500 to 2,000 dollars. Priya, the analyst, owns the decision table.",
        "财务把免审批限额从 500 美元提高到 2,000 美元。业务分析师 Priya 负责这张决策表。"),
      steps: [
        { text: B("As <strong>Priya</strong>, open <strong>Rules</strong>. Change rule 1 to amount ≤ <strong>2000</strong> and rule 2 to amount > <strong>2000</strong>.", "以 <strong>Priya</strong> 身份打开 <strong>Rules</strong>。把规则 1 改成 amount ≤ <strong>2000</strong>，规则 2 改成 amount > <strong>2000</strong>。"),
          done: (s) => tableRoute(s.rules.ApprovalPolicy.draft, 1200) === "auto" },
        { text: B("The running process still uses the old table. Press <strong>Hot Deploy</strong> to send your change to the Rules Engine.", "正在运行的流程用的还是旧表。点 <strong>Hot Deploy</strong>，把修改发到 Rules Engine。"),
          done: (s) => tableRoute(s.rules.ApprovalPolicy.deployed, 1200) === "auto" },
        { text: B("As Mia, submit <strong>1200</strong> again. No manager is asked this time.", "以 Mia 身份再提交一次 <strong>1200</strong>。这次不用经理审批了。"),
          done: (s) => insts(s).some((i) => num(i.pipeline.amount) > 500 && i.pipeline.route === "auto" && i.status === "Completed") }
      ] },
    { id: "repair", who: ["omar", "mia"], app: "server",
      title: B("5. Repair a failed instance", "5. 修复失败的实例"),
      story: B("The procurement system goes down in the middle of the day. Orders fail. Omar has to get them through without asking anyone to start again.",
        "采购系统在白天宕机了，订单失败。Omar 要让这些订单走完，而不是让大家从头再来。"),
      steps: [
        { text: B("As <strong>Omar</strong>, open <strong>Server</strong> and make <code>procurement.po:create</code> fail. Then submit a request for <strong>300</strong>.", "以 <strong>Omar</strong> 身份打开 <strong>Server</strong>，让 <code>procurement.po:create</code> 失败。然后提交一份 <strong>300</strong> 的申请。"),
          done: (s) => insts(s).some((i) => i.status === "Failed" || i.resubmits > 0) },
        { text: B("Open the Failed instance in <strong>Monitor</strong> and read the error on the failed step.", "在 <strong>Monitor</strong> 里点开 Failed 的实例，看失败步骤上的错误。"),
          done: (s) => !!s.flags.sawFailed },
        { text: B("Back in Server, make the service work again. Then in Monitor <strong>Resubmit</strong> the failed step. The instance completes.", "回到 Server，让服务恢复正常。然后在 Monitor 里对失败的步骤点 <strong>Resubmit</strong>。实例完成。"),
          done: (s) => insts(s).some((i) => i.resubmits > 0 && i.status === "Completed") }
      ] },
    { id: "late", who: ["mia", "dana"], app: "request",
      title: B("6. Nobody answered", "6. 没人处理"),
      story: B("Sam is on holiday. The manager task expires after 48 hours. The Task Engine then sets it to Expired, the process carries on, and a gateway sends the request to the director.",
        "Sam 休假了。经理任务 48 小时后过期。Task Engine 把它设为 Expired，流程继续往下走，网关把申请转给总监。"),
      steps: [
        { text: B("As Mia, submit a request for <strong>5000</strong>.", "以 Mia 身份提交一份 <strong>5000</strong> 的申请。"),
          done: (s) => tasksOf(s, "manager").length > 0 },
        { text: B("Do not approve it. Press <strong>+1 day</strong> twice. The manager task becomes Expired and a director task appears.", "不要审批。点两次 <strong>+1 day</strong>。经理任务变成 Expired，并出现一个总监任务。"),
          done: (s) => tasksOf(s, "manager").some((t) => t.status === "Expired") && tasksOf(s, "director").length > 0 },
        { text: B("Switch to <strong>Dana</strong>, accept and complete the task in <strong>My Inbox</strong>.", "切换到 <strong>Dana</strong>，在 <strong>My Inbox</strong> 里接受并完成任务。"),
          done: (s) => tasksOf(s, "director").some((t) => t.status === "Completed") }
      ] },
    { id: "restart", who: ["omar", "leo", "mia"], app: "server",
      title: B("7. Restart the server", "7. 重启服务器"),
      story: B("What happens to requests that are waiting when the server restarts? It depends on a quality of service setting that the developer chose.",
        "服务器重启时，正在等待的申请会怎样？这取决于开发人员选的服务质量（quality of service）设置。"),
      steps: [
        { text: B("Submit a request that waits for approval, then as <strong>Omar</strong> press <strong>Restart server</strong>. The instance is still there.", "先提交一份会等待审批的申请，再以 <strong>Omar</strong> 身份点 <strong>Restart server</strong>。实例还在。"),
          done: (s) => s.stats.restartKept > 0 },
        { text: B("As <strong>Leo</strong>, open <strong>Designer</strong>, turn on <strong>Volatile Tracking</strong>, then <strong>Build and upload for execution</strong>.", "以 <strong>Leo</strong> 身份打开 <strong>Designer</strong>，勾选 <strong>Volatile Tracking</strong>，然后 <strong>Build and upload for execution</strong>。"),
          done: (s) => s.stats.restartLost > 0 || !!(enabledDef(s) && enabledDef(s).qos.volatileTracking) },
        { text: B("Submit another waiting request and restart again. This one is lost. Turn Volatile Tracking off again afterwards.", "再提交一份会等待的申请，然后再重启。这一份丢了。做完后记得把 Volatile Tracking 关掉。"),
          done: (s) => s.stats.restartLost > 0 }
      ] },
    { id: "logging", who: ["leo", "omar", "mia"], app: "designer",
      title: B("8. How much does Monitor remember?", "8. Monitor 能记住多少？"),
      story: B("Logging costs database writes, so every model has a logging level. The developer sets the minimum; operations can raise it but never go below it.",
        "写日志要写数据库，所以每个模型都有日志级别。开发人员设定下限；运维可以调高，但不能低于下限。"),
      steps: [
        { text: B("As <strong>Leo</strong>, open <strong>Designer</strong>, set <strong>Minimum logging level</strong> to <strong>3 - Process only</strong>, then build and upload.", "以 <strong>Leo</strong> 身份打开 <strong>Designer</strong>，把 <strong>Minimum logging level</strong> 设为 <strong>3 - Process only</strong>，然后生成并上传。"),
          done: (s) => !!enabledDef(s) && enabledDef(s).logging === 3 },
        { text: B("Submit a request for <strong>300</strong> and open it in Monitor. You see its status, but no steps.", "提交一份 <strong>300</strong> 的申请，在 Monitor 里点开。能看到状态，但看不到步骤。"),
          done: (s) => !!s.flags.sawNoSteps },
        { text: B("As <strong>Omar</strong>, open <strong>Monitor › Business Processes</strong> and raise the logging level to <strong>5</strong>. Raising is allowed; try 2 and it is refused.", "以 <strong>Omar</strong> 身份打开 <strong>Monitor › Business Processes</strong>，把日志级别调高到 <strong>5</strong>。调高可以；试试 2，会被拒绝。"),
          done: (s) => !!s.flags.sawNoSteps && !!enabledDef(s) && enabledDef(s).logging < 5 && enabledDef(s).level === 5 }
      ] }
  ];


  // ---------- "How the real product does it": each line names the IBM page (js/ibm-sources.js) or the
  // knowledge base fact (js/knowledge.js) it comes from. tests/sandbox_engine.test.mjs checks every key.
  const real = {
    request: [
      { text: B("When a start document arrives, the Process Engine reads the Process Audit Log database to find out whether the model version is enabled, and starts the process only if it is.",
          "开始文档到达时，Process Engine 会去 Process Audit Log 数据库查这个模型版本是否已启用，启用了才启动流程。"), src: ["pstart"] },
      { text: B("If no version of a process model is enabled, the Process Engine starts no instances of it. IBM's pages do not say what becomes of the document, so the log line in this sandbox is a teaching aid.",
          "如果一个流程模型没有任何版本启用，Process Engine 不会启动它的任何实例。IBM 的页面没有说明这份文档之后会怎样，所以沙盒里的那行日志只是教学辅助。"), src: ["enabling"] }
    ],
    designer: [
      { text: B("The toolbar command is <strong>Build and upload for execution</strong> and needs Process Developer mode. Designer generates the run-time elements onto Integration Server and uploads information about the process to the Process Audit database. Progress and errors go to the Build Report view; model errors and warnings show in the Problems view.",
          "工具栏命令叫 <strong>Build and upload for execution</strong>，需要 Process Developer 模式。Designer 把运行时元素生成到 Integration Server 上，并把流程信息上传到 Process Audit 数据库。进度和错误显示在 Build Report 视图；模型的错误和警告显示在 Problems 视图。"), src: ["toolbar", "build", "problems"] },
      { text: B("A process that you build and upload is not enabled automatically. A Designer preference decides: always, never, or prompt every time. Prompt is the default, and it is what this sandbox does.",
          "生成并上传的流程不会自动启用。由 Designer 的一个首选项决定：总是启用、从不启用，或每次询问。默认是每次询问，沙盒也是这样做的。"), src: ["peenable", "buildpref"] },
      { text: B("A new process starts at version 1, and the Version value can be up to 50 characters.", "新流程从版本 1 开始，Version 值最长 50 个字符。"), src: ["versions"], facts: ["deploy.01"] },
      { text: B("An exclusive gateway takes only one path: the Default path when no condition is true, and a run-time exception when there is no Default. A parallel gateway waits for all inbound paths. After any other step the engine takes every transition without a condition and every If Condition that is true, and the Default only when no If Condition matched. A condition on a field that is not in the pipeline is false.",
          "排他网关只走一条路：没有条件成立时走 Default；连 Default 都没有就发生运行时异常。并行网关要等所有进入的路径。其他步骤结束后，引擎会走所有无条件的连线和所有成立的 If Condition；只有没有任何 If Condition 成立时才走 Default。条件引用的字段不在 pipeline 里时，条件为假。"), src: ["gateways", "transitions", "stepbeh", "expr"] },
      { text: B("A join with AND needs every incoming transition; OR needs one. An input that can no longer arrive counts as false, so an AND join behind a failed step is never satisfied.",
          "AND 类型的 join 需要所有进入的连线都到达；OR 只需要一条。再也到不了的输入按“假”算，所以失败步骤后面的 AND join 永远不会满足。"), src: ["joins"], facts: ["process-design.01", "process-design.02"] },
      { text: B("Minimum Logging Level is 5 by default and is the lowest level a Monitor user can then choose. Optimize Locally, Express Pipeline and Volatile Transition Documents are enabled by default; Volatile Tracking is disabled by default.",
          "Minimum Logging Level 默认是 5，也是之后 Monitor 用户能选的最低级别。Optimize Locally、Express Pipeline 和 Volatile Transition Documents 默认开启；Volatile Tracking 默认关闭。"), src: ["qos"], facts: ["engine.05", "engine.06", "engine.07"] },
      { text: B("IBM's table of boundary events lists no timer event for a user task. That is why this process does not put a timer on the approval: the task expires in the Task Engine instead, and a gateway reads the task status.",
          "IBM 的边界事件表里，用户任务没有可用的定时器事件。所以这个流程没有在审批步骤上挂定时器，而是让任务在 Task Engine 里过期，再由网关读取任务状态。"), src: ["boundary", "taskproc"] }
    ],
    inbox: [
      { text: B("My Inbox is at Navigate > Applications > Monitoring > Business > Tasks > My Inbox. It shows the tasks assigned to you directly or through a role or group, and only Active tasks appear in inboxes.",
          "My Inbox 在 Navigate > Applications > Monitoring > Business > Tasks > My Inbox。它显示直接分配给你、或通过角色或组分配给你的任务；只有 Active 状态的任务会出现在收件箱里。"), src: ["inboxes", "myinbox", "lifecycle"], facts: ["tasks.04"] },
      { text: B("You must accept a task before you work on it. By default only one user can accept a task at a time, and the task stays in the other members' inboxes unless the task developer adds a filter rule that hides it.",
          "处理任务前必须先接受它。默认情况下一个任务同一时间只能被一个用户接受；除非任务开发人员加了隐藏它的过滤规则，否则它仍留在其他成员的收件箱里。"), src: ["accept"], facts: ["task-rules.03"] },
      { text: B("The default buttons are Accept, Submit, Complete, Return, Release and Assign to Users. Submit saves the data without changing the status; Complete saves it and sets the status to Completed. Tasks can be delegated only to individual users.",
          "默认按钮有 Accept、Submit、Complete、Return、Release 和 Assign to Users。Submit 保存数据但不改变状态；Complete 保存数据并把状态设为 Completed。任务只能委派给单个用户。"), src: ["taskactions", "delegation"] },
      { text: B("Completing a task removes it from every inbox, and the process continues to the next step. When a task is Completed, Cancelled or Expired, its business data is delivered to the process, and the task status is an output of the task step that a transition can test.",
          "完成任务后，它会从所有收件箱里消失，流程继续到下一步。任务变成 Completed、Cancelled 或 Expired 时，它的业务数据会交还给流程；任务状态是任务步骤的一个输出，连线条件可以判断它。"), src: ["completing", "taskproc"] },
      { text: B("When a task's expire date is reached, the Task Engine sets the task to Expired. The audit view shows every operation performed on a task.",
          "任务的过期时间一到，Task Engine 就把它设为 Expired。审计视图会显示对任务做过的每一个操作。"), src: ["lifecycle"], facts: ["tasks.07", "tasks.01"] }
    ],
    monitor: [
      { text: B("Process instances are at Navigate > Applications > Monitoring > Business > Process Instances. The Process Instance Detail page has the windows Process Instance Information, Process Diagram, Step Summary, Control Actions and Process Errors, among others.",
          "流程实例在 Navigate > Applications > Monitoring > Business > Process Instances。Process Instance Detail 页面包含 Process Instance Information、Process Diagram、Step Summary、Control Actions 和 Process Errors 等窗口。"), src: ["instdetail"], facts: ["monitor.01"] },
      { text: B("Instance statuses are Started, Completed, Failed, Suspended, Resumed and Stopped, plus Failed (Escalated) and Revised, which this sandbox does not simulate. Step statuses include Started, Waiting, Completed, Failed and Unsatisfied Join.",
          "实例状态有 Started、Completed、Failed、Suspended、Resumed 和 Stopped，另外还有沙盒没有模拟的 Failed (Escalated) 和 Revised。步骤状态包括 Started、Waiting、Completed、Failed 和 Unsatisfied Join。"), src: ["statuses", "stepstat"] },
      { text: B("You can stop any instance except a Completed, Failed or Stopped one, and pause any except a Completed, Failed or Suspended one. Resume works only on a Suspended instance. Stop is permanent.",
          "除了 Completed、Failed 或 Stopped 的实例，都可以停止；除了 Completed、Failed 或 Suspended 的实例，都可以暂停。Resume 只对 Suspended 的实例有效。Stop 是永久的。"), src: ["ctl"] },
      { text: B("When a step fails and the model has no error handling, the instance keeps running until its other tracks reach a logical conclusion, and only then gets the status Failed.",
          "步骤失败而模型里没有错误处理时，实例会继续运行，直到其他分支都走到合理的终点，然后才变成 Failed。"), src: ["failure"] },
      { text: B("A failed step is automatically enabled for resubmission, and its pipeline at the point of failure is logged. A Completed instance can be resubmitted only from a step that was enabled for resubmission before the instance began, and only if the logging level logged that step's input pipeline.",
          "失败的步骤会自动允许重新提交，失败那一刻的 pipeline 也会被记录。Completed 的实例只能从实例开始前就已允许重新提交的步骤重新提交，而且日志级别必须记录了该步骤的输入 pipeline。"), src: ["resub", "stepresub", "loglvl"], facts: ["monitor.02"] },
      { text: B("If you edit the pipeline, you must resubmit straight away. The pipeline of the original iteration is left unchanged. Resubmit and Modify and Resubmit are separate functional privileges, and so is Stop, Suspend, Resume.",
          "如果修改了 pipeline，必须马上重新提交。原来那次迭代的 pipeline 保持不变。Resubmit 和 Modify and Resubmit 是两个独立的功能权限，Stop, Suspend, Resume 也是单独一个。"), src: ["editpipe", "priv"], facts: ["monitor.03", "monitor.05"] },
      { text: B("The real Process Instances page also has Resubmit Closest and Resubmit Earliest buttons for several instances at once.",
          "真实的 Process Instances 页面还有 Resubmit Closest 和 Resubmit Earliest 按钮，可以一次处理多个实例。"), src: ["resub"], facts: ["monitor.04"] }
    ],
    models: [
      { text: B("The Business Processes page is at Navigate > Applications > Administration > Business > Business Processes. Its columns include Process Name, Model Version, Execution Enabled, Used, Total Instances and Date Deployed.",
          "Business Processes 页面在 Navigate > Applications > Administration > Business > Business Processes。它的列包括 Process Name、Model Version、Execution Enabled、Used、Total Instances 和 Date Deployed。"), src: ["bppage"] },
      { text: B("Only one version of a process model can be enabled at any time. When you enable a version, Monitor disables the one that was enabled before, and the Process Engine uses the new one for new instances.",
          "一个流程模型同一时间只能启用一个版本。启用某个版本时，Monitor 会停用之前启用的那个，Process Engine 用新版本启动新实例。"), src: ["enabling"] },
      { text: B("The Logging Level is on the Edit Process page, Process Settings tab. It cannot go below the Minimum Logging Level that the developer set in Designer.",
          "Logging Level 在 Edit Process 页面的 Process Settings 标签页里。它不能低于开发人员在 Designer 里设的 Minimum Logging Level。"), src: ["logcfg", "loglvl"], facts: ["history.03"] },
      { text: B("After you enable a new version you can update running instances to it; their status then reads Revised. This sandbox leaves running instances on the version they started with.",
          "启用新版本后，可以把运行中的实例更新到新版本，它们的状态会显示为 Revised。沙盒里，运行中的实例一直用它们启动时的版本。"), src: ["enabling", "statuses"], facts: ["deploy.04"] }
    ],
    rules: [
      { text: B("Each row in a decision table is one rule, and a column is either a condition (the IF part) or a result (the THEN part).",
          "决策表的每一行是一条规则；每一列要么是条件（IF 部分），要么是结果（THEN 部分）。"), src: ["terms"], facts: ["rules.03"] },
      { text: B("Boolean and String conditions use = or !=. Numbers can also use <, <=, > and >=, and ranges. By default every rule is always in effect; a rule can be set to Always in effect, Never in effect, or a date and time frame.",
          "Boolean 和 String 条件用 = 或 !=。数字还可以用 <、<=、>、>= 以及区间。默认每条规则始终生效；可以把一条规则设为 Always in effect、Never in effect，或指定生效的日期时间段。"), src: ["condops", "ineffect"] },
      { text: B("A decision table has a processing mode: Inferential (the default, where the order of rules does not imply the order of execution), Sequential All or Sequential First. IBM documents the modes in the 11.1 Rules Development help. This sandbox works like Sequential All, so write rules that do not contradict each other.",
          "决策表有处理模式：Inferential（默认，规则的顺序不代表执行顺序）、Sequential All 或 Sequential First。IBM 在 11.1 的 Rules Development 帮助里说明了这些模式。沙盒的做法类似 Sequential All，所以写规则时不要让它们互相矛盾。"), src: ["modes"] },
      { text: B("Hot deploy sends the whole rule project to the Rules Engine, which is part of the WmBusinessRules package on Integration Server, where several business processes can use the rules. You cannot hot deploy while there are unsaved changes or errors.",
          "Hot deploy 把整个规则项目发到 Rules Engine，它是 Integration Server 上 WmBusinessRules 包的一部分，多个业务流程都能使用这些规则。有未保存的修改或错误时不能 hot deploy。"), src: ["hotdeploy", "hotdeployis"], facts: ["rules-config.07"] },
      { text: B("To use a business rule in a process you create a rule task on the process editor's canvas in Designer and configure it with a webMethods Business Rule. Its advanced properties show only in Process Developer mode.",
          "要在流程里使用业务规则，先在 Designer 的流程编辑器画布上创建一个规则任务，再把它配置成使用某条 webMethods Business Rule。它的高级属性只有在流程开发者模式下才能看到。"), src: ["ruletask"], facts: ["rules-config.03"] }
    ],
    server: [
      { text: B("With Volatile Tracking the Process Engine stores process status in memory, and if a server fails while running a step, process status is lost. With the check box cleared, which is the default, process status is stored in the Process Engine database component. In a cluster the setting is ignored.",
          "开启 Volatile Tracking 后，Process Engine 把流程状态存在内存里；如果服务器在运行某个步骤时出故障，流程状态就丢了。不勾选（默认）时，流程状态存在 Process Engine 数据库组件里。在集群里这个设置会被忽略。"), src: ["qos"], facts: ["engine.07"] },
      { text: B("With Optimize Locally, a process can recover automatically only at the step that published the most recent transition document, so a step may run twice. This sandbox restarts only while instances wait, so it does not show that.",
          "开启 Optimize Locally 时，流程只能从最近一次发布 transition document 的步骤自动恢复，所以某个步骤可能会跑两次。沙盒只在实例等待时重启，所以看不到这种情况。"), src: ["qos"], facts: ["engine.05"] },
      { text: B("Quality of service is a trade-off between reliability and speed, and it is set for each process model.",
          "服务质量是可靠性和速度之间的取舍，按每个流程模型分别设置。"), src: ["tune"], facts: ["engine.01", "engine.04"] }
    ]
  };

  // ---------- what the sandbox leaves out or decides for itself ----------
  const simplified = [
    B("<strong>Small on purpose.</strong> One process model, one decision table, six people and three services. No correlation, subprocesses, call activities, loops, messages or signals.",
      "<strong>有意做得很小。</strong>一个流程模型、一张决策表、六个人、三个服务。没有关联（correlation）、子流程、call activity、循环、消息或信号。"),
    B("<strong>Step types.</strong> Start and end events, service, rule and user tasks, exclusive and parallel gateways. The real Designer also has abstract, manual, send and receive tasks, inclusive and complex gateways, and boundary events.",
      "<strong>步骤类型。</strong>开始和结束事件，服务、规则和用户任务，排他和并行网关。真实的 Designer 还有 abstract、manual、send 和 receive 任务，inclusive 和 complex 网关，以及边界事件。"),
    B("<strong>Gateways.</strong> When several conditions of an exclusive gateway are true, this sandbox takes the first; the real engine picks one at random. An exclusive gateway that merges paths waits here until every incoming path is decided; in the real engine it passes each path through without waiting.",
      "<strong>网关。</strong>排他网关有多个条件同时成立时，沙盒走第一条；真实引擎随机选一条。合并路径的排他网关在沙盒里会等所有进入路径都有结果；真实引擎里它不等待，每条路径直接通过。"),
    B("<strong>Building.</strong> The checks under Problems are this sandbox's own, and so is the rule that a model with an error cannot be built. IBM's pages do not list the checks.",
      "<strong>生成。</strong>Problems 里的检查是沙盒自己定的，“有错误就不能生成”也是沙盒的规矩。IBM 的页面没有列出这些检查。"),
    B("<strong>Decision table.</strong> Every rule that applies fires from top to bottom. An empty cell means any value; that is this sandbox's convention. Date ranges for In Effect are left out. IBM's pages do not say when a running process picks up a hot-deployed change; here the next rule task that runs uses it.",
      "<strong>决策表。</strong>所有适用的规则从上到下依次触发。空单元格表示任意值，这是沙盒自己的约定。In Effect 的日期区间没有做。IBM 的页面没有说明运行中的流程何时用上热部署的修改；在沙盒里，下一个运行的规则任务就会用上。"),
    B("<strong>Tasks.</strong> One approval form for every user task. Assign to Users, suspended tasks, votable tasks and task rules are left out. The task status reaches the process as the pipeline field <code>taskStatus</code>.",
      "<strong>任务。</strong>所有用户任务共用一个审批表单。没有做 Assign to Users、挂起的任务、可投票任务和任务规则。任务状态以 pipeline 字段 <code>taskStatus</code> 的形式交给流程。"),
    B("<strong>Monitor.</strong> Failed (Escalated), Revised, updating a running instance to a new version, Resubmit Closest, Resubmit Earliest and error handler steps are left out. Stopping an instance cancels its open tasks here; IBM's pages do not say what happens to them.",
      "<strong>Monitor。</strong>没有做 Failed (Escalated)、Revised、把运行中的实例更新到新版本、Resubmit Closest、Resubmit Earliest 和错误处理步骤。在沙盒里，停止实例会取消它未完成的任务；IBM 的页面没有说明这些任务会怎样。"),
    B("<strong>Restart.</strong> The server restarts cleanly while instances wait. An instance whose status was lost keeps its last logged status here, with a warning; IBM's pages do not say what Monitor shows. Duplicate work after recovery is not simulated.",
      "<strong>重启。</strong>服务器只在实例等待时干净地重启。状态丢失的实例在沙盒里保留最后一次记录的状态，并带一个警告；IBM 的页面没有说明 Monitor 会显示什么。没有模拟恢复后的重复执行。"),
    B("<strong>People and privileges.</strong> Six fixed people. The Monitor privileges carry their real names; the others are this sandbox's own.",
      "<strong>人和权限。</strong>六个固定的人。Monitor 的权限用的是真实名称；其他权限是沙盒自己定的。"),
    B("<strong>Time.</strong> The clock moves only when you press +1 hour or +1 day, and services answer at once.",
      "<strong>时间。</strong>只有点 +1 hour 或 +1 day 时钟才会走，服务都是立刻返回。")
  ];
  const sourceKeys = [];
  Object.keys(real).forEach((k) => real[k].forEach((it) => (it.src || []).forEach((key) => { if (sourceKeys.indexOf(key) < 0) sourceKeys.push(key); })));

  return { users, privileges, roles, services, stepTypes, docFields, startDoc, fields, missions, real, simplified, sourceKeys,
    sources: typeof window !== "undefined" && window.IBM_SOURCES ? window.IBM_SOURCES.pick(sourceKeys) : null,
    startClock: Date.UTC(2026, 0, 5, 9, 0, 0), // Monday 5 January 2026, 09:00
    seed: { rules: [approvalPolicy], models: [purchaseRequest] } };
});
