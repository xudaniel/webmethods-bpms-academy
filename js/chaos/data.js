// Chaos Lab scenarios. Facts are catalog ids from js/knowledge.js. Bilingual copy.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CHAOS_DATA = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const B = (en, zh) => ({ en, zh });

  const scenarios = [
    {
      id: "correlation",
      title: B("Correlation ID mismatch hangs a Receive step", "关联 ID 对不上，接收步骤一直等"),
      symptom: B("The process instance stays Started. The Receive / Join step is Waiting. A shipment document arrived, but Monitor shows no join.", "流程实例一直是 Started。接收 / 合流步骤是 Waiting。发货文档已经到了，但 Monitor 里看不到加入。"),
      cause: "wrong-correlation",
      causes: [
        { id: "wrong-correlation", label: B("The incoming document's correlation ID does not match the waiting instance.", "进来的文档的关联 ID 和正在等待的实例对不上。") },
        { id: "model-disabled", label: B("The process model is not enabled for execution.", "流程模型没有启用执行。") },
        { id: "qos", label: B("Volatile Tracking hid the instance.", "Volatile Tracking 把实例藏起来了。") }
      ],
      fix: "repair-correlation",
      fixes: [
        { id: "repair-correlation", label: B("Repair the correlation mapping so the shipment carries ORDER:PO-1001.", "修好关联映射，让发货消息带上 ORDER:PO-1001。") },
        { id: "restart-is", label: B("Restart Integration Server and hope the message is replayed.", "重启 Integration Server，指望消息被重放。") }
      ],
      facts: ["correlation.01", "correlation.04", "correlation.05", "correlation.06", "diagnose.05", "java-patterns.01"]
    },
    {
      id: "duplicate",
      title: B("Duplicate delivery hits a non-idempotent step", "重复投递打到非幂等步骤"),
      symptom: B("The same purchase document ran twice. Two confirmation IDs exist. The instance Failed on the second post.", "同一份采购文档跑了两次。出现了两个确认号。实例在第二次提交时 Failed。"),
      cause: "not-idempotent",
      causes: [
        { id: "not-idempotent", label: B("The step handler is not idempotent, and duplicate detection is off.", "步骤处理不是幂等的，而且重复检测是关着的。") },
        { id: "join-and", label: B("An AND join is unsatisfied.", "AND 合流没有满足。") },
        { id: "task-expired", label: B("A human task expired.", "人工任务过期了。") }
      ],
      fix: "enable-idempotency",
      fixes: [
        { id: "enable-idempotency", label: B("Enable an idempotency guard keyed on the business id, then resubmit.", "按业务键打开幂等保护，然后重新提交。") },
        { id: "delete-audit", label: B("Delete Process Audit rows so the second run disappears.", "删掉 Process Audit 记录，让第二次运行消失。") }
      ],
      facts: ["engine-ops.08", "engine-ops.09", "java-patterns.07", "java-patterns.08", "repair.06"]
    },
    {
      id: "sla",
      title: B("Human-task SLA expiry blocks the process", "人工任务 SLA 到期，流程卡住"),
      symptom: B("The manager never accepted the approval. After the SLA the task escalated, then expired. Downstream steps did not run.", "经理一直没有接受审批。SLA 过后任务先升级，然后过期。后面的步骤没有运行。"),
      cause: "sla-expired",
      causes: [
        { id: "sla-expired", label: B("The task reached its expire date after SLA timeout; the process is waiting on escalation.", "任务在 SLA 超时后到了到期时间；流程在等升级处理。") },
        { id: "mws-down", label: B("My webMethods Server is optional, so the task never existed.", "My webMethods Server 是可选的，所以任务从未存在。") },
        { id: "rule-dirty", label: B("A rule project was not hot-deployed.", "规则项目没有 Hot Deploy。") }
      ],
      fix: "escalate-reassign",
      fixes: [
        { id: "escalate-reassign", label: B("Escalate or reassign the task to a director, then complete it.", "把任务升级或改派给总监，然后完成它。") },
        { id: "skip-task", label: B("Mark the process Completed in Monitor without a task outcome.", "不写任务结果，直接在 Monitor 里把流程标成 Completed。") }
      ],
      facts: ["tasks.04", "tasks.07", "task-rules.02", "task-rules.05", "diagnose.05"]
    },
    {
      id: "jms",
      title: B("UM/JMS backlog and retry exhaustion", "UM/JMS 积压，重试用尽"),
      symptom: B("Messages pile up on the broker. The send step retried until Retries Exceeded. The instance is Failed and a dead-letter copy remains.", "消息在 broker 上堆积。发送步骤一直重试，直到 Retries Exceeded。实例 Failed，还留着一份死信。"),
      cause: "retries-exhausted",
      causes: [
        { id: "retries-exhausted", label: B("The JMS alias retry limit was reached; the step failed and the message needs recovery.", "JMS 别名的重试上限到了；步骤失败，消息需要恢复。") },
        { id: "caf-jsf", label: B("A CAF task application was not transformed to JSF 4.", "CAF 任务应用没有转换到 JSF 4。") },
        { id: "storage-cleaner", label: B("Storage Cleaner deleted the running instance.", "Storage Cleaner 删掉了正在运行的实例。") }
      ],
      fix: "fix-retry-policy",
      fixes: [
        { id: "fix-retry-policy", label: B("Raise the retry policy, drain the backlog, then resubmit the failed step.", "提高重试策略，排空积压，再重新提交失败步骤。") },
        { id: "ignore-dlq", label: B("Leave the dead-letter message and start a second instance.", "不管死信，再启动一个实例。") }
      ],
      facts: ["java-patterns.03", "java-patterns.05", "diagnose.05", "repair.01", "repair.07", "engine.08"]
    }
  ];

  return { scenarios };
});
