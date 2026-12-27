// Upgrade & Post-MWS Migration Assessor. Scores a profile from the answers, cites
// academy fact ids, and builds a Markdown report. Teaching aid, not IBM advice.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./data.js"));
  else root.ASSESSOR = factory(root.ASSESSOR_DATA);
})(typeof self !== "undefined" ? self : this, function (DATA) {
  "use strict";

  function pick(profile) {
    const p = Object.assign({}, DATA.defaults, profile || {});
    DATA.fields.forEach((f) => {
      if (!f.options.some((o) => o.id === p[f.id])) p[f.id] = DATA.defaults[f.id];
    });
    return p;
  }

  function item(id, risk, effort, title, detail, facts, links) {
    return { id, risk, effort, title, detail, facts: facts || [], links: links || [] };
  }

  function assess(profile) {
    const p = pick(profile);
    const risks = [];
    const phases = [];
    const components = [];

    if (p.version === "9.12") {
      risks.push(item("path-1015", 5, 4,
        { en: "Go through 10.15 first", zh: "先升到 10.15" },
        { en: "IBM's supported-path table gives 9.9, 9.10 and 9.12 a direct upgrade only to 10.15. Releases 10.1 to 11.1, 10.15 included, upgrade directly to 12.1.", zh: "IBM 的升级路径表里，9.9、9.10 和 9.12 只能直接升级到 10.15。10.1 到 11.1（包括 10.15）可以直接升级到 12.1。" },
        ["releases.02"],
        [{ href: "upgrade.html", label: { en: "Upgrade planner", zh: "升级规划" } }, { href: "index.html#kb-upgrade", label: { en: "KB: Upgrading from 10.15", zh: "知识库：从 10.15 升级" } }]
      ));
    } else if (p.version === "10.15" || p.version === "11.1") {
      risks.push(item("path-121", 3, 3,
        { en: "Direct path to 12.1", zh: "可以直接升到 12.1" },
        { en: "10.15 upgrades directly to 12.1. Support for 10.15 ends on 31 Oct 2027. IBM calls preparation, planning and testing the most critical parts of the upgrade.", zh: "10.15 可以直接升级到 12.1。10.15 的支持在 2027 年 10 月 31 日结束。IBM 说准备、规划和测试是升级里最关键的部分。" },
        ["bpm-1015-to-121.01", "releases.02"],
        [{ href: "upgrade.html", label: { en: "Upgrade planner", zh: "升级规划" } }]
      ));
    } else {
      risks.push(item("already-121", 1, 1,
        { en: "Already on 12.1: focus on post-upgrade checks", zh: "已经在 12.1：重点做升级后检查" },
        { en: "After the move, read the readmes, initialize My webMethods Server if you use it, and confirm host names. The public 12.1 material describes platform changes (Java 21, Jakarta EE 10) but no BPM-specific added/removed feature list.", zh: "升级之后要读 readme；如果用 My webMethods Server 就初始化它，并核对主机名。公开的 12.1 资料讲了平台变化（Java 21、Jakarta EE 10），但没有 BPM 专门的新增或移除功能清单。" },
        ["post-upgrade.01", "post-upgrade.04", "bpm-1015-to-121.09"],
        [{ href: "index.html#kb-post-upgrade", label: { en: "KB: After the upgrade", zh: "知识库：升级之后" } }]
      ));
    }

    if (p.version !== "12.1") {
      risks.push(item("java-jump", p.services === "java" ? 4 : 3, p.services === "flow" ? 2 : 4,
        { en: "Java 21 and Jakarta EE 10", zh: "Java 21 和 Jakarta EE 10" },
        { en: "12.1 moves to a runtime based on Java 21 and Jakarta EE 10. Custom Java services written for an earlier release should be rebuilt and retested.", zh: "12.1 换到基于 Java 21 和 Jakarta EE 10 的运行时。为更早版本编写的自定义 Java 服务要重新构建并重新测试。" },
        ["bpm-1015-to-121.02", "java-patterns.09"],
        [{ href: "index.html#kb-java-patterns", label: { en: "KB: Java patterns", zh: "知识库：Java 模式" } }, { href: "examples/java-bpms/README.md", label: { en: "Java examples", zh: "Java 示例" } }]
      ));
    }

    if (p.mws === "caf") {
      risks.push(item("caf", 5, 5,
        { en: "Transform custom MWS / CAF applications", zh: "转换自定义 MWS / CAF 应用" },
        { en: "Deploying legacy custom applications to My webMethods Server 12.1 without transforming and validating them is not supported. Task application projects are imported into the new Designer, repaired with CAF Tools, and published to a 12.1 My webMethods Server.", zh: "不经转换和验证，就把旧的自定义应用部署到 My webMethods Server 12.1，是不受支持的。任务应用项目要导入新版 Designer，用 CAF Tools 修复，再发布到 12.1 的 My webMethods Server。" },
        ["bpm-1015-to-121.03"],
        [{ href: "upgrade.html", label: { en: "Upgrade planner: custom applications", zh: "升级规划：自定义应用" } }]
      ));
    }

    if (p.tasks !== "none" || p.mws === "inbox" || p.mws === "caf") {
      risks.push(item("task-engine", p.tasks === "high" ? 4 : 3, p.tasks === "high" ? 4 : 2,
        { en: "Human tasks need a Task Engine", zh: "人工任务需要 Task Engine" },
        { en: "Tasks appear in inboxes in My webMethods. The Task Engine REST API on My webMethods Server uses /rest/pub/opentask. From Integration Server, IBM says to use pub.task.taskclient, not the Task Engine web service.", zh: "任务出现在 My webMethods 的收件箱里。My webMethods Server 上的 Task Engine REST API 使用 /rest/pub/opentask。IBM 写明：要从 Integration Server 操作任务，应使用 pub.task.taskclient，不要用 Task Engine 的 Web 服务。" },
        ["tasks.01", "java-task-engine.01", "java-task-engine.08"],
        [
          { href: "tasks.html", label: { en: "Task Engine inbox", zh: "Task Engine 收件箱" } },
          { href: "examples/java-bpms/README.md", label: { en: "TaskEngineRestClient", zh: "TaskEngineRestClient" } },
          { href: "examples/task-engine-server/README.md", label: { en: "Local opentask server", zh: "本地 opentask 服务器" } }
        ]
      ));
    }

    if (p.mws === "none") {
      risks.push(item("post-mws", p.tasks === "none" && p.monitor === "basic" ? 2 : 5, 3,
        { en: "Post-MWS: know what the helm example actually removes", zh: "去掉 MWS 之后：先弄清 helm 示例到底拿掉了什么" },
        { en: "IBM's published Process Engine helm example treats My webMethods Server as optional. Human tasks use the Task Engine on My webMethods Server. Monitor's Process Instances UI is reached in My webMethods. The academy Run it for real stack does not include MWS, Task Engine or Business Rules.", zh: "IBM 公开的 Process Engine helm 示例把 My webMethods Server 标为可选。人工任务用的是 My webMethods Server 上的 Task Engine。Monitor 的流程实例界面在 My webMethods 里打开。学院「在真引擎上跑」栈不包含 MWS、Task Engine 或 Business Rules。" },
        ["bpm-1015-to-121.04"],
        [
          { href: "scenarios.html#sc-without-mws", label: { en: "Scenario: without MWS", zh: "场景：没有 MWS" } },
          { href: "run.html", label: { en: "Run it for real", zh: "在真引擎上跑" } }
        ]
      ));
    }

    if (p.deploy === "k8s") {
      risks.push(item("k8s", 3, 3,
        { en: "Containers: Process Engine helm example, MWS image is built by you", zh: "容器：Process Engine 有 helm 示例，MWS 镜像要自己构建" },
        { en: "IBM publishes a Process Engine helm example. There is no pulled MWS image in the 12.1 Docker pages; you build one from your own installation with mws-docker.sh.", zh: "IBM 公开了 Process Engine 的 helm 示例。12.1 Docker 页面没有可直接拉取的 MWS 镜像；要用 mws-docker.sh 从自己的安装构建。" },
        [],
        [{ href: "run.html", label: { en: "Run it for real", zh: "在真引擎上跑" } }, { href: "examples/run-for-real/README.md", label: { en: "Helm values sketch", zh: "Helm values 草稿" } }]
      ));
    }

    if (p.monitor === "full") {
      risks.push(item("monitor", 3, 2,
        { en: "Monitor, resubmit and audit", zh: "Monitor、重新提交和审计" },
        { en: "To resubmit you need a logging level that records the input pipelines of the steps you want to resubmit, and privileges to resubmit. Task history comes from the Task Engine audit (getTaskAudit) or the task archive.", zh: "要重新提交，日志级别必须能记录你想重新提交的那些步骤的输入 pipeline，并且你要有重新提交的权限。任务历史要从 Task Engine 的审计（getTaskAudit）或任务归档里取。" },
        ["repair.01", "diagnose.06", "history.04", "tasks.02"],
        [{ href: "chaos.html", label: { en: "Chaos Lab", zh: "故障注入实验室" } }, { href: "sandbox.html", label: { en: "BPM Sandbox Monitor", zh: "BPM 沙盒 Monitor" } }]
      ));
    }

    phases.push({
      id: "plan",
      title: { en: "1. Plan against IBM's path table and clock", zh: "1. 按 IBM 的路径表和截止日做计划" },
      items: [
        { en: "Confirm whether this estate can go directly to 12.1.", zh: "确认这套环境能不能直接升到 12.1。" },
        { en: "Keep cloned databases for the upgrade test.", zh: "升级测试使用克隆数据库。" }
      ]
    });
    phases.push({
      id: "platform",
      title: { en: "2. Platform: Java 21, Jakarta EE 10, custom code", zh: "2. 平台：Java 21、Jakarta EE 10、自定义代码" },
      items: [
        { en: "Rebuild and retest custom Java services.", zh: "重新构建并重新测试自定义 Java 服务。" },
        { en: p.mws === "caf" ? "Transform CAF / custom MWS applications before publishing them to 12.1." : "If you have no CAF apps, still retest My webMethods pages you do use.", zh: p.mws === "caf" ? "发布到 12.1 之前，先转换 CAF / 自定义 MWS 应用。" : "即使没有 CAF 应用，也要重新测试你仍在用的 My webMethods 页面。" }
      ]
    });
    phases.push({
      id: "mws",
      title: { en: "3. My webMethods Server and Task Engine", zh: "3. My webMethods Server 和 Task Engine" },
      items: p.mws === "none"
        ? [
            { en: "If you drop MWS, confirm you do not need My Inbox, Task Engine or the Monitor UI.", zh: "如果去掉 MWS，先确认你不需要 My Inbox、Task Engine 或 Monitor 界面。" },
            { en: "Post-MWS alternative for service-only processes: the minimal Process Engine stack in Run it for real.", zh: "只有服务步骤的流程，去掉 MWS 后的替代方案是「在真引擎上跑」里的最小 Process Engine 栈。" }
          ]
        : [
            { en: "Upgrade or keep My webMethods Server if you need Task Engine, My Inbox or Monitor.", zh: "如果需要 Task Engine、My Inbox 或 Monitor，就升级或保留 My webMethods Server。" },
            { en: "Practise claim, complete and REST queueing on the academy Task Engine page and local server.", zh: "在学院的 Task Engine 页面和本地服务器上练习认领、完成和 REST 排队。" }
          ]
    });
    phases.push({
      id: "cutover",
      title: { en: "4. Cut over, then post-upgrade checks", zh: "4. 切换，然后做升级后检查" },
      items: [
        { en: "Initialize each new My webMethods Server instance if MWS is in scope.", zh: "如果范围内有 MWS，初始化每一个新的 My webMethods Server 实例。" },
        { en: "Re-enable auto-startup only after the old products are stopped.", zh: "只有在旧产品都停掉之后，才重新打开自动启动。" }
      ]
    });

    components.push(
      { name: "Process Engine / WmPRT", href: "index.html#kb-engine", note: { en: "Quality of service, correlation, resubmit.", zh: "服务质量、关联、重新提交。" } },
      { name: "Task Engine /rest/pub/opentask", href: "index.html#kb-java-task-engine", note: { en: "REST for outside clients; Task Client inside IS.", zh: "外部客户端用 REST；IS 内部用 Task Client。" } },
      { name: "Java examples", href: "examples/java-bpms/README.md", note: { en: "Helpers, correlation, idempotency, TaskEngineRestClient.", zh: "辅助类、关联、幂等、TaskEngineRestClient。" } },
      { name: "JS Process Engine example", href: "examples/js-process-engine/README.md", note: { en: "Teaching engine: wait, correlate, resubmit.", zh: "教学引擎：等待、关联、重新提交。" } }
    );

    const riskScore = Math.min(100, Math.round(risks.reduce((s, r) => s + r.risk, 0) / (risks.length * 5) * 100));
    const effortScore = Math.min(100, Math.round(risks.reduce((s, r) => s + r.effort, 0) / (risks.length * 5) * 100));
    const band = riskScore >= 70 ? "high" : riskScore >= 40 ? "medium" : "low";

    return { profile: p, risks, phases, components, riskScore, effortScore, band };
  }

  function markdown(result, lang) {
    const zh = lang === "zh";
    const t = (pair) => (zh ? pair.zh : pair.en);
    const r = result || assess();
    const lines = [];
    lines.push(zh ? "# 升级与去 MWS 迁移评估报告" : "# Upgrade and Post-MWS migration assessment");
    lines.push("");
    lines.push(zh ? "个人项目，作者 Daniel Yuanpeng Xu。不是 IBM 官方评估。评分是学院自己的规划辅助（作者观点），IBM 事实都链到知识库条目。" : "Personal project by Daniel Yuanpeng Xu. Not an official IBM assessment. Scores are this academy's planning aid (Author's view). IBM facts link to knowledge-base ids.");
    lines.push("");
    lines.push(zh ? "## 环境画像" : "## Environment profile");
    DATA.fields.forEach((f) => {
      const opt = f.options.find((o) => o.id === r.profile[f.id]);
      lines.push(`- ${t(f.label)}: ${opt ? t(opt.label) : r.profile[f.id]}`);
    });
    lines.push("");
    lines.push((zh ? "## 风险与工作量" : "## Risk and effort") );
    lines.push(`- ${zh ? "风险分" : "Risk score"}: ${r.riskScore} / 100 (${r.band})`);
    lines.push(`- ${zh ? "工作量分" : "Effort score"}: ${r.effortScore} / 100`);
    lines.push("");
    lines.push(zh ? "## 风险明细" : "## Risk breakdown");
    r.risks.forEach((item) => {
      lines.push(`### ${t(item.title)}`);
      lines.push(t(item.detail));
      if (item.facts.length) lines.push((zh ? "事实：" : "Facts: ") + item.facts.map((id) => `\`${id}\``).join(", "));
      item.links.forEach((l) => lines.push(`- [${t(l.label)}](${l.href})`));
      lines.push("");
    });
    lines.push(zh ? "## 分阶段路线" : "## Phased roadmap");
    r.phases.forEach((ph) => {
      lines.push(`### ${t(ph.title)}`);
      ph.items.forEach((it) => lines.push(`- ${t(it)}`));
      lines.push("");
    });
    lines.push(zh ? "## 受影响的组件与示例" : "## Affected components and examples");
    r.components.forEach((c) => lines.push(`- [${c.name}](${c.href}): ${t(c.note)}`));
    lines.push("");
    lines.push(zh ? "公开资料缺口：12.1 升级指南没有单独的 Task Engine 专章；合同和许可证问题请问 IBM。" : "Public-source gaps: the 12.1 upgrade guide has no standalone Task Engine chapter; ask IBM about contract and licence questions.");
    lines.push("");
    return lines.join("\n");
  }

  return { assess, markdown, pick, DATA };
});
