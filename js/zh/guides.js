// 简体中文：知识库、使用指南、动手实验、故障排查、速查卡、开课教学（#68 第二批）。
// 菜单路径（如 My webMethods → My Inbox）保留英文，和产品界面一致；来源标题保留英文原名，链接指向英文官方文档。
(function (Z) {
  Z.done = (Z.done || []).concat(["knowledge", "howto", "lab", "trouble", "teach"]);

  Object.assign(Z.page, {
    "kb.h2": "IBM webMethods BPMS 知识库",
    "kb.lead": "实际使用者需要知道的 IBM webMethods BPMS 运行机制：版本、Process Engine 和它的服务质量设置、执行历史、Task Engine、Business Rules，以及一份设计清单。每个主题都引用公开文档。",
    "kb.up": "⏳ <strong>10.15 的支持在 2027 年 10 月 31 日结束。</strong><a href=\"upgrade.html?lang=zh\">升级规划</a>把 IBM 12.1 升级指南变成倒计时、准备度自查和分步计划，只用 IBM 官方来源。",
    "ht.h2": "IBM webMethods BPMS 使用指南",
    "ht.lead": "给每天和产品打交道的人准备的分步指南。选你的身份。每份指南最后都告诉你怎么确认成功了，并附上官方文档链接。",
    "ht.src": "菜单路径按 Software AG / IBM 公开文档；不同版本的界面文字可能略有不同，所以保留英文原名，方便你在产品里对照。",
    "lab.h2": "动手实验：",
    "lab.reset": "重来",
    "lab.before": "开始之前",
    "lab.src": "请用开发环境，千万不要用生产环境。菜单名称按 Software AG / IBM 公开文档，不同版本可能略有不同。你的进度只保存在这个浏览器里。",
    "lab.stuck": "卡住了？常见的坑",
    "lab.noenv": "没有环境？在这里练",
    "lab.lvl": "进阶：",
    "tr.h2": "故障排查",
    "tr.lead": "有东西不正常？找到症状，先查可能的原因，再按办法修。每一条都链接到官方文档。",
    "tr.ph": "搜症状，比如「收件箱」「Hot Deploy」「重新提交」",
    "tr.aria": "搜索故障排查",
    "te.h2": "开课教学 <span class=\"pill\">作者观点</span>",
    "te.print": "课前要打印的",
    "te.tips": "讲师提示",
    "te.kith": "🎲 不插电课堂套件",
    "te.kitp": "没有电脑？打印一张棋盘、几枚硬币和一套卡片，让各组围着桌子扮演 Process Engine、规则和 Sam 的收件箱，玩 40 分钟。他们自己写审计日志，中途用 Hot Deploy 改规则，处理突发事件，最后把日志和 Monitor 会显示的内容对照。<a href=\"kit.html?lang=zh\"><strong>打开课堂套件 →</strong></a>"
  });

  // ---------- 知识库 ----------
  Z.knowledge = {
    family: [
      ["Integration Server", "运行服务、适配器和 API 的运行时。Process Engine（WmPRT 包）就装在这里，规则项目也在这里执行。"],
      ["Designer", "基于 Eclipse 的开发工具，用来做 BPMN 流程、IS 服务、任务和业务规则。"],
      ["My webMethods Server (MWS)", "一个门户网站：任务收件箱、Monitor、管理功能，以及给业务分析师用的规则仓库。"],
      ["Process Engine", "在 Integration Server 里运行流程模型；把历史写进 Process Audit 数据库。"],
      ["Task Engine", "在 My webMethods Server 上运行人工任务：收件箱、分派、升级、审计、归档。"],
      ["Business Rules", "决策表、决策树和事件规则，在 Designer 里编写，部署到 Integration Server。"],
      ["Universal Messaging", "消息层，Process Engine 可以把它当作 JMS 提供方来传递流程中的步骤转移；Broker 已被弃用。"],
      ["Monitor / Optimize", "实例监控和重新提交；KPI 和业务活动监控。"],
      ["IBM Integration（原 webMethods Hybrid Integration）", "IBM 的混合控制平面和许可证，把 webMethods 的各个运行时和 IBM 其他集成产品放在一起；BPMS 仍然是这个环境里自己管理的运行时。"]
    ],
    topics: {
      releases: { title: "版本和生命周期",
        summary: "对今天大多数环境来说，有三个版本最重要：10.15（长期支持的本地部署版本）、11.1 和 12.1。",
        facts: [
          "webMethods 10.15 于 2022 年 10 月 18 日正式发布（GA）。",
          "10.15 的支持在 2027 年 10 月 31 日结束。付费的延长支持分两段：第一阶段到 2028 年 10 月 31 日，后续阶段到 2030 年 10 月 31 日（只含使用咨询和已知缺陷）。每个版本支持哪些操作系统，列在 IBM Clearing House 网站上的系统要求报告里。",
          "IBM webMethods 11.1 于 2024 年 9 月 13 日正式发布（GA）。",
          "IBM webMethods Integration 12.1 换成了基于 Java 21 和 Jakarta EE 10 的新运行时，增加了 FIPS 140-3 支持，也更容易在容器里运行。",
          "12.1 主要面向自己管理的、本地部署的、容器和混合部署；SaaS 则按 IBM 的持续交付模式更新。"
        ],
        practice: "在 2027 年 10 月之前尽早规划升级：盘点自定义 Java 服务、各个包和操作系统平台，并对照目标版本的系统要求逐个核对平台（比如 AIX 或 z/Linux）。" },
      engine: { title: "Process Engine 运行机制和服务质量",
        summary: "Process Engine 在 Integration Server 里运行，用「转移文档」（transition document）在步骤之间传递工作，可以在本机传，也可以经过消息层。",
        facts: [
          "服务质量是一种取舍：流程运行时把数据持久化，换来可靠性、可见性和可控性；放在易失的内存里，换来速度。",
          "服务质量开到最高时，流程是「有保证」的：出故障后能在正确的步骤恢复，并一直跑到结束。",
          "性能开到最高时，服务器故障后流程可能无法恢复，而且在 Monitor 里看不到、也控制不了。",
          "这些设置按流程模型分别设定，所以每个流程都可以落在两个极端之间的任何位置。",
          "Optimize Locally（默认开）：相邻步骤在同一台 Integration Server 上运行时，不发布转移文档。",
          "Volatile Transition Documents（默认开）：转移文档只放在内存里；更快，尤其是 2 MB 及以上的文档，但步骤进行到一半时消息层出故障，就不会自动恢复。",
          "Volatile Tracking（默认关）：流程状态只放在内存里；更快，但步骤进行到一半时服务器出故障，状态就会丢失；如果开着审计日志，Monitor 里的步骤迭代次数会不准。在集群里这个设置会被忽略。",
          "Process Engine 可以用 Universal Messaging 作为 JMS 提供方（默认地址 nsp://localhost:9000）；webMethods Broker 已被弃用。"
        ],
        practice: "长时间运行、需要审计的流程（审批、理赔）用有保证的设置；易失设置只留给短小、量大、可以重放的流程。还要记住：Monitor 能显示什么取决于流程的日志级别，设成 1 - None 时看不到流程状态。" },
      history: { title: "执行历史和审计",
        summary: "执行数据存在三个地方，其中只有两个是给你做分析用的。",
        facts: [
          "Process Engine 数据库保存引擎自己用的、实时的实例状态，不对外。",
          "Process Audit 数据库在大多以 PRA_ 开头的表里（少数表如 WMPROCESSDEFINITION 和 WMSERVICE 仍以 WM 开头）保存流程和步骤的状态、转移、记录的字段和错误；Monitor 读的就是它。",
          "具体写进去什么，取决于每个流程设置的日志级别（流程状态、步骤状态、转移、记录的字段）。",
          "在 10.15 里，任务状态默认不写进 Process Audit；任务历史要从 Task Engine 的审计（getTaskAudit）或任务归档里取。"
        ],
        practice: "一开始就定好日志级别和保留期限：它们决定了你将来能审计什么、能从中挖出哪些 agent 候选，以及多年后能向监管机构证明什么。" },
      tasks: { title: "Task Engine 和人的工作",
        summary: "流程里的人工任务，会变成 My webMethods Server 上 Task Engine 里的任务实例。每个任务经过一组状态，可以到期，可以由投票决定，也可以由决策表分配。",
        facts: [
          "任务出现在 My webMethods 的收件箱里；审计视图会显示对一个任务做过的每一个操作。",
          "Task Engine 的 Web 服务 getTaskAudit 返回一个任务实例的审计历史。",
          "任务实例可以归档到单独的数据源，用于长期审计。",
          "任务开始前是 New；定好时间开始的是 Scheduled，到时变成 Active。只有 Active 的任务会出现在用户收件箱里。Suspended（暂停）的任务对用户隐藏，只在 Task List Management 页面可见，恢复之前不评估任何事件和分配。",
          "Completed、Canceled 和 Error 是终止状态：这样的任务只剩删除一件事可做。任务也可以被设成 Expired。Scheduled 的任务只能在 Business Console 里或用 Task Engine 服务创建和修改。",
          "My webMethods 自带一条全局规则 Delete Task：任务处于 Completed、Canceled、Expired 或 Error 状态满七天（默认）就删除，每天运行一次。",
          "任务的 priority 是可选的，取值区分大小写：none、low、medium、high 或 critical。到了可选的 expireDate，Task Engine 把任务设成 expired；不设到期时间的任务永不过期。",
          "投票任务（在 My webMethods Server 上启用）让多个被分配人一起决定任务状态。阈值是百分比（默认 51%，向上取整）或固定人数，组和角色按其中每个人计数，只能在设计时修改。30 个被分配人时，51% 是 15.3，所以要 16 张相同的票；在那之前状态不变。",
          "任务分配可以来自 Business Rules 的决策表：在任务的 Assignments 页签加一个 Business Rule 被分配人，把表的输入映射到任务数据，再选出提供被分配人的输出。之后改这张表，所有用它的任务的分配都跟着变；任务运行前要把规则项目导出到运行环境。"
        ],
        practice: "设计任务时，把做决定所需的背景放在表单上，指定明确的负责角色，加上计时升级，并留一个记录结果的字段。结果要写回流程或业务系统，因为完成的任务默认七天后就被删除；审计要用就归档任务。有时限的任务设到期时间，再配一条到期就升级的规则；委员会式的决定用投票任务；审批人的分配放在一张共享的决策表里，业务改规则不用动流程。" },
      rules: { title: "webMethods Business Rules",
        summary: "Business Rules 把决策逻辑从流程图里拿出来，这样改决策不用重新部署流程。",
        facts: [
          "规则项目（rule project）是一个容器，装着数据模型、规则集、决策实体和动作。",
          "决策实体包括决策表、决策树和事件规则；规则集把相关的决策实体放在一起。",
          "在决策表里，每一列是条件（IF）或结果（THEN），每一行是一条规则。",
          "规则动作分为 Data、Service 和 Process 三种；包含人工决定点的决策表必须设为 Process Aware。",
          "规则项目先在 Designer 里本地测试，然后导出并部署到作为运行时的 Integration Server，还可以通过 My webMethods Server 的仓库共享给业务分析师。"
        ],
        practice: "把门槛、资格和分派路线放进由业务部门负责的决策表；如果需要全企业范围的治理、版本管理和大规模测试，可以考虑 IBM ODM 决策服务。" },
      "rules-config": { title: "规则引擎配置和规则任务",
        summary: "怎样把 webMethods Business Rules 接进流程，并以保持灵活的方式部署它们。",
        facts: [
          "规则引擎运行在 Integration Server 上（WmBusinessRules 包）。默认情况下，规则在装了 Process Engine 的那台 Integration Server 上运行；要在另一台 Integration Server 上运行，就在 Integration Server Administrator 里建一个名为 businessrulesruntime 的远程服务器别名（Microservices Runtime 上则用配置变量）。",
          "在 Designer 里，把一个 Rule Task 放到流程画布上（或者从 Rules Explorer 里拖一条规则过来）。在 Properties → Implementation 里把 Rule Type 设为 Rule Set 或 Decision Entity，再选中对应的资产。",
          "把流程变量映射到规则输入，再把规则输出映射回流程变量。输出通常交给紧接着的排他网关使用。",
          "包含人工决定（Task Action）的决策表必须标为 Process Aware；要映射 TaskData，让任务的输入输出和表的一致，ProcessData 只做向外映射（绝不能覆盖或丢弃它）。",
          "要在流程里使用规则动作，把流程的 Minimum Logging Level 设为 5（流程及所有步骤）。",
          "事件规则需要目标 Integration Server 上有对应的 JMS 触发器。",
          "Hot Deploy 可以在 My webMethods 的 Business Rules 界面里或通过 Deployer，把规则项目推到一台或多台 Integration Server；事先要在 Administration > My webMethods > System Settings > Business Rules Settings 里配置好 Integration Server 的连接（主机、端口、用户、密码）；集群或共用数据库组件的一组服务器，配一台就够了。",
          "规则任务的高级属性（Process Developer 模式下）包括 Integration Server Name、Allow Parallel Execution 和 Compensating 标记。"
        ],
        practice: "把规则输出设计成清楚的枚举值（APPROVE / REFER / REJECT）。生产环境中把规则引擎放在专用的、或者可以横向扩展的 IS 节点上。把流程审计（走了哪条路、花了多久）和规则决策日志（输入和结果）结合起来，才能把决定完整地解释清楚。" },
      "rules-to-odm": { title: "把 webMethods Business Rules 迁到 IBM ODM",
        summary: "两边概念大体对得上，但规则按什么顺序跑、什么时候停不一样，所以迁移是重建加并行对比，不是导出导入。",
        facts: [
          "webMethods 的规则项目装着数据模型、规则集、决策实体和动作。ODM 的规则写在业务对象模型（BOM）上，BOM 映射到执行对象模型（XOM）；规则打包成 ruleset，以 RuleApp 的形式部署到 Rule Execution Server。",
          "两边的决策表都是一行一条规则。ODM 的决策表从第一行跑到最后一行，条件满足的每一行都会执行它的动作。",
          "webMethods 的规则集是 Inferential（推理，默认）或 Sequential（顺序），规则集的模式会覆盖其中决策表自己的模式。单张决策表可以是 Inferential、Sequential All，或 Sequential First（第一条规则触发后就停）。",
          "ODM 在规则流的每个规则任务上设定顺序和停止方式：执行模式（Fastpath，自 V8.6 起是新建规则任务的默认值；Sequential；RetePlus，三者中唯一支持推理的）和退出条件（None 执行所有适用的规则；Rule 只执行第一条适用的规则；RuleInstance 只执行它的第一个实例）。",
          "webMethods 的规则可以通过 Service 和 Process 动作，在规则里直接调用 Integration Server 服务，或者启动、加入一个流程实例。",
          "My webMethods Server 有 REST 服务，能列出规则项目，并以 JSON 返回一张决策表。ODM 的 Business console 可以把 Excel 文件导入一张已有的决策表，但导入改不了表的结构。",
          "Integration Server 有一个 REST 服务，可以执行规则集或单个决策实体并返回结果。ODM 的 REST 执行服务用 JSON 运行已部署的 ruleset；用 XML 执行自 V8.11.1 起已弃用。",
          "Rule Execution Server 能为已部署的 ruleset 生成 OpenAPI 描述（YAML 或 JSON）。Integration Server 能用 Swagger 2.0 或 OpenAPI 3.0.x 文档生成 consumer REST API descriptor，自动生成一个流程步骤可以调用的连接服务。",
          "本站查阅的 IBM 和 Software AG 公开文档里，没有把 webMethods 规则项目转换成 ODM 项目的工具（2026 年 11 月 19 日核）。"
        ],
        practice: "一次搬一张决策表，先搬改得最勤、被最多流程共用的那张。先在 ODM 里重建表结构，再用 Excel 导入行，然后拿同一批历史输入分别调用两边的 REST 服务，结果全部一致才切换，旧规则保留以便回退。Service 和 Process 动作留在流程里，ODM 规则只返回决定。事件规则和推理规则集放到最后：它们需要 RetePlus 或重新设计。" },
      "rules-in-practice": { title: "Business Rules 实战：数据模型、测试、护栏和 REST",
        summary: "上线后的问题多半出在表外面：文档类型改了、边界没测、业务改表没有检查，以及同一条规则两种调用方式的默认值不同。",
        facts: [
          "规则是在 Integration Server 文档类型上写的。每个文档类型映射成一个数据模型，存在规则项目里；运行时，规则引擎用这个数据模型的实例。",
          "文档类型改了以后，在 Rules Explorer 里右键数据模型，选 Sync Data Model。文档提醒：文档类型的字段改动可能让决策实体失效。",
          "事件规则由一个事件和一个或多个结果组成。写法是 WHENEVER 某个事件源 CHANGED THEN 结果（10.11 起只有 CHANGED 这一种事件类型），变化来自其他事件规则或决策表；结果可以赋值，也可以执行动作。事件规则必须放在规则集里才能正常工作。",
          "规则可以在导出前在 Designer 里本地测试：用 Run As 运行决策表、决策树、事件规则或规则集，结果显示在 Results 视图。测试输入可以保存、再加载；启动配置可以设成启动时提示输入数据。",
          "数据提供服务是一个外部 REST 服务，分配给决策表的某一列，为单元格的下拉列表提供值和说明；STRICT 模式下只能选列表里的值。",
          "校验服务通过 POST 收到决策表的一列（JSON），返回若干条消息，每条带说明、行号，以及 ERROR 或 WARNING 两种严重程度之一。",
          "My webMethods 的 CSV 导入给已有决策表加规则：导入的行追加在最后一条规则之后，不会覆盖；列按位置对应，列数要和表一致（In Effect 列除外），导入的规则一律始终生效，动作结果列不能导入。",
          "Integration Server 的 REST 服务 POST …/businessrules/projects/invoke 接收 projectName、invocationTarget（RS/、DT/ 或 D3/）、inputs、desiredOutputs 和 createMissingInputs，后者默认为 false；项目不存在时 error 字段返回 404。流服务里用的 pub.businessrules.client:invoke 的 Create Missing Inputs 也默认为 false（10.7 起；10.5 时默认为 true）。",
          "要把 Business Rules 审计信息写进数据库表，给服务器加 Java 系统属性 RulesAuditingDBOnOff=On（比如在 Command Central 里）；这套做法不适用于 Microservices Runtime。一条「项目已部署」记录包括事件时间、关联 ID、Integration Server 的主机和端口，以及项目名。"
        ],
        practice: "把规则背后的文档类型当成契约：改字段名之前先查哪些规则项目在用，改完同步、修好失效的表、重跑测试。每个项目带一小组保存好的测试输入（每个边界、每种客户类型、一个缺输入），每次热部署前都跑一遍。业务自己改表时，枚举列配 STRICT 下拉，范围重叠这类跨行检查放进校验服务，CSV 只用来追加。REST 服务和流服务的 Create Missing Inputs 都保持默认的 false，调用之前先校验输入；上线前打开数据库审计。" },
      "cloud-deploy": { title: "在 IBM Cloud 上部署决策服务：Code Engine、ODM 和 Decision Optimization",
        summary: "流程周边的规则和优化在 IBM Cloud 上能放在哪：Code Engine 三种形态各有硬性时间上限；ODM 容器只支持认证的 Kubernetes，在 OpenShift 上支持最全；优化模型可以部署成托管的 Decision Optimization 作业。",
        facts: [
          "IBM Cloud Code Engine 把容器跑成函数、应用或作业，三者上限不同。函数最长运行 120 秒，请求体和响应体最大 5 MB。应用的超时默认 300 秒，最长 600 秒。作业默认运行 7,200 秒（2 小时），最长 86,400 秒（24 小时）。",
          "Code Engine 作业失败后默认重试 3 次，最多 5 次。",
          "应用的配置属性每更新一次，就生成一个新的修订版。Code Engine 除了当前生效的修订版，只保留最近的一个旧修订版，更早的修订版回不去。",
          "Code Engine 应用默认能接收来自公网、私网和同一项目内组件的请求。可见性可以收窄，比如只让同一项目里的 Code Engine 资源访问，再加上经虚拟私有端点（VPE）的私网访问。",
          "IBM Operational Decision Manager 容器只支持 CNCF 认证的 Kubernetes 平台，而且要用商用的 Kubernetes 引擎。IBM 只在 Red Hat OpenShift Container Platform 上做兼容性测试，并支持它的网络、负载均衡和安全等平台配置；在其他平台上，IBM 不能协助搭建环境（这份支持说明最后修改于 2020 年 10 月）。",
          "在 watsonx.ai Runtime 里，Decision Optimization 模型打包成 .tar.gz、.zip 或 .jar 归档，上传到部署空间。选好硬件规格和运行时（do_22.1 基于 CPLEX 22.1.1.0），然后向部署提交作业、查看作业状态。",
          "Decision Optimization 部署可选的硬件规格是 S（2 个 vCPU、8 GB）、M（4 个 vCPU、16 GB）、L（8 个 vCPU、32 GB）和 XL（16 个 vCPU、64 GB）。",
          "CPLEX 社区版能求解最多 1,000 个变量、1,000 个约束的问题（约束规划是 1000 × 1000 的搜索空间）。更大的问题要用带完整商用版的运行时或许可。"
        ],
        practice: "按最坏情况的求解时间选 Code Engine 形态，不按平均值：120 秒以内用函数，600 秒以内用应用，更长用作业或 Decision Optimization 部署。长作业要调低重试次数：默认 3 次，一直超时的话最多会跑四遍、花四倍的钱。上限、比例这类政策数字放在规则里，政策一改不用重建求解镜像；镜像用版本号打标签，不用 latest，每次更新后重跑一组黄金用例，因为只保留一个旧修订版。求解服务的可见性收窄到项目内，凭据放在 Code Engine 的 secret 里；上线前先数变量个数，免得被社区版的上限卡住。没找到 IBM 支持把 ODM 本体跑在 Code Engine 上的说明；生产环境的 ODM 用 ODM on Cloud 或 OpenShift。" },
      monitor: { title: "Monitor、重新提交和 Optimize",
        summary: "Monitor 是运维查找、修复、重跑流程实例的地方；Optimize for Process 在它之上加了 KPI 和分析。",
        facts: [
          "Monitor 在 My webMethods 里：Navigate > Applications > Monitoring。流程实例在 Monitoring > Business > Process Instances 下面。",
          "失败的实例可以从任何一个失败的步骤重新提交。已完成的实例，只能从实例开始执行之前就已设为可重新提交的步骤重新提交。",
          "重新提交之前，你可以修改某一步的 pipeline 数据，如果失败是坏数据引起的，这很有用。只有由 webMethods 执行的流程才能重新提交。",
          "Resubmit Closest：如果失败的步骤可以重新提交，就从它重跑，否则从它之前、离它最近的可重新提交且已经跑过的步骤重跑；Resubmit Earliest：从第一个可重新提交的步骤开始重跑这个实例余下的部分。",
          "Monitor 里的操作需要 My webMethods Server 管理员授予功能权限，比如 Business Monitoring > Resubmit 和 Business Monitoring > Modify and Resubmit。",
          "Designer 自带预定义的流程级 KPI（Volume、Cycle Time、Error Count），上传到 Optimize for Process，开发人员还可以加自定义 KPI；KPI 可以把业务数据和流程、步骤指标结合起来，比如「按客户统计的流程周期时间」。",
          "Process Analytics 页面（Monitoring > Business > Process Analytics）分析当天或前一天的流程活动。"
        ],
        practice: "上线之前就决定哪些步骤必须能重跑，并把它们设为可重新提交：已经在跑的实例没法再补加。Modify and Resubmit 权限要少给，因为它会改动线上数据。" },
      upgrade: { title: "从 10.15 升级",
        summary: "10.15 的支持在 2027 年 10 月 31 日结束。升级的做法是并排安装新版本，然后迁移数据库、配置和流程模型。",
        facts: [
          "IBM 每个版本都发布一份升级指南；12.1 的指南涵盖从 9.9 或更高版本升级到 12.1。指南里的升级路径表显示：10.1 到 11.1（包括 10.15）可以直接升级到 12.1，而 9.9、9.10 和 9.12 只能直接升级到 10.15；表里没有标出的路径，IBM 不测试也不支持。请使用目标版本的指南。",
          "先安装新版本，用 Database Component Configurator 迁移数据库组件，再用迁移工具或 Command Central（12.1 起已弃用）迁移产品配置、数据和资产。",
          "如果想在新环境里把进行中的实例跑完，或者重新提交已完成、已失败的实例，就要迁移 ProcessEngine 和 ProcessAudit 两个数据库组件。",
          "对于还有实例在跑的流程模型，在新版 Designer 里重新生成之前，先把它的版本号调高；在 My webMethods 里启用新版本时，如果问你要不要升级正在运行的流程，回答 No。",
          "迁移完成后，把 ProcessEngine 和 ProcessAudit 功能连到它们的数据库组件（Integration Server Administrator > Settings > JDBC Pools），重新加载 WmMonitor 包，并确认所有 webMethods Messaging 触发器都启用了文档获取。",
          "12.1 版的 Integration Server 升级前分析工具（Pre-Upgrade Analyzer，2026 年 7 月）会报告自定义包、自定义 Java 服务，以及依赖已变更或已弃用内置服务的地方。它按原样提供、不含支持，也不覆盖 Process Engine、Task Engine、My webMethods Server 或 CAF 的资产。",
          "从 11.1 和 12.1 起，IBM 去掉了大多数 webMethods 产品的许可证密钥；安装程序和 Update Manager 改用你的 IBMid 加授权密钥来核对授权。",
          "按交易量计费的合同，10.x 在升级前沿用上一份 Software AG 合同里定的交易时长（没写明就是 3 秒）；11.x 及以后一律按 60 秒算一笔交易。"
        ],
        practice: "先在生产环境的副本上演练。盘点正在进行中的实例，决定哪些必须在旧版本上跑完；规则项目、任务应用和 Monitor 权限要和流程模型一起规划。公开的分析工具只能估 Integration Server 那部分，BPM 那部分（流程模型、运行中的实例、任务应用、My webMethods 页面）要自己估；升级后合同类型意味着什么，要找 IBM 确认。" },
      "cluster": { title: "让 Process Engine 跑在多台服务器上",
        summary: "开发用一台 Integration Server 上的一个 Process Engine 就够了；生产环境通常有好几台。公开的指南描述了三种布局，服务器之间共享什么，决定了它们怎么表现。",
        facts: [
          "最简单的形态，是 Process Engine（WmPRT 包）装在一台 Integration Server 上，配自己的 Process Engine 数据库。指南说这对流程模型开发、测试或很小的方案够用；大多数流程方案会用两台或更多 Integration Server。",
          "在集群的 Integration Server 上，各个 Process Engine 共用一个 Process Engine 数据库，必须是外部 RDBMS。IBM 不支持一个 Process Engine 访问或共用多个数据库。",
          "在 Integration Server 集群里，每个节点都有已生成并上传的流程模型的全部步骤，消息层把每条流程消息只交给一台服务器，所以一个步骤只会运行一次。页面说的是 webMethods Broker（现已弃用）在做这件事；Universal Messaging 怎么做，待核。",
          "外部集群（external cluster）把流程分散到没有正式组成集群的 Integration Server 上。你要在每个 Process Engine 上打开 External Cluster 设置，它才会遵守集群规则，比如锁定步骤上下文；各节点仍然共用一个 Process Engine 数据库和同一个消息客户端前缀。",
          "分布式（非集群）模式下，每台服务器有自己的消息客户端前缀，你要把流程模型设计成让流程的特定部分在特定服务器上运行；各服务器的步骤加起来才是完整的流程，它们仍然共用同一个外部 Process Engine 数据库。",
          "My webMethods Server 上的 Task Engine 可以连到 Integration Server 集群里的任何一个 Process Engine，并和它们全部通信。在集群的 My webMethods Server 里，每个有人处理任务、或要处理 Process Engine 排进来的任务的节点，都要加上 Task Engine 服务器角色。",
          "Integration Server 上的 Task Engine 需要另一个 My webMethods Server 或 Business Console 节点来管理任务、提供任务界面；它注册为 My webMethods Server 集群的一个节点，并需要 Universal Messaging 做 JMS 和事件同步。一个集群里不能混用 Integration Server 上和 My webMethods Server 上的 Task Engine。",
          "本主题的 Process Engine 集群页面现在引用 12.1 的指南，其中分布式模式仍然以 webMethods Broker（已弃用）作为消息层；请对照你自己的消息层配置（2026 年 11 月 29 日）。"
        ],
        practice: "建模型之前先选好布局：分布式模式要把模型本身拆到各服务器上，另外两种布局里每个节点都能运行每个步骤。消息层规划用 Universal Messaging，不要用 Broker；每个节点配置一致，用外部集群的话每个节点都要打开 External Cluster，每个处理任务的 My webMethods Server 节点都要加 Task Engine 角色。在测试环境里，带着一个运行中的实例，试一次丢掉一个节点；并向 IBM 确认这些页面在 12.1 里是否仍然适用。" },
      "correlation": { title: "关联（correlation）：消息怎样找到它的流程实例",
        summary: "很多模型的很多实例同时在运行。关联就是把到达的文档匹配到正在等它的那个实例，或者启动一个新实例。",
        facts: [
          "许多流程模型的实例同时运行，所以文档到达时，Process Engine 必须判断它是发给哪个正在运行的实例；这件事就叫关联。",
          "任何接收输入的步骤都可以用关联，在 Designer 属性视图的 Correlation 页里设置。接收消息或信号的中间事件，以及没有设成「启动新实例」的接收任务，用它来加入一个正在运行的实例。",
          "消息启动事件、信号启动事件，以及设成 Allow this receive task to start new process instance 的接收任务，可以启动新实例；Designer 帮助说它们应该发起一次关联。",
          "关联有两种做法：指定传入文档里的一个字段作为关联键，不用写代码；或者写一个关联服务，也就是基于 pub.prt:CorrelationService 规范的 flow 服务，返回一个 ProcessCorrelationID。一个步骤也可以不用关联。",
          "Process Engine 把每个关联 ID 和一个流程实例 ID 配成对。关闭 Volatile Tracking 时，这些配对存在 Process Engine 数据库的 WMPRTXREF 表里；打开时则放在服务器内存里。",
          "文档的 ID 匹配到一个运行中的实例时，内容被载入，这个步骤作为那个实例的一部分运行。一个都匹配不到时，跟踪页面说引擎会新建一个流程实例 ID，连同关联 ID 一起保存，并启动一个新流程。",
          "Trading Networks 或 Integration Server 文档启动流程时，Process Engine 会自己建立关联。pub.prt.correlate:establishCorrelation、lookupCorrelation 和 deleteCorrelation 这几个服务让你自己管理，例如流程先由 Integration Server 文档启动、再等一份 Trading Networks 文档的时候。",
          "对中间的接收步骤，关联的重试行为在订阅触发器里设置，不在流程模型里。",
          "同一个模型的不同版本之间，不能改订阅过滤器，也不能改 Integration Server 文档类型。改了过滤器，就会和运行中的实例失去关联，并可能报「No trigger available for incoming document」错误。"
        ],
        practice: "关联字段用唯一而且稳定的业务键，比如订单号；只有需要逻辑时才写关联服务，例如用两个字段拼出键。要专门测一次没有匹配的情况：游离的或迟到的消息可能启动一个新实例，而不是报错。只要某个版本还有运行中的实例，就把订阅过滤器和文档类型当作固定不变。" },
      "audit-retention": { title: "审计数据的归档和删除",
        summary: "Monitor 读取的审计表只会越来越大。IBM 建议定期清理；做法有三种：Archive 数据库、分区，或者直接删除。",
        facts: [
          "IBM 建议定期清理 IS Core Audit Log 和 Process Audit Log 数据库里的审计数据，让日志写入保持快速。文档没有给出清理周期或保留期，要自己决定。",
          "归档（Archive）把审计数据移到 Archive 数据库，再从源头删掉；删除（Delete）从源头删掉，不留副本。两种做法之后，数据都不会再显示在 My webMethods 里，但归档过的数据仍然可以用 SQL 在 Archive 数据库里查。",
          "Monitor 的页面把审计数据分成两套：IS Core Audit Log 表（文档、流程、服务和服务器），以及 Process Audit Log 表，里面有 PRA_PROCESS、PRA_PROCESS_STEP、PRA_STEP_TRANSITION 这些流程和步骤数据，还有重新提交操作之类的控制数据。",
          "IS Core Audit Log 的数据只能归档到 Archive 数据库。Process Audit Log 的数据可以归档到 Archive 数据库，也可以用数据库分区；分区适合高交易量的系统，只管理 Process Audit Log 的数据，所以其他审计数据仍然需要 Archive 数据库。",
          "你可以在 My webMethods 的 Archive Audit Data 页面（Applications > Administration > Business > Data Management）、用 pub.monitor.archive 内置服务（可以在 Integration Server 上定时运行），或者在数据库客户端里运行存储过程来归档或删除。你设置数据保留多久，再选「Archive and Delete」或「Delete only」。",
          "四个存储过程干活：DOCUMENT_ARCHIVE、PROCESS_ARCHIVE、SERVER_ARCHIVE 和 SERVICE_ARCHIVE。PROCESS_ARCHIVE 负责上面列的 Process Audit Log 流程表，以及 IS Core Audit Log 里的 WMSERVICEACTIVITYLOG 和 WMERROR。",
          "每个存储过程都有 p_retaindays 或 p_retaindate（二选一）、p_action（默认 ARCHIVE，也可以是 DELETE）和 p_batchsize。PROCESS_ARCHIVE 和 SERVICE_ARCHIVE 还有 p_status：2 是 Completed，4 是 Failed，1024 是 Stopped（只用于流程），32768 是 Resubmitted；其他状态的数据留在源头。PROCESS_ARCHIVE 还有 p_modelid，可以把一次运行限制在指定的流程模型上。",
          "Integration Server 的 Service Monitoring 对 IS Core Audit 数据的建议是：每次运行尽量选最长的保留期，这样每次要搬的数据少。一次归档或删除太多，会让操作变慢，更容易发生锁问题，数据库、事务日志和临时表也会大幅增长。"
        ],
        practice: "上线前就决定：用户要在 Monitor 里看多久的实例，监管要多久的历史，并按第二个来归档，不是第一个。定期小批量运行，不要一年清一次；如果支持团队要把失败的实例保留得比完成的久，就用状态过滤；高交易量的流程可以考虑 Process Audit 分区。试一次查询 Archive 数据库，并写明谁可以运行，因为归档后的数据不再显示在 My webMethods 里。" },
      "task-rules": { title: "任务规则、事件和计时器",
        summary: "任务类型里带着一组规则，决定任务给谁、收件箱显示什么、时间过去之后会发生什么。它们在 Designer 里设置，带时间的事件需要维护。",
        facts: [
          "任务类型里的规则控制任务怎么分派、检测哪些任务事件。它们在 My webMethods 里显示成规则，但是在 Designer 里定义和配置。",
          "分派（Assignments，也叫路由规则）在某个条件发生时把任务分给用户、组或角色，例如任务被标成需要升级时分给经理，或者任务被激活时分给某个角色。",
          "事件（Events）在任务生命周期的某个时点触发动作，例如被接受、被分派、被取消或被暂停。过滤器（Filters）决定哪些任务出现在用户的收件箱里，例如隐藏已经被同角色其他成员接受的任务。",
          "变更规则（Change rules）在任务的状态或业务数据变化时起作用，例如任务状态变成 Expired 时删除任务，也可以给被分派的用户或角色发邮件通知。",
          "计划（Schedules）按时间或日期起作用：例如贷款申请在设定的期限内没有被接受就发邮件，或者在某个日期或时间间隔之后重新分派、升级任务，或者改变任务的优先级。",
          "日期/时间事件用固定日期或时间间隔；间隔可以按业务日历计算，也可以由一个 Integration Server 服务的输出得出。",
          "任务类型发布到 My webMethods Server 时，Task Engine 会存下日期/时间事件预先算好的触发时间。这些时间会过时，所以管理员要重新计算：对单个任务类型或所有任务类型手动计算，在重新发布任务类型时，或者按计划自动计算。",
          "在 My webMethods 里不能编辑任务类型的规则，但可以在 Task Engine Administration 页面查看，并调整规则的评估顺序。"
        ],
        practice: "每个有 SLA 的任务都加一条计划规则，先提醒再升级，并且发给角色，不要发给个人。日期逻辑集中放在一个地方，比如业务日历；把「重新计算日期/时间事件」写进发布清单和日常运维计划，避免提醒按过时的日期触发。把升级给了谁、结果如何，作为任务数据存下来。" },
      "process-design": { title: "流程设计构件：合流、超时、循环和复用",
        summary: "流程卡住或停不下来，多半出在几个建模选择上：一个步骤怎么合并进来的路径、超时后怎么办、一个步骤最多循环几次，以及一个流程怎么复用另一个流程。",
        facts: [
          "合流（join）决定有多条进来转移的步骤什么时候执行。OR 在任一进来的转移满足时执行，AND 要全部满足，COMPLEX 按自定义的合流逻辑。标准（同步）OR 从 Process Engine 8.0 起是默认；非同步 OR 只为兼容 7.x 保留。",
          "上游步骤没法结束时（比如失败了），它的转移就是未完成的（死路）。Process Engine 把未完成的输入当作 false，所以有两条进来转移的 AND 合流，只要其中一条未完成就永远满足不了；OR 合流只有在全部输入都未完成时才不满足。",
          "Process Engine 7.x 不评估未完成的转移，合流可能永远等下去，所以每个合流步骤都要设合流超时。从 8.0 起合流超时是可选的。流程调试器不支持未满足的 AND 合流。",
          "整个流程的超时到了，Process Engine 运行流程的超时处理步骤；没有的话，调用流程的错误处理任务；两者都没有，实例就失败。",
          "超时可以是固定时长、流程 pipeline 字段里的值，或者只算工作日和工作时间的业务日历，但不是每个地方都能三种都用。Join Timeout 转移只支持 AND 和 COMPLEX 合流；从 8.2 起不再有步骤超时转移：导入 8.1 及更早的流程时，它们会被换成中断或不中断的边界定时事件。",
          "步骤执行次数超过它的 Maximum Iterations 属性时，走 Step Iterations Exceeded 转移。它结束由转移构成的循环，并且压过其他所有转移，不管它们的条件是否成立。合流表达式在运行时失败时走 Unsatisfied Join 转移；从 9.7 起，步骤没有未满足合流处理时，它不会被升级。",
          "活动上的边界事件可以中断步骤，也可以让步骤继续。「允许事件中断步骤」这个选项只在边界定时、消息和信号事件上出现。Designer 的中断行为遵循 BPMN 规范，但不是所有事件类型和中断方式都支持；文档里有一张按活动类型列出的对照表。",
          "调用活动复用另一个流程模型。可调用流程用无开始事件开始，并在全局流程规格里定义输入输出。按 Process Engine 12.1 文档的说法，调用活动把整个 pipeline 交给这个开始事件，可调用流程会自动把结果 pipeline 还给父流程。",
          "子流程在同一个模型里。新加的子流程是 BPMN 子流程；webMethods 子流程已弃用。BPMN 子流程只把最后完成的那条分支的输出往下传，所以要显式汇合各条分支。"
        ],
        practice: "除非每条路径真的都要走完，否则优先用 OR 合流；每个 AND 合流都先想好某条上游失败了怎么办：合流超时，还是未满足合流处理。有截止时间的流程配自己的超时处理步骤，不要让它掉进通用的错误处理；SLA 用业务日历算。每个用转移画出来的重试循环都要有 Maximum Iterations 和一条转给人的 Step Iterations Exceeded 路径。用签名清楚的可调用流程复用逻辑，结果怎样回到父流程要在自己的版本上实测，BPMN 子流程结束前先汇合各条分支。" },
      "deploy": { title: "流程模型的构建、版本和部署",
        summary: "流程模型以带编号的版本进入运行中的服务器；在不同环境之间，则以 Asset Build Environment 构建的 composite 为单位，用 Deployer 部署。",
        facts: [
          "新流程从版本 1 开始，你可以在 Designer 里创建新版本；Version 值最长 50 个字符。一个版本可以只上传供分析，也可以构建后上传供执行。",
          "两种上传都会把流程信息写进 Process Audit 元数据表，你可以在 My webMethods Server 里看到：WMPROCESSDEFINITION（名称、ID、版本、服务质量设置、BPM 或 BAM 类型、启用状态）、WMSTEPDEFINITION、WMPROCESSIMAGE、WMSTEPTRANSITIONDEFINITION 和 WMCUSTOMFIELDDEFINITION。",
          "对构建成可执行的流程，Designer 还会把最近一次构建的内容记在生成回执（WMGENERATIONRECEIPT）里。Deployer 会把回执复制到目标环境，这样在那里重新生成时，可以清理上一个逻辑服务器上的旧资产，比如触发器和服务；没有回执，就没法清理。",
          "构建、上传并启用新版本之后，你可以把模型的任意或全部运行中实例升级到新版本。",
          "同一个模型的不同版本之间，不能改订阅过滤器和 Integration Server 文档类型；只要一个流程模型运行过实例，就不能在 My webMethods Server 里删除它。",
          "如果一个部署集里有同一个模型的多个版本，并且在目标上启用了不止一个，最后部署的那个版本最终是启用的；要在 Monitor 里确认启用的是正确的版本。",
          "基于仓库的部署：Asset Build Environment 把开发环境或版本控制系统里的资产构建成 composite，存进仓库，Deployer 再把它们部署到目标服务器或服务器组。基于运行时的部署从 10.5 起已弃用；文档要求改用 Asset Build Environment 和基于仓库的部署。",
          "composite 是一个压缩文件，装着某一个运行时组件的资产定义和依赖，每次构建还会生成一个 ACDL 描述文件，是 Deployer 读取的 XML 清单。可部署的组件包括 Process Engine（BPM Process Development）、Task Engine、My webMethods Server、Optimize、Integration Server、Business Rules 和 Universal Messaging。",
          "每天或持续构建时，把 Asset Build Environment 装在单独的构建机上；它的 build-number.xml 会给资产逐次编号，也可以用版本控制的修订号。BPM 构建可以按流程 ID、流程版本，或两者一起限定范围。",
          "对于动态引用的流程，Deployer 算不出依赖，要你自己部署。它一次也不能显示超过 2,500 个资产，所以文档建议用较小的部署集；只有在 Integration Server 上构建成可执行的模型才能被选中。"
        ],
        practice: "只走一条流水线：流程项目提交到版本控制，在构建机上用 Asset Build Environment 构建 composite，通过 Deployer 先部署到测试再到生产，并在 Monitor 里确认启用的是哪个版本。凡是会影响运行中实例的改动，都要升版本号；订阅过滤器和文档类型保持稳定；把动态引用的流程写进部署清单。" },
      "bpm-1015-to-121": { title: "从 10.15 到 12.1，BPM 改了什么",
        summary: "从 10.15 升到 12.1，不只是产品升级，还是两次 Java 平台跳跃：11.1 换到 Java 17 并更新了 My webMethods Server，12.1 换到 Java 21 和 Jakarta EE 10。",
        facts: [
          "IBM webMethods BPM 12.1 于 2026 年 5 月 4 日正式发布（GA）。",
          "各版本的 Java：从 10.11 起 BPMS 组件运行在 Java 11 上，10.15 全部用 Java 11 编译；11.1 所有 webMethods BPM 运行时支持 Java 17；12.1 换到基于 Java 21 和 Jakarta EE 10 的运行时。",
          "11.1 里，My webMethods Server 升到 Jetty 9.4.x 和 JavaServer Faces 2.3.9，用户目录改用 UnboundID LDAP（取代 Netscape SDK），支持 IPv6，并支持 Exchange Online 和 Microsoft 365 邮件的 OAuth 认证。",
          "11.1 里，Integration Server 上的 Task Engine 为自动化流程加了轻量的人工任务管理，可以在纯集成场景里运行，所有核心功能都有 REST 接口。",
          "Business Rules 10.15 把规则审计事件标为弃用（仍可把审计信息写进数据库表），并移除了外部事件规则，因为它依赖的事件驱动架构（EDA）从 2018 年 4 月起就已弃用。现有规则项目会自动升级，也可以在 Designer 或 My webMethods 里手动升级。",
          "从 10.11 起，Business Rules 运行在 Java 11 上，只接受 ISO 8601 和 Java 预定义的日期时间格式，用了其他日期格式的规则要改。",
          "webMethods Broker 从 10.2 起已弃用，改用 Universal Messaging；webMethods 子流程（8.2.2 及更早版本的模型在用）也已弃用，改用 BPMN 子流程。",
          "IBM 关于 CVE-2025-53689（jackrabbit-spi-commons）的安全公告列出受影响的版本：My webMethods Server 10.15 到 Fix 6、11.1 到 Fix 2。",
          "本站查阅的 12.1 公开资料讲了平台变化（Java 21、Jakarta EE 10、FIPS 140-3、容器），但没有 BPM 专门的新增或移除功能清单（2026 年 11 月 19 日核）。"
        ],
        practice: "把这次升级当成平台迁移来规划，而不只是产品升级：Java 从 11 到 17 再到 21；Jakarta EE 10 下自定义 Java 或 CAF 代码要从 javax 改成 jakarta。迁移前先找出用了自定义日期格式或外部事件规则的规则，转换旧的 webMethods 子流程，换掉 Broker，并把 My webMethods Server 打到最新补丁。Integration Server 部分用 12.1 Pre-Upgrade Analyzer 扫描；My webMethods 页面、任务应用和 LDAP 登录要单独测试，因为扫描工具不覆盖它们。" },
      fixes: { title: "让 12.1 保持最新补丁：Update Manager、补丁镜像和安全公告",
        summary: "12.1 的补丁通过 IBM webMethods Update Manager 安装。IBM 自己的页面建议先测试补丁，再用补丁镜像安装生产环境，这样每台服务器拿到的正是你测试过的那些补丁。",
        facts: [
          "IBM webMethods Update Manager 12.0 是管理 12.1 补丁和支持补丁的独立工具。它要装在被更新产品所在的同一台机器上，可以管理 10.5 及以上版本的安装。",
          "在线模式下，Update Manager 连接 Passport Advantage Online，所以需要能上网（直连或通过代理）和有效的凭据。IBM 的下载页面写明：用户名填你的 IBMid 邮箱，密码填授权密钥；密钥在 IBM Dashboard 的 Container Software & Entitlement Keys 里创建。",
          "同一个 IBM 页面说，安装程序和 Update Manager 可以从 IBM Fix Central 下载，并且你们的网络团队要放行 sdc.webmethods.io 和 cdn.sdc.webmethods.io。",
          "Passport Advantage Online 只提供每个补丁的最新版本，而镜像会原样保留你下载进去的版本。IBM 建议用镜像，让各套安装长期保持一致；从镜像安装的机器，空闲磁盘至少要有镜像大小的两倍。",
          "不能上网的机器，可以让 Update Manager 生成一份清单，列出它的产品和已装补丁；把清单拷到能上网的机器上，再做出包含所需补丁的镜像。",
          "IBM 建议先在开发或测试环境验证补丁，再推到生产；并且从验证过的环境做补丁镜像，用它安装生产环境。",
          "Update Manager 会安装选中的补丁，以及它们依赖的其他补丁。如果某个产品打补丁前必须停机，Update Manager 会要产品的连接信息，替你把它停掉。",
          "每装一个补丁都会生成一份备份，可以用它卸载这个补丁、回到上一个补丁版本。如果删掉了最新版本的备份，就再也卸载不了最新的补丁。",
          "产品版本过了维护截止日期之后，只有买了延长维护才能看到最新的补丁。已经同时装有 IBM webMethods 和 Software AG 产品的安装，不能再往里装补丁。",
          "IBM 把安全公告发在 IBM Support 页面上，公告里提到的补丁用 Update Manager 安装。公告里的「受影响的产品和版本」只打算列出仍受支持、没有过支持期或保修期的版本。"
        ],
        practice: "补丁只朝一个方向走：先测试，再推广。先在开发或测试环境装补丁，读每个补丁的 readme，从这套测试过的安装做补丁镜像，再用镜像装生产。保留最新的补丁备份以便回退，并定期查看 IBM 的安全公告。为 2027 年 10 月 31 日做好准备：版本过了支持期以后，安全公告不打算再列出它，最新补丁也要靠延长维护。" },
      security: { title: "BPM 的用户、角色和登录",
        summary: "人通过 My webMethods Server 进入 BPM：它的目录决定你是谁，角色把人归组，权限决定能看什么、能改什么，底下的服务则由 Integration Server 的 ACL 把守。",
        facts: [
          "My webMethods Server 把系统目录服务里的用户、组和角色存在自己的数据库里；IBM 说它适合用户和组数量不多的情况。它也能连接外部的 LDAP、ADSI 或 ADAM 目录；把数据库接成外部数据源之后，还能把数据库当目录用。",
          "安装后，集群用户账户是 WEBM_CLUSTERUSER，口令是 manage。不要删除它；在集群的一个节点上改口令，然后重启所有节点才会生效。",
          "角色成员可以是静态的，像组一样逐个指定；也可以是动态的。My webMethods Users 角色默认只包含 My webMethods Server 管理员，其他用户都要你自己加进去。",
          "单点登录基于 SAML，用户必须在来源服务器和目标两边都存在。使用第三方身份提供方时，My webMethods Server 是 SAML 使用方，身份提供方是 SAML 授权方。也支持 Kerberos；Kerberos 登录失败时，会退回到表单登录页。",
          "My webMethods Server 可以要求用基于时间的一次性口令（TOTP）做双因素认证。口令复杂度策略只对系统目录有效，对外部目录服务无效。",
          "访问权限决定用户能看到什么；功能权限决定能改什么，而授予功能权限的前提是先授予访问权限。只有 My webMethods Server 管理员角色的成员，才能授予重新提交这类 Monitor 操作。",
          "Monitor 还能限制用户可以操作哪些业务流程、服务或文档。IBM 把这叫作基于内容的访问，或数据级安全，要分配给角色。",
          "使用集中用户管理时，要在托管 Monitor 的 Integration Server 上，把 My webMethods Users 角色加进 MonitorAdministrators 和 MonitorUsers 两个 ACL。Task Engine 的权限涵盖任务交互的三个方面；WmTaskClient 包里的服务由一个 Integration Server ACL 把守，默认是 Internal。",
          "在 12.1 里，给 Integration Server 打开 FIPS 140-3 模式的方法是把环境变量 WM_ENABLE_FIPS 设成 true 并重启。之后口令最少 10 个字符；IBM 也写明 Integration Server 本身不算通过 FIPS 140 认证。"
        ],
        practice: "把 My webMethods Server 接到公司目录，用 SAML 单点登录，让大家用平常的账号登录。第一天就改掉 WEBM_CLUSTERUSER 的口令。Resubmit、Modify and Resubmit 这类 Monitor 操作通过角色授予，不要直接给某个人，再用数据级安全收窄范围。如果需要 FIPS 140-3，要按产品逐个规划：IBM 为 Integration Server 和 Universal Messaging 写了文档，这里查过的页面没有写 My webMethods Server、Process Engine、Task Engine 或 Monitor 的（2026 年 11 月 29 日核对）。" },
      containers: { title: "容器：IBM 为 BPM 12.1 写了什么",
        summary: "IBM 发布了经过认证的 Integration Server、Microservices Runtime 和 Universal Messaging 镜像。My webMethods Server 以及装在它上面的 Task Engine，要你自己从配置好的安装做成镜像。",
        facts: [
          "认证的 Integration Server 镜像（比如 ibm-webmethods-integration-integrationserver:12.1）基于 Red Hat Universal Base Image 9 Minimal；Microservices Runtime 镜像有 ubi9-minimal 和带 musl JDK 的 Alpine 两种。IBM 的 12.1 页面写明，许可证密钥不适用于 webMethods 12.1 产品，以后的补丁或版本可能重新引入。",
          "这些页面里没有可以直接拉取的 My webMethods Server 镜像：MWS/tools/docker/bin 里的 mws-docker.sh 脚本会从你自己的安装生成 Dockerfile 和镜像。只有单实例安装可以容器化；IBM 建议用完全配置好、所有应用和附加产品都已装好的安装来构建。",
          "镜像默认带 Database Component Configurator，所以 My webMethods Server 容器启动时会执行数据库脚本，并尝试迁移数据库；设置 SKIP_DCC 变量可以跳过这一步。每个容器启动时还会检查数据库连通性、数据库完整性和卷的一致性，任何一项失败，容器就退出。",
          "数据卷存放搜索索引和 Task Engine 轻量事件队列里的事件，不能在不同容器之间复用。容器提供 /health 端点；带 Task Engine 的容器默认会检查能否连到托管 Process Engine 的 Integration Server。",
          "装在 My webMethods Server 上的 Task Engine 实例随它一起容器化。在 Integration Server 或 Microservices Runtime 容器里，WmTaskClient 包在启动时通过 application.properties 文件配置。",
          "把 BPM 包复制进镜像，并不会把流程元数据写进那个环境的 Process Audit 库。在 WmPRT 主页上打开 Upload Model（Advanced > Upload Model）后，Process Engine 可以自己部署这些元数据。",
          "My webMethods Server 的容器集群不能混搭（容器加物理机或虚拟机）。集群交给 Docker 原生方式和 Kubernetes 这类编排工具；在 Kubernetes 上，IBM 说要用 StatefulSet 和 Ingress 对象来定义 My webMethods Server。"
        ],
        practice: "把容器当成一条构建流水线，而不是下载。Integration Server、Microservices Runtime 和 Universal Messaging 用 IBM 的认证镜像；My webMethods Server 从完全配置好的安装自己构建镜像，并打开 Upload Model，让流程元数据进到审计库。每个 My webMethods Server 容器给独立的数据卷和日志卷，并盯住 /health。这里查过的页面，除了 StatefulSet 和 Ingress 那一句，没有 BPM 组件在 Kubernetes 上的 Helm chart 或支持声明（2026 年 11 月 29 日核对）；定方案之前请先问 IBM。" },
      "ha-backup": { title: "高可用和备份",
        summary: "集群能分摊工作，但它本身扛不住数据库的故障。IBM 的页面把数据库、Universal Messaging 和一致的备份放在可用性的中心。",
        facts: [
          "My webMethods Server 集群是双活（active/active）的：所有节点同时运行、共用一个数据库，并通过 Universal Messaging 交换 JMS 事件来同步缓存。没有设置 Universal Messaging URL，或者它不可用时，节点会进入维护模式。",
          "一个集群只有一个前端 URL（Front End URL），放在负载均衡后面，负载均衡必须使用粘性会话。集群本身不提供高可用：数据库服务器必须具备故障切换能力。",
          "如果所有 Notification 节点都宕了，通知请求会在队列里不断堆积。部署到一个节点的组件，不会自动部署到其他节点。",
          "Process Engine 的配置不会在集群里自动同步：要在每个节点上分别设置。在集群或分布式的 Integration Server 环境里，JMS 的 Connection Client ID 必须在所有节点上一致。",
          "集群里至少要有一个 Process Engine 节点打开 Storage Cleaner，最好是好几个；如果一直没有节点在跑它，重新加入的节点可能要传输大量数据，导致内存不足。",
          "Universal Messaging 的双活集群需要 51% 的 realm 才能正常组成集群。所有节点要在同一时间段内备份；复制 realm 的数据目录之前要先停掉它，因为在运行中备份可能得到不一致或损坏的数据。",
          "My webMethods Server 数据库里还存着 Task Engine 的任务状态、分配和业务数据。IBM 建议定期清理 IS Core Audit Log 和 Process Audit Log 两个库里的审计数据；归档后的数据仍然可以在 Archive 库里用 SQL 查询。",
          "关于升级，IBM 写明：备份之前要停掉所有连着数据库组件的产品；My webMethods Server 的安装目录要和它的数据库一起备份；在线上数据库上原地升级有风险，回退也复杂。"
        ],
        practice: "从下往上设计可用性：先是能故障切换的数据库，再是至少三个 realm 的 Universal Messaging 集群，然后才是上面的 Integration Server 和 My webMethods Server 集群。准备一份节点清单，让每个 Process Engine 的设置和 Client ID 都一致；在不止一个节点上打开 Storage Cleaner；组件要部署到每个 My webMethods Server 节点。数据库、安装目录和 Universal Messaging 的数据要一起备份，并在真正需要之前演练一次恢复。" },
      iwhi: { title: "IBM Integration（原 webMethods Hybrid Integration，IWHI）",
        summary: "IWHI 现在以 IBM Integration 的名字销售，是 IBM 的集成产品，有一个统一的混合控制平面。它把各种运行时放在一起集中管理；BPMS 继续在它所管理的 webMethods 环境里运行。",
        facts: [
          "IBM 在 2025 年 5 月 6 日的 IBM Think 大会上发布 webMethods Hybrid Integration，2025 年 6 月正式上市。",
          "IBM 把它定位为一个覆盖本地和多云环境的集成产品，用一个混合控制平面做集中管理、排障、治理和身份认证。",
          "混合控制平面覆盖 IBM、第三方和混合环境的运行时，点名了 App Connect、API Connect、webMethods 和 IBM MQ；可以在本地、多云或边缘，SaaS 或自管。",
          "它端到端监控 API、事件、消息和集成；MQ 交易可以在控制平面上追踪。",
          "自管的 webMethods Integration Server 运行时可以登记到混合控制平面，并从那里远程管理。",
          "IBM 现在把它叫作 IBM Integration，注明前身是 IBM webMethods Hybrid Integration 和 IBM Cloud Pak for Integration：IBM Integration SaaS 用按用量计费的点数；IBM Integration Software 由客户自管，按授权计费（有按容量的版本，2026 年 8 月起为 16.2.1，也有按用量的版本）。",
          "IBM Integration 的产品页把能力分成六组：AI 网关、应用集成、B2B 集成、事件与消息、文件与数据传输、API 管理。其中没有 BPM；webMethods BPM 12.1 仍是单独的产品。",
          "IBM 2026 年 7 月的公告还说，现有的 REST API 不用改业务逻辑就能变成模型上下文协议（MCP）工具，并由 IBM DataPower Interact Gateway 作为 agent、模型和工具之间的控制点。",
          "发布公告还加入了 AI Gateway，并为模型上下文协议（MCP）打下基础；公告和控制平面页面都没有提到 BPM、流程实例或人工任务。"
        ],
        practice: "和 IBM 团队沟通时用新名字 IBM Integration。把它看成套在现有 webMethods 环境外面的一层，而不是 BPMS 的替代品：Process Engine 仍然在 Integration Server 里运行，人工任务仍然在 My webMethods Server 上。长时间、以人为中心的流程留在 BPMS，以集成为主的工作交给 IWHI，绝不把 IWHI 说成必须迁移的去处。承诺「一个界面看全部」之前，先问 IBM：BPMS 的流程和任务状态能不能在控制平面里看到。" },
      agents: { title: "IBM 各流程产品里的 agent 与人工任务",
        summary: "IBM 好几个产品已经能让 AI agent 发起工作，同时让人留在环节里。webMethods BPM 目前有任务 API，但没有公布 MCP 接口。",
        facts: [
          "watsonx Orchestrate 2026 年 3 月的版本给流程里的表单加了人员选择器，可以把任务指派给具体同事，还加了日期字段和校验规则；IBM 举的用途包括文件审阅和跨部门审批。",
          "IBM Business Automation Workflow 26.0.0.0（2026 年 7 月）让 AI agent 通过标准的 MCP 接口发现、发起和管理流程、案例和任务。",
          "Cloud Pak for Business Automation 25.0.1（2025 年 12 月）为各项能力（包括流程、内容和决策）运行符合 MCP 的本地服务器，并让流程能直接调用 watsonx Orchestrate 的 agent。",
          "webMethods Integration（SaaS，2026 年 6 月）把工作流和 flow 服务通过 Streamable HTTP 开放成 MCP 工具；开放成工具的服务可以停用、再启用。",
          "在 webMethods BPM 12.1 里，Task Engine 的 Web 服务 API 让客户端程序新增、删除、查找和更新任务。本站核对过的 IBM 12.1 文档和公告里，没有面向 BPM 流程或任务的 MCP 接口（2026 年 11 月 17 日核对）。"
        ],
        practice: "想让 agent 今天就能用现有的 BPMS 流程：把发起流程和 Task Engine 的操作做成服务，通过集成层发布成工具，人仍然在原来的收件箱里处理。让规则做决定，转人工的交给人，并记下规则版本，做法同下面的设计清单。" },
      checklist: { title: "实践者的设计清单",
        summary: "十条检查，都来自产品真实的运行方式。",
        facts: [
          "先把顺利的主路径画出来；只把例外交给人。",
          "每一个可能变化的门槛都放进规则，绝不写在网关条件里。",
          "按流程选服务质量：需要审计的工作用有保证的设置，只有可以重放的流程才用易失设置。",
          "打开步骤日志，并记录将来解释结果时需要的决策字段。",
          "把任务结果作为数据记下来，而不只是「任务已完成」。",
          "每一个有 SLA 的人工任务，都要加计时器和升级。",
          "上线之前就规划好审计的保留和归档。",
          "让服务步骤具有幂等性，这样失败的步骤可以安全地重新提交。",
          "流程和规则项目一起管理版本，一起测试。",
          "对 agent：让它提议，让规则决定，把转人工的事交给人，并记录规则版本。"
        ],
        practice: "在设计评审和升级之前，都用这份清单过一遍。" }
    },
    ui: { comp: "组件", what: "在 BPMS 方案里做什么", sources: "来源：", practice: "实践建议：", synth: "以上主题的归纳；作者的实践观点。",
      reviewed: "最近一次对照来源核对：", dg: "示意图：" }
  };

  // ---------- 使用指南 ----------
  Z.howto = {
    roles: {
      user: { role: "业务用户", title: "在 My webMethods 里处理你的任务",
        who: "审批人、个案处理人员、核保员：任何会从流程里收到人工任务的人。",
        steps: [
          ["打开 My Inbox", "登录 My webMethods，打开 My Inbox。这里列出分配给你的所有任务，包括直接分给你的，以及通过你所在的角色或组分给你的。"],
          ["找到任务", "用 Inbox Search 面板筛选（比如按任务类型或日期），然后打开任务，查看它的详情和数据。"],
          ["接受任务", "点 Accept，任务就归你了。发给一个组的任务会出现在每个成员的收件箱里；一旦有人接受，其他人就不能再接。有些任务类型在你打开时会自动接受。"],
          ["处理工作", "填好任务的数据字段。Submit 只保存修改、不结束任务；Complete 保存并把任务标为 Completed，流程才能继续。"],
          ["处理不了？转交", "在收件箱里把任务转交（Delegate）给同事。每次转交都会记进审计日志，同事要先接受才能处理。"]
        ],
        check: "任务显示 Completed，流程走到下一步。任务的审计视图里列出对它的各次操作（比如接受、更新）和时间。",
        tip: "把结果记在任务的数据字段里，而不是写在评论里。这样以后才能做报表和自动化。" },
      dev: { role: "流程开发人员", title: "建模、构建并启用一个流程",
        who: "在 Software AG Designer 里搭流程的开发人员和架构师。",
        steps: [
          ["切到 Process Developer 模式", "只有在 Designer 的 Process Developer 模式下，才能构建流程并上传到服务器执行。"],
          ["画出流程", "画 BPMN：开始事件、活动、网关和泳道。为每个活动选择它怎么运行：一个 Integration Server 服务、一个人工任务，或者一个调用 webMethods Business Rules 规则集或决策实体的规则任务。"],
          ["设置日志和服务质量", "决定 Process Engine 记录什么、怎样传递工作。用到规则动作的流程，日志级别必须是「5 - Process and all steps」。服务质量的设置见知识库。"],
          ["构建并上传", "Build and Upload，上传以便执行。Designer 会在 Integration Server 上生成运行时元素（步骤、触发器、转移条件），并更新映射服务。"],
          ["启用执行", "默认情况下，新上传的版本不会自动启用。在 My webMethods 里启用这个版本（勾选 Execution Enabled，再点 Save），或者在 Designer 里设置「构建后自动启用」。同一个模型一次只能启用一个版本。"],
          ["跑一次测试", "启动一个实例（比如发送它的启动文档），然后在 Monitor 里跟踪它。"]
        ],
        check: "实例出现在 Process Instances 里并走到 Completed，每一步的状态都有记录。",
        tip: "把门槛放在规则里，不要写在网关条件里，这样业务人员改它就不用重新构建。" },
      analyst: { role: "业务分析师", title: "安全地修改一条业务规则",
        who: "上线后维护决策表的分析师和政策负责人。",
        steps: [
          ["拿到规则项目", "规则项目在 Designer 里创建，再导出到 My webMethods Server 的仓库。有权限的用户就可以在浏览器里修改。"],
          ["打开并锁定", "在 Business Rules 界面里打开决策表，并把它锁定，免得别人同时修改。"],
          ["修改决策表", "修改运算符和数值、调整规则顺序，或者设一个「生效」日期，让新政策从指定的那天开始。"],
          ["保存并校验", "保存。部署前，系统会检查规则项目里有没有空白、重叠、缺失和冗余的规则；把它报出的错误都改掉。"],
          ["Hot Deploy", "点 Hot Deploy，把整个规则项目推到 Integration Server。有未保存的修改或有错误时，这个按钮是灰的。"]
        ],
        check: "Hot Deployment Results 对话框显示成功，下一个流程实例就会用新规则做决定。",
        tip: "部署前，先配置好到 Integration Server 的管理员连接：Administration → My webMethods → System Settings → Business Rules Settings → Add Integration Server（10.15 里叫 webMethods Business Rules Settings）。" },
      ops: { role: "运维", title: "监控、修复、重新提交",
        who: "让流程保持健康的支持和运维团队。",
        steps: [
          ["找实例", "打开 Process Instances，查看实例和它们的步骤，可以按流程、状态或时间搜索。"],
          ["打开有问题的实例", "在 Process Instance Detail 页面可以 Stop（停止）、Suspend（暂停）或 Resume（恢复）。除了 Completed、Failed、Failed (Escalated) 和 Suspended 状态的实例，其他实例都可以暂停；Stop（停止）对 Completed、Failed、Failed (Escalated) 和 Stopped 以外的实例都可用。"],
          ["修好后重新提交", "Resubmit 用来修复并重跑失败的实例。如果失败的步骤可以重新提交，实例就从那里继续；否则从它之前最近的、可重新提交且已经跑过的步骤继续。需要的话，先修改 pipeline 数据，再 Resubmit。"],
          ["疏通卡住的任务", "有人不在时，用 Task List Management 把任务转交或重新分派。"],
          ["检查权限", "停止 / 暂停 / 恢复、重新提交、修改后重新提交，是三种不同的功能权限，由 My webMethods 管理员授予。"]
        ],
        check: "实例回到 Running 或 Completed，你做的控制操作（暂停、恢复、重新提交、停止）出现在实例的历史里。",
        tip: "把服务步骤设计成跑两遍也没问题（幂等），这样重新提交永远不会重复付款或重复下单。" }
    },
    demo: [
      ["先讲问题", "从这里开始 → 第 1 步，在「没有 BPMS」和「有 BPMS」之间切换。", "申请会丢，事后谁也说不清一个决定是怎么做的。BPMS 让每个申请都在轨道上运行，并留下记录。", "我们到底为什么需要一个流程平台？"],
      ["说清谁管什么", "从这里开始 → 第 2 步，分两三项工作。", "流程推动工作，规则做决定，人处理例外，agent 负责阅读和提议。", "AI 放在哪里，才不会失去控制？"],
      ["让 agent 变安全", "从这里开始 → 第 3 步，拖动自动批准上限，给对方看日志。", "政策一改，结果就跟着变，而且规则版本被记录下来。这正是审计人员和监管机构要看的。", "我们能让 AI 处理钱或客户的事吗？"],
      ["跑一个真流程", "模拟器 → 开始、下一步，批准核保员的任务。", "每一步都写下审计历史：就是你以后的报表和 agent 分析要用的那些表。", "它跑起来是什么样子？"],
      ["展示深度", "知识库 → Process Engine 服务质量，再看 Business Rules。", "每一项设置都有文档、有出处，连它在取舍什么都写清楚了。", "它够不够成熟，能不能承载我们的关键流程？"],
      ["展示日常使用", "使用指南 → 业务分析师。", "业务分析师改一条规则，然后 Hot Deploy，不需要开发人员重新构建流程。", "业务改一条政策能有多快？"]
    ],
    ui: { demoTab: "给客户演示（10 分钟）", demoH: "客户演示脚本 <span class=\"pill\">作者观点</span>",
      demoLead: "六个节拍，大约十分钟。点那一步，说那句话，你就回答了客户心里真正想问的问题。", say: "这样说：", answers: "回答的问题：",
      source: "来源：", worked: "看到这些就说明成功了：", tip: "提示：" }
  };

  // ---------- 动手实验 ----------
  Z.lab = {
    title: "30 分钟做出你的第一个流程",
    scenario: "搭一个小小的采购审批流程。一个申请进来，审批人在 My webMethods 里接受，然后批准或拒绝，你在 Monitor 里跟踪这个实例。",
    flow: ["收到申请（消息开始事件）", "审批申请（人工任务）", "批准了吗？（排他网关）", "已批准 / 已拒绝（结束事件）"],
    prereqs: [
      "装有 webMethods BPM 流程开发功能的 Software AG Designer",
      "一台装了 Process Engine 的 Integration Server，以及一台装了 Task Engine 的 My webMethods Server（开发环境，千万不要用生产环境）",
      "一个可发布的 Integration Server 文档类型，用来表示申请，比如包含 id、amount 和 requester 的 PurchaseRequest",
      "一个 My webMethods 用户或角色，用来当审批人"
    ],
    stages: {
      create: { t: "创建项目和流程", steps: ["创建一个流程项目（Process Project）。", "在里面创建一个名为 PurchaseApproval 的流程。名字不要以「wm」开头，结尾也不要有空格。"],
        check: "新流程打开时是一张空白画布，项目出现在 Solutions 视图里（看不到就刷新一下视图）。" },
      start: { t: "用一个文档启动流程", steps: ["加一个消息开始事件。把 Receive Protocol 设为 Subscription（用于可发布的文档）。", "把 Receive Document 设为你的 PurchaseRequest 文档类型。把文档类型直接拖到这一步上，就会自动填好。"],
        check: "开始事件显示 PurchaseRequest 是它的接收文档。" },
      task: { t: "加上审批任务", steps: ["加一个活动，把标签改成「Approve request」。标签会变成任务类型的名字，所以要独一无二。", "把它实现为一个人工任务。", "把任务分给你的审批人用户或角色，并在任务的业务数据里加一个决定字段（APPROVE 或 REJECT）。"],
        check: "这一步显示人工任务图标，任务类型出现在 Solutions 视图里。" },
      route: { t: "按决定分路", steps: ["在任务后面加一个排他网关，再加两个结束事件：Approved 和 Rejected。", "在每条出去的转移上设一个条件，检查任务的决定字段。"],
        check: "从开始事件出发的每一条路都能走到一个结束事件。" },
      build: { t: "构建、上传并启用", steps: ["切到 Process Developer 模式，然后构建并上传流程以便执行。", "Designer 提示时，把任务类型部署到 Task Engine。默认设置就是「提示」。", "启用新版本以便执行。新上传的版本默认不启用。"],
        check: "构建报告（Build Report）没有错误，版本显示为 Execution Enabled。" },
      run: { t: "启动一个实例", steps: ["发布一个 PurchaseRequest 文档，比如用一个小的测试 flow 服务。它的订阅触发器会启动一个新的流程实例。"],
        check: "几秒钟内，审批人的 My Inbox 里就会出现一个「Approve request」任务。" },
      work: { t: "以审批人的身份处理任务", steps: ["用审批人账号登录，打开任务并 Accept。", "把决定设为 APPROVE，点 Complete。流程拿到任务结果，继续往下走。"],
        check: "任务从待处理收件箱里消失，显示为 Completed。" },
      watch: { t: "在 Monitor 里跟踪实例", steps: ["找到你的实例，打开详情，查看每一步的状态。"],
        check: "实例状态是 Completed，路径经过 Approve request 走到了 Approved。" }
    },
    pitfalls: [
      ["流程一直不启动", "版本没有启用执行，或者发布的文档不是开始事件的接收文档。"],
      ["审批人的收件箱里没有任务", "任务类型没有部署，或者分给了别的用户或角色。"],
      ["出现两个同名任务", "沿用默认标签的步骤会生成重复的任务类型名；给每个步骤起一个唯一的标签。"],
      ["Monitor 里看不到实例", "流程的日志级别太低：设成 1 - None 时，Monitor 里看不到流程状态（见知识库 → Process Engine）。"],
      ["某一步失败了", "修好原因，然后在 Monitor 里重新提交（见使用指南 → 运维）。"]
    ],
    practice: [
      ["模拟器", "simulator", "跑一遍贷款流程：它走的是同样的模式：开始、规则、人工任务、网关、结束，并且会写审计日志。"],
      ["使用指南", "howto", "读一读「业务用户」和「流程开发人员」两份指南，看看每个阶段在日常工作里是什么样子。"]
    ],
    levelup: "下一步，用一张决策表代替审批人对小额申请的判断：低于上限自动批准，超过的转人工。然后用 Hot Deploy 修改上限（使用指南 → 业务分析师）。",
    ui: { min: "分钟", checkpoint: "检查点：", source: "来源：", symptom: "症状", cause: "可能的原因和办法",
      count: (n, m) => `已完成 ${n} / ${m} 步`, complete: "：实验完成！" }
  };

  // ---------- 故障排查、速查卡、开课教学 ----------
  Z.support = {
    areaNames: { All: "全部", "Start and deploy": "启动和部署", Tasks: "任务", Rules: "规则", "Monitor and operations": "监控和运维" },
    trouble: [
      { s: "流程已经构建并上传，但从来没有启动过实例。",
        check: ["这个版本启用执行了吗？新上传的版本默认不启用，而且同一个模型一次只能启用一个版本。", "发布的文档是开始事件的接收文档吗？"],
        fix: "启用这个版本，或者把 Designer 设成每次构建后自动启用。然后发布正确的启动文档。" },
      { s: "在 Designer 里找不到 Build and Upload。",
        check: ["只有在 Process Developer 模式下，才能构建并上传以便执行。"],
        fix: "切换到 Process Developer 模式再试。" },
      { s: "我上传了新版本，但正在跑的实例还在用旧版本。",
        check: ["启用新版本会停用之前启用的那个。新实例用新版本；正在跑的实例保持原来的版本，除非你升级它们。"],
        fix: "启用新版本时，如果对你的流程是安全的，可以选择升级正在运行的实例。" },
      { s: "实现任务之后，出现奇怪的命名错误或重复的任务名。",
        check: ["流程名不应该以「wm」开头，结尾也不应该有空格。", "人工任务步骤的标签会变成任务类型的名字，所以沿用默认标签会产生重复。"],
        fix: "给流程改名，并在实现之前给每个人工任务步骤起一个唯一的标签。" },
      { s: "提示「You cannot accept this task.」（你不能接受这个任务）",
        check: ["很可能已经有别人接受了。默认情况下，一个任务只能由一个人接受。"],
        fix: "打开任务的 Details View，看看是谁接受的；如果它应该归你，请对方释放（Release）它。" },
      { s: "我转交了一个任务，但同事没法处理它。",
        check: ["转交不会改变接受人：如果你之前接受了它，它仍然是你的。", "同事需要有这个任务类型的访问权限和功能权限。"],
        fix: "释放任务，让同事可以接受它；并请管理员检查任务的访问权限。" },
      { s: "任务没有出现在应该收到它的人的收件箱里。",
        check: ["看看它分给了谁：一个用户、一个组还是一个角色。分给组和角色的任务会出现在每个成员的收件箱里。", "任务类型有没有随流程一起部署？"],
        fix: "改正分派对象，或者部署任务类型后重新构建。", where: "任务编辑器 → 分派；Build and Upload" },
      { s: "Process Audit 表里没有任务历史。",
        check: ["在 10.15 里，任务状态默认不写进 Process Audit。"],
        fix: "从 Task Engine 的审计（getTaskAudit）或任务归档里读取任务历史，或者打开任务日志。", where: "Task Engine 审计 / 归档" },
      { s: "Hot Deploy 按钮是灰的。",
        check: ["决策实体有未保存的修改或有错误时，Hot Deploy 是不可用的。"],
        fix: "保存，运行校验，把它列出的错误都改掉，再部署。" },
      { s: "Hot Deploy 时没有可以部署的 Integration Server。",
        check: ["管理员必须先在 My webMethods 里配置好 Integration Server 连接。"],
        fix: "在 Business Rules Settings 下添加 Integration Server（每个集群加一台就够了）。" },
      { s: "规则任务里的事件规则从来没有触发。",
        check: ["规则任务里的事件规则，需要对应的 Integration Server 上有 JMS 触发器。"],
        fix: "在那台服务器上创建或启用 JMS 触发器。", where: "Integration Server → JMS 触发器" },
      { s: "用到规则动作的流程，表现和设计的不一样。",
        check: ["用到规则动作的流程，日志级别必须是「5 - Process and all steps」。", "包含人工决定的决策表必须设为 Process Aware。"],
        fix: "调高日志级别；如果决策表会启动任务，就把它重新建成 Process Aware。", where: "流程属性；决策表设置" },
      { s: "我在 Monitor 里看不到某个实例，或者看不到它的步骤详情。",
        check: ["流程的日志级别可能太低：设成 1 - None 时，Monitor 里看不到流程状态。", "Volatile Tracking 不会让实例消失，但开着审计日志时，步骤迭代次数会不准。"],
        fix: "对需要监控的流程，关掉 Volatile Tracking、调高日志级别，然后重新构建。", where: "流程属性 → 服务质量和日志" },
      { s: "Suspend、Resubmit 或 Stop 按钮不见了。",
        check: ["停止 / 暂停 / 恢复、重新提交、修改后重新提交，是三种不同的功能权限。"],
        fix: "请 My webMethods 管理员授予这些权限。" },
      { s: "某个实例不能暂停（Suspend）。",
        check: ["Completed、Failed、Failed (Escalated) 和已经 Suspended 的实例不能暂停。"],
        fix: "对于失败的实例，应该修好原因后重新提交。" },
      { s: "重新提交后，实例从一个出乎我意料的步骤重新开始。",
        check: ["如果失败的步骤不可重新提交，实例会从它之前最近的、可重新提交且已经跑过的步骤继续。", "如果没有任何步骤可重新提交，「Resubmit Earliest」什么也不会做。"],
        fix: "在设计时就把幂等的步骤设为可重新提交，并从正确的步骤重新提交。" }
    ],
    cheats: {
      user: { role: "业务用户",
        actions: [["看我的工作", "My webMethods → My Inbox"], ["接一个任务", "Task → Accept"], ["保存但不结束", "Task → Submit"], ["做完了", "Task → Complete"], ["交给别人", "My Inbox → Delegate（如果你已经接受了，先释放）"]],
        rules: ["先接受再处理，免得重复做。", "把结果记在任务字段里，不要写在评论里。", "转交一个已接受的任务时，记得释放它。"],
        check: [
          { q: "分给你所在组的任务，谁能看到？", a: ["只有组长", "每个成员都能看到，直到有人接受", "在分派之前谁都看不到"], c: 1, e: "分给组和角色的任务会出现在每个成员的收件箱里；一旦有人接受，其他人就不能再接。" },
          { q: "Submit 做什么？", a: ["完成任务", "保存数据但不完成", "删除任务"], c: 1, e: "Submit 更新任务数据但不改变状态；Complete 才把它标为 Completed。" },
          { q: "你转交了一个自己已经接受的任务。同事能接受它吗？", a: ["能，马上就能", "要等你释放之后", "永远不能"], c: 1, e: "转交不会改变接受人；释放任务，被转交的人才能接受。" }
        ] },
      dev: { role: "流程开发人员",
        actions: [["新建流程", "Designer → File → New → Process"], ["做一个人工任务", "Step → Create Implementation → New Task"], ["用文档启动", "Message start event → Receive Document"], ["构建", "Process Developer 模式 → Build and Upload"], ["打开开关", "My webMethods → Administration → Business → Business Processes → Execution Enabled"]],
        rules: ["实现之前，先给每个人工任务步骤起一个唯一的标签。", "门槛放在规则里，不要写在网关条件里。", "每次上传后都要启用版本。"],
        check: [
          { q: "在哪里能用 Build and Upload？", a: ["Designer 的任何模式下", "只有 Process Developer 模式下", "只有在 My webMethods 里"], c: 1, e: "构建并上传以便执行，需要 Process Developer 模式。" },
          { q: "一个流程模型同时能启用几个版本？", a: ["一个", "两个", "不限"], c: 0, e: "启用新版本会停用之前启用的那个。" },
          { q: "从一个步骤新建任务时，什么会变成任务类型的名字？", a: ["一个随机 ID", "这个步骤的标签", "流程名"], c: 1, e: "Designer 用步骤的标签当任务类型名，所以先给每个步骤起一个唯一的标签。" }
        ] },
      analyst: { role: "业务分析师",
        actions: [["找到规则", "My webMethods → Business Rules → 决策实体"], ["不让别人同时改", "Decision Entity Editor → Lock"], ["定好政策生效日", "Decision Entity Editor → In effect"], ["检查质量", "Verify rule project"], ["上线", "Decision Entity Editor → Hot Deploy"]],
        rules: ["改之前先锁定，改完再解锁。", "部署前把所有校验错误都改掉。", "有生效日期的政策变化，用「In effect」日期。"],
        check: [
          { q: "Hot Deploy 为什么是灰的？", a: ["今天是周末", "有未保存的修改或有错误", "有流程正在运行"], c: 1, e: "决策实体有未保存的修改或有错误时，Hot Deploy 不可用。" },
          { q: "校验在找什么？", a: ["拼写", "空白、重叠、缺失和冗余的规则", "性能"], c: 1, e: "校验会检查规则项目里有没有空白、重叠、缺失和冗余的规则。" },
          { q: "改规则需要重新构建流程吗？", a: ["需要，每次都要", "不需要：Hot Deploy 规则项目就行", "只有周一需要"], c: 1, e: "Hot Deploy 把规则项目推到 Integration Server；流程模型保持不变。" }
        ] },
      ops: { role: "运维",
        actions: [["找实例", "My webMethods → Monitoring → Business → Process Instances"], ["暂停或停止", "Process Instance Detail → Suspend / Resume / Stop"], ["修好后重跑", "Process Step Detail → Resubmit"], ["疏通任务", "Monitoring → Business → Tasks → Task List Management"], ["申请权限", "Administration → System-Wide → Permissions Management"]],
        rules: ["先修好原因，再重新提交。", "只重新提交跑两遍也安全的步骤。", "每个控制操作都有记录，所以写下你为什么这么做。"],
        check: [
          { q: "哪种实例不能暂停？", a: ["正在运行的", "已完成的", "在等任务的"], c: 1, e: "Completed、Failed、Failed (Escalated) 和 Suspended 状态的实例不能暂停。" },
          { q: "失败的步骤不可重新提交。重新提交会从哪里开始？", a: ["从头开始", "从之前最近的、可重新提交且已经跑过的步骤", "哪里都不会"], c: 1, e: "Monitor 会从之前执行过的、最近的可重新提交步骤继续。" },
          { q: "Resubmit 按钮不见了。为什么？", a: ["浏览器缓存", "你没有 Resubmit 功能权限", "流程太老了"], c: 1, e: "Resubmit 是单独的功能权限，由 My webMethods 管理员授予。" }
        ] }
    },
    klass: {
      title: "半天工作坊：从零到跑起你的第一个流程",
      audience: "6 到 20 人：新用户、开发人员，或者一个客户团队。每人需要一台笔记本电脑；做实验的人还需要开发环境。",
      agenda: [
        ["0:00", 20, "为什么需要流程平台，为什么是现在", "start", "一起做第 1 到 3 步；在「谁管什么」小游戏里投票。"],
        ["0:20", 25, "IBM webMethods 一览", "overview", "讲一遍产品家族表，再看架构。"],
        ["0:45", 25, "它真实的运行方式", "knowledge", "讲 Process Engine 的服务质量和 Business Rules；问大家「换成你的流程，你会怎么选？」"],
        ["1:10", 15, "一起跑一个流程", "simulator", "用投影仪跑贷款模拟器；把审计日志念出来。"],
        ["1:25", 10, "休息", "", ""],
        ["1:35", 60, "动手实验", "lab", "两人一组按 8 个阶段做；讲师拿着「常见的坑」表在教室里巡视。"],
        ["2:35", 15, "按身份看日常使用", "howto", "每组选一份身份指南，分享一个技巧。"],
        ["2:50", 10, "自测和收尾", "quiz", "做身份自测或测验；发放速查卡。"]
      ],
      print: ["不插电课堂套件（kit.html）：棋盘用 A3，卡片和审计日志表用 A4，每组一套",
        "阅读版 → 第 7 章实验单（每组一份）", "每人一张身份速查卡（使用指南 → 速查卡 → 打印）", "给讲师的故障排查表"],
      tips: [
        "问每个团队他们实际在跑哪个流程，整个上午都用它当例子。",
        "给客户讲时，用 10 分钟演示脚本开场，知识库讲得比实验更久一些。",
        "没有环境？用模拟器代替实验，再拿实验单在纸上走一遍。",
        "要讲清楚：这是一门独立课程，不是 IBM 官方培训。"
      ]
    },
    ui: { shown: (n, m) => `显示 ${n} / ${m} 个问题`, checkFirst: "先查这些", fix: "解决办法：", source: "来源：",
      none: "没有找到。换个词试试，或者<a href=\"https://github.com/Xudaniel/webmethods-bpms-academy/issues/new\" target=\"_blank\" rel=\"noopener\">请我们加一条</a>。",
      cheat: (r) => `${r}速查卡`, golden: "黄金法则", printBtn: "打印这张速查卡", checkYou: (r) => `自测：${r}`, right: "答对了。", notQuite: "还差一点。",
      byline: "IBM webMethods BPMS 学院 · 作者 Daniel Yuanpeng Xu· xudaniel.github.io/webmethods-bpms-academy · 独立课程，与 IBM 无隶属关系",
      time: "时间", min: "分钟", module: "模块", how: "怎么上", total: "分钟合计" }
  };

  // ---------- 本批示意图 ----------
  Object.assign(Z.dgCap, {
    "rule-task-hot-deploy": ["用 Hot Deploy 修改一条规则", "在 Designer 里做好的规则项目被导出到 My webMethods Server 仓库；分析师在浏览器里编辑、校验，然后 Hot Deploy 到 Integration Server 上的规则引擎。流程模型保持不变。"],
    "instance-states": ["流程实例的状态和运维操作", "运维在 Monitor 里暂停、恢复、停止和重新提交实例。Completed、Failed、Failed (Escalated) 和 Suspended 的实例不能暂停，Stopped 的实例不能再停止；失败的实例应该修好后重新提交。"],
    "lab-process": ["实验里的采购审批流程（BPMN）", "消息开始事件 → 人工任务 → 排他网关 → 两个结束事件。蓝色令牌表示一个申请走了「已批准」这条路。"],
    "trouble-flow": ["排查流程图：流程不启动", "按顺序查三个常见原因：构建、启用执行、启动文档。"],
    qos: ["服务质量：要「有保证」还是要「快」？", "切换 Process Engine 的三个设置。默认值：Optimize Locally 开，Volatile Transition Documents 开，Volatile Tracking 关。"]
  });
  Object.assign(Z.dg, {
    // Hot Deploy
    "Hot Deploy path for a business rule": "业务规则的 Hot Deploy 路径", "rule project": "规则项目", "export": "导出", "repository": "仓库",
    "edit in the browser": "在浏览器里编辑", "Business Rules UI": "Business Rules 界面", "lock · edit table · verify": "锁定 · 编辑表 · 校验",
    "Rules Engine on Integration Server": "Integration Server 上的规则引擎", "(WmBusinessRules package)": "（WmBusinessRules 包）",
    "rule task calls": "规则任务调用", "Running process": "运行中的流程", "model unchanged": "模型不变",
    // 实例状态
    "Process instance states": "流程实例状态", "Running": "运行中", "Suspend": "暂停", "done": "完成", "step fails": "步骤失败",
    "Suspended": "已暂停", "Failed": "已失败", "Resume": "恢复", "fix + Resubmit": "修复 + 重新提交", "Stop": "停止", "Stopped": "已停止",
    "Stop also works on a running instance.": "运行中的实例也可以直接停止。", "Completed, failed or stopped: no suspend.": "已完成、已失败或已停止的：不能暂停。",
    // 实验流程
    "Purchase approval process": "采购审批流程", "Request": "申请", "received": "已收到", "Approve": "批准", "user task": "人工任务",
    "Approved?": "批准了吗？", "yes": "是", "no": "否", "Approved": "已批准", "Rejected": "已拒绝",
    // 排查流程图
    "Process won't start flowchart": "流程不启动排查图", "Built and uploaded": "构建并上传", "without errors?": "没有错误吗？",
    "Process Developer": "Process Developer", "mode → Build": "模式 → Build", "and Upload": "and Upload", "Version Execution": "这个版本启用了",
    "Enabled?": "Execution Enabled 吗？", "Enable it in": "在 My webMethods", "My webMethods": "里启用它", "→ Save": "→ Save",
    "Published the start": "发布的是开始事件的", "event's receive document?": "接收文档吗？", "Publish the": "发布", "right document": "正确的文档",
    "An instance should start —": "应该会启动一个实例：", "follow it in Monitor → Process Instances": "在 Monitor → Process Instances 里跟踪它",
    "Still nothing? Check logging level and volatile tracking.": "还是没有？检查日志级别和 Volatile Tracking。",
    // 服务质量
    "More guaranteed": "更有保证", "Faster": "更快", "you": "你", "Defaults shown. Per process model; see the sources in this topic.": "显示的是默认值。按流程模型分别设置；出处见本主题的来源。",
    "Status lost if a server fails mid-step; Monitor's step iteration count becomes inaccurate.": "步骤进行中服务器出故障，状态会丢失；Monitor 里的步骤迭代次数会不准。",
    "Process status persisted; recovers after a server failure.": "流程状态已持久化；服务器出故障后可以恢复。",
    "If messaging fails mid-step, no automatic recovery.": "步骤进行中消息层出故障，不会自动恢复。",
    "Transition documents persisted; recovers after messaging failures.": "转移文档已持久化；消息层故障后能恢复。",
    "Adjacent steps on one server skip the messaging round-trip.": "同一台服务器上的相邻步骤，省去经过消息层的来回。",
    "Every transition goes through messaging: slower, more traffic.": "每次转移都经过消息层：更慢，流量更大。",
    "Maximum quality of service: guaranteed, recoverable, fully visible.": "最高服务质量：有保证、可恢复、完全可见。",
    "Maximum speed: use only for short, replayable flows.": "最快速度：只用于短小、可重放的流程。",
    "Fast, but blind in Monitor: think twice for auditable work.": "快，但在 Monitor 里看不见：需要审计的工作要三思。",
    "Balanced: the default trade-off.": "平衡：默认的取舍。"
  });
  Object.assign(Z.dgUi = Z.dgUi || {}, { flow: "展开流程图：流程不启动", timeline: "工作坊时间轴。", tlCap: (t) => `共 ${t} 分钟；动手实验占了上午的三分之一。` });
})(window.ZH);
