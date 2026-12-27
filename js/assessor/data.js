// Migration Assessor questions and cited notes. IBM claims point at knowledge fact ids.
// Scoring weights are this academy's planning aid (Author's view), not an IBM estimate.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.ASSESSOR_DATA = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const B = (en, zh) => ({ en, zh });

  const fields = [
    {
      id: "version",
      label: B("Current webMethods version", "当前 webMethods 版本"),
      options: [
        { id: "9.12", label: B("9.9 / 9.10 / 9.12", "9.9 / 9.10 / 9.12") },
        { id: "10.15", label: B("10.15", "10.15") },
        { id: "11.1", label: B("11.1", "11.1") },
        { id: "12.1", label: B("Already on 12.1", "已经在 12.1") }
      ]
    },
    {
      id: "mws",
      label: B("My webMethods Server / CAF dependency", "My webMethods Server / CAF 依赖程度"),
      options: [
        { id: "none", label: B("No MWS today, or only optional", "现在没有 MWS，或只是可选") },
        { id: "inbox", label: B("MWS for My Inbox, Monitor and Task Engine", "用 MWS 跑 My Inbox、Monitor 和 Task Engine") },
        { id: "caf", label: B("Custom MWS applications or CAF task applications", "有自定义 MWS 应用或 CAF 任务应用") }
      ]
    },
    {
      id: "tasks",
      label: B("Human-task volume and Task Engine use", "人工任务量和 Task Engine 用法"),
      options: [
        { id: "none", label: B("No human tasks", "没有人工任务") },
        { id: "low", label: B("A few approval tasks", "少量审批任务") },
        { id: "high", label: B("High volume, SLAs, delegation, audit", "量大，有 SLA、委派和审计") }
      ]
    },
    {
      id: "deploy",
      label: B("Deployment model", "部署方式"),
      options: [
        { id: "vm", label: B("Virtual machines / traditional install", "虚拟机 / 传统安装") },
        { id: "k8s", label: B("Kubernetes / Helm", "Kubernetes / Helm") }
      ]
    },
    {
      id: "services",
      label: B("Flow vs Java service mix", "Flow 与 Java 服务的比例"),
      options: [
        { id: "flow", label: B("Mostly Flow services", "主要是 Flow 服务") },
        { id: "mixed", label: B("Mix of Flow and Java", "Flow 和 Java 混合") },
        { id: "java", label: B("Many custom Java services", "大量自定义 Java 服务") }
      ]
    },
    {
      id: "monitor",
      label: B("Monitor and audit needs", "Monitor 和审计需求"),
      options: [
        { id: "basic", label: B("Basic status is enough", "只要基本状态") },
        { id: "full", label: B("Need Monitor UI, resubmit and long audit", "需要 Monitor 界面、重新提交和长期审计") }
      ]
    }
  ];

  const defaults = { version: "10.15", mws: "inbox", tasks: "low", deploy: "vm", services: "mixed", monitor: "full" };

  return { fields, defaults };
});
