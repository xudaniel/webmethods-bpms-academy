// Mini Task Engine data: the same teaching cast as the BPM Sandbox, plus the purchase-approval
// process that pauses on a user task. Bilingual labels. Not IBM software.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.TASK_ENGINE_DATA = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const B = (en, zh) => ({ en, zh });

  const users = [
    { id: "mia", name: "Mia", title: B("Buyer (requester)", "采购员（申请人）"), roles: ["Employees"] },
    { id: "sam", name: "Sam", title: B("Manager", "经理"), roles: ["Managers"] },
    { id: "lee", name: "Lee", title: B("Manager", "经理"), roles: ["Managers"] },
    { id: "dana", name: "Dana", title: B("Director", "总监"), roles: ["Directors"] },
    { id: "omar", name: "Omar", title: B("Operations (administrator)", "运维（管理员）"), roles: ["Administrators"] }
  ];

  const roles = {
    Employees: B("Employees", "员工"),
    Managers: B("Managers", "经理"),
    Directors: B("Directors", "总监"),
    Administrators: B("Administrators", "管理员")
  };

  const processModel = {
    id: "PurchaseApproval",
    label: B("Purchase approval", "采购审批"),
    steps: [
      { id: "start", type: "start", label: B("Start", "开始") },
      { id: "validate", type: "service", service: "validate", label: B("Validate request", "校验申请") },
      { id: "approve", type: "user", role: "Managers", slaHours: 24, label: B("Manager approval", "经理审批") },
      { id: "escalate", type: "user", role: "Directors", slaHours: 8, label: B("Director escalation", "总监升级处理") },
      { id: "error", type: "service", service: "recordError", label: B("Record failure", "记录失败") },
      { id: "end", type: "end", label: B("End", "结束") }
    ],
    transitions: [
      { id: "t1", from: "start", to: "validate" },
      { id: "t2", from: "validate", to: "approve" },
      { id: "t3", from: "approve", to: "end", cond: { field: "taskStatus", op: "=", value: "Completed" } },
      { id: "t4", from: "approve", to: "escalate", cond: { field: "taskStatus", op: "=", value: "Expired" } },
      { id: "t5", from: "approve", to: "error", cond: { field: "taskStatus", op: "=", value: "Error" } },
      { id: "t6", from: "approve", to: "error", else: true },
      { id: "t7", from: "escalate", to: "end", cond: { field: "taskStatus", op: "=", value: "Completed" } },
      { id: "t8", from: "escalate", to: "error", else: true },
      { id: "t9", from: "error", to: "end" }
    ]
  };

  const facts = {
    inbox: "tasks.01",
    audit: "tasks.02",
    lifecycle: "tasks.04",
    terminal: "tasks.05",
    expire: "tasks.07",
    assignment: "task-rules.02",
    schedule: "task-rules.05",
    rest: "java-task-engine.08",
    queue: "java-task-engine.02"
  };

  return {
    startClock: Date.UTC(2026, 11, 1, 9, 0, 0),
    users, roles, processModel, facts,
    taskTypeID: "PurchaseApproval"
  };
});
