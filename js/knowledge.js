// IBM webMethods BPMS knowledge base. Every topic lists facts with a public source.
// Bilingual fact catalog: each fact is { id, en, zh, sources[], reviewed }.
// Topic title/summary/practice stay { en, zh }. Localized for window.LANG at the end of this file.
// Glossary and quiz Chinese still come from js/zh overlays.
window.KNOWLEDGE = {
  family: [
    { name: { en: "Integration Server", zh: "Integration Server" }, role: { en: "Runtime for services, adapters and APIs. Hosts the Process Engine (package WmPRT) and executes rule projects.", zh: "运行服务、适配器和 API 的运行时。Process Engine（WmPRT 包）就装在这里，规则项目也在这里执行。" } },
    { name: { en: "Designer", zh: "Designer" }, role: { en: "Eclipse-based development tool for BPMN processes, IS services, tasks and business rules.", zh: "基于 Eclipse 的开发工具，用来做 BPMN 流程、IS 服务、任务和业务规则。" } },
    { name: { en: "My webMethods Server (MWS)", zh: "My webMethods Server (MWS)" }, role: { en: "Portal for task inboxes, Monitor, administration and the rules repository for business analysts.", zh: "一个门户网站：任务收件箱、Monitor、管理功能，以及给业务分析师用的规则仓库。" } },
    { name: { en: "Process Engine", zh: "Process Engine" }, role: { en: "Executes process models inside Integration Server; writes history to the Process Audit database.", zh: "在 Integration Server 里运行流程模型；把历史写进 Process Audit 数据库。" } },
    { name: { en: "Task Engine", zh: "Task Engine" }, role: { en: "Runs human tasks on My webMethods Server: inboxes, assignment, escalation, audit, archive.", zh: "在 My webMethods Server 上运行人工任务：收件箱、分派、升级、审计、归档。" } },
    { name: { en: "Business Rules", zh: "Business Rules" }, role: { en: "Decision tables, decision trees and event rules authored in Designer and deployed to Integration Server.", zh: "决策表、决策树和事件规则，在 Designer 里编写，部署到 Integration Server。" } },
    { name: { en: "Universal Messaging", zh: "Universal Messaging" }, role: { en: "Messaging layer the Process Engine can use as its JMS provider for process transitions; Broker is deprecated.", zh: "消息层，Process Engine 可以把它当作 JMS 提供方来传递流程中的步骤转移；Broker 已被弃用。" } },
    { name: { en: "Monitor / Optimize", zh: "Monitor / Optimize" }, role: { en: "Instance monitoring and resubmission; KPIs and business activity monitoring.", zh: "实例监控和重新提交；KPI 和业务活动监控。" } },
    { name: { en: "IBM Integration (formerly webMethods Hybrid Integration)", zh: "IBM Integration（原 webMethods Hybrid Integration）" }, role: { en: "IBM's hybrid control plane and licence that brings the webMethods runtimes together with other IBM integration products; BPMS stays a self-managed runtime within the estate.", zh: "IBM 的混合控制平面和许可证，把 webMethods 的各个运行时和 IBM 其他集成产品放在一起；BPMS 仍然是这个环境里自己管理的运行时。" } },
  ],

  topics: [
    {
      id: "releases", reviewed: "2026-11-17", title: { en: "Releases and lifecycle", zh: "版本和生命周期" },
      summary: { en: "Three releases matter for most estates today: 10.15 (the long-term on-premises release), 11.1 and 12.1.", zh: "对今天大多数环境来说，有三个版本最重要：10.15（长期支持的本地部署版本）、11.1 和 12.1。" },
      facts: [
        { id: "releases.01", en: "webMethods 10.15 became generally available on 18 Oct 2022.", zh: "webMethods 10.15 于 2022 年 10 月 18 日正式发布（GA）。", sources: [3,20,5,6,141], reviewed: "2026-11-17" },
        { id: "releases.02", en: "10.15 reaches end of support on 31 Oct 2027. Paid extended support runs to 31 Oct 2028 (initial) and 31 Oct 2030 (ongoing, usage and known defects only). Which operating systems each release supports is listed in IBM's system requirements reports on the IBM Clearing House website.", zh: "10.15 的支持在 2027 年 10 月 31 日结束。付费的延长支持分两段：第一阶段到 2028 年 10 月 31 日，后续阶段到 2030 年 10 月 31 日（只含使用咨询和已知缺陷）。每个版本支持哪些操作系统，列在 IBM Clearing House 网站上的系统要求报告里。", sources: [3,20,5,6,141], reviewed: "2026-11-17" },
        { id: "releases.03", en: "IBM webMethods 11.1 became generally available on 13 Sep 2024.", zh: "IBM webMethods 11.1 于 2024 年 9 月 13 日正式发布（GA）。", sources: [3,20,5,6,141], reviewed: "2026-11-17" },
        { id: "releases.04", en: "IBM webMethods Integration 12.1 moves to a newer runtime based on Java 21 and Jakarta EE 10, adds FIPS 140-3 support and is easier to run in containers.", zh: "IBM webMethods Integration 12.1 换成了基于 Java 21 和 Jakarta EE 10 的新运行时，增加了 FIPS 140-3 支持，也更容易在容器里运行。", sources: [3,20,5,6,141], reviewed: "2026-11-17" },
        { id: "releases.05", en: "12.1 is aimed mainly at self-managed, on-premises, container and hybrid deployments; SaaS follows IBM's continuous-delivery model instead.", zh: "12.1 主要面向自己管理的、本地部署的、容器和混合部署；SaaS 则按 IBM 的持续交付模式更新。", sources: [3,20,5,6,141], reviewed: "2026-11-17" },
      ],
      practice: { en: "Plan upgrades well before Oct 2027: inventory custom Java services, packages and OS platforms, and check each platform (for example AIX or z/Linux) against the target release's system requirements.", zh: "在 2027 年 10 月之前尽早规划升级：盘点自定义 Java 服务、各个包和操作系统平台，并对照目标版本的系统要求逐个核对平台（比如 AIX 或 z/Linux）。" },
      sources: [3,20,5,6,141]
    },
    {
      id: "engine", reviewed: "2026-11-29", title: { en: "Process Engine runtime and quality of service", zh: "Process Engine 运行机制和服务质量" },
      summary: { en: "The Process Engine runs inside Integration Server and passes work between steps using transition documents, either locally or through a messaging layer.", zh: "Process Engine 在 Integration Server 里运行，用「转移文档」（transition document）在步骤之间传递工作，可以在本机传，也可以经过消息层。" },
      facts: [
        { id: "engine.01", en: "Quality of service is a trade-off: persisting data as a process runs gives reliability, visibility and control; volatile in-memory storage gives speed.", zh: "服务质量是一种取舍：流程运行时把数据持久化，换来可靠性、可见性和可控性；放在易失的内存里，换来速度。", sources: [7,8,9,140], reviewed: "2026-11-29" },
        { id: "engine.02", en: "At maximum quality of service, processes are guaranteed: they recover at the right step after a failure and run to completion.", zh: "服务质量开到最高时，流程是「有保证」的：出故障后能在正确的步骤恢复，并一直跑到结束。", sources: [7,8,9,140], reviewed: "2026-11-29" },
        { id: "engine.03", en: "At maximum performance, processes may not recover after a server failure and are not visible or controllable in Monitor.", zh: "性能开到最高时，服务器故障后流程可能无法恢复，而且在 Monitor 里看不到、也控制不了。", sources: [7,8,9,140], reviewed: "2026-11-29" },
        { id: "engine.04", en: "Settings are made per process model, so each process can sit anywhere between the two extremes.", zh: "这些设置按流程模型分别设定，所以每个流程都可以落在两个极端之间的任何位置。", sources: [7,8,9,140], reviewed: "2026-11-29" },
        { id: "engine.05", en: "Optimize Locally (default: on) runs adjacent steps on the same Integration Server without publishing transition documents.", zh: "Optimize Locally（默认开）：相邻步骤在同一台 Integration Server 上运行时，不发布转移文档。", sources: [7,8,9,140], reviewed: "2026-11-29" },
        { id: "engine.06", en: "Volatile Transition Documents (default: on) keeps transition documents in memory; faster, especially for documents of 2 MB or more, but a messaging failure mid-step means no automatic recovery.", zh: "Volatile Transition Documents（默认开）：转移文档只放在内存里；更快，尤其是 2 MB 及以上的文档，但步骤进行到一半时消息层出故障，就不会自动恢复。", sources: [7,8,9,140], reviewed: "2026-11-29" },
        { id: "engine.07", en: "Volatile Tracking (default: off) keeps process status in memory only; faster, but status is lost if a server fails mid-step, and with audit logging on the step iteration count in Monitor becomes inaccurate. In a cluster the setting is ignored.", zh: "Volatile Tracking（默认关）：流程状态只放在内存里；更快，但步骤进行到一半时服务器出故障，状态就会丢失；如果开着审计日志，Monitor 里的步骤迭代次数会不准。在集群里这个设置会被忽略。", sources: [7,8,9,140], reviewed: "2026-11-29" },
        { id: "engine.08", en: "The Process Engine can use Universal Messaging as its JMS provider (default URL nsp://localhost:9000); webMethods Broker is deprecated.", zh: "Process Engine 可以用 Universal Messaging 作为 JMS 提供方（默认地址 nsp://localhost:9000）；webMethods Broker 已被弃用。", sources: [7,8,9,140], reviewed: "2026-11-29" },
      ],
      practice: { en: "Use guaranteed settings for long-running, auditable processes (approvals, claims); reserve volatile settings for short, high-volume, replayable flows — and remember that what Monitor can show depends on the process logging level: at 1 - None it shows no process status.", zh: "长时间运行、需要审计的流程（审批、理赔）用有保证的设置；易失设置只留给短小、量大、可以重放的流程。还要记住：Monitor 能显示什么取决于流程的日志级别，设成 1 - None 时看不到流程状态。" },
      sources: [7,8,9,140]
    },
    {
      id: "engine-ops", reviewed: "2026-12-15", official: true, title: { en: "Running the Process Engine: settings, Storage Cleaner, Dashboard and duplicate detection", zh: "运行 Process Engine：设置、Storage Cleaner、仪表盘和重复事件检测" },
      summary: { en: "The Process Engine has a Settings page, a Dashboard and a built-in cleaner. Knowing what each does tells you where its database grows, what a red light means and what duplicate detection costs.", zh: "Process Engine 有设置页、仪表盘和一个内置的清理工具。知道它们各自做什么，你就知道数据库会在哪里增长、红灯是什么意思，以及重复事件检测要付出什么代价。" },
      facts: [
        { id: "engine-ops.01", en: "The Storage Cleaner runs periodically and removes older process instance data from the Process Engine database so it does not grow too large. Three settings control it: Cleanup Service Execution Interval (default 600 seconds), Completed Process Expiration (default 60 seconds) and Failed Process Expiration.", zh: "Storage Cleaner 定期运行，把较旧的流程实例数据从 Process Engine 数据库里删掉，防止它长得太大。有三个设置控制它：Cleanup Service Execution Interval（默认 600 秒）、Completed Process Expiration（默认 60 秒）和 Failed Process Expiration。", sources: [221,190], reviewed: "2026-12-15" },
        { id: "engine-ops.02", en: "IBM's two pages disagree on the default of Failed Process Expiration: the Settings page says 3600 seconds, the Storage Cleaner overview says 600 seconds. Read the value on your own Settings page rather than trusting either default.", zh: "对 Failed Process Expiration 的默认值，IBM 的两个页面说法不一致：Settings 页面写 3600 秒，Storage Cleaner 概述写 600 秒。请直接看你自己环境里 Settings 页面上的值，不要相信其中任何一个默认值。", sources: [221,190], reviewed: "2026-12-15" },
        { id: "engine-ops.03", en: "Choose a cleanup interval that cleans often enough to keep data from straining the database size limit, but not so often that it slows things down. To disable the Storage Cleaner, set Cleanup Service Execution Interval to 0 and reload the WmPRT package.", zh: "清理间隔要选得合适：既要常到能让数据不撑爆数据库容量上限，又不能频繁到拖慢性能。要停用 Storage Cleaner，把 Cleanup Service Execution Interval 设为 0，然后重新加载 WmPRT 包。", sources: [190,222], reviewed: "2026-12-15" },
        { id: "engine-ops.04", en: "Cache Cleanup Interval (default 60 seconds) and Maximum Cache Buffer Size (default 1000) control an in-memory cache of instance-complete events. When either limit is reached, the Process Engine empties the cache and publishes one bulk control event to tell the other Process Engine nodes that those instances have completed. IBM says this is separate from the Storage Cleaner.", zh: "Cache Cleanup Interval（默认 60 秒）和 Maximum Cache Buffer Size（默认 1000）控制一个内存里的「实例完成事件」缓存。任何一个上限到了，Process Engine 就清空缓存，并发布一个批量控制事件，通知其他 Process Engine 节点这些实例已经完成。IBM 说这与 Storage Cleaner 是各自独立的。", sources: [190,221], reviewed: "2026-12-15" },
        { id: "engine-ops.05", en: "Database Operation Retry Limit (default 360) and Retry Interval (default 1 second) set how often a failed database operation that could succeed later is retried. An example is a join step's lock held by another Process Engine thread, which is normally released after a short time.", zh: "Database Operation Retry Limit（默认 360）和 Retry Interval（默认 1 秒）决定一个以后可能成功的数据库操作失败后，重试多少次、隔多久。例子是 join 步骤的锁被另一个 Process Engine 线程占着，这个锁通常很快就会释放。", sources: [190], reviewed: "2026-12-15" },
        { id: "engine-ops.06", en: "The Dashboard shows basic status for Process Engine subsystems with three statuses: running normally; an optional component that is not configured; or a required component that is not configured, not running or configured incorrectly. For yellow or red icons, look at the Message column and the Startup Messages, Settings and Environment pages.", zh: "仪表盘显示 Process Engine 各子系统的基本状态，一共三种：正常运行；可选组件没有配置；必需组件没有配置、没有运行或配置错误。看到黄色或红色图标时，去看 Message 列，以及 Startup Messages、Settings 和 Environment 页面。", sources: [223], reviewed: "2026-12-15" },
        { id: "engine-ops.07", en: "A green Process Engine Database or Process Auditing light means the database is connected and has the correct schema version; IBM says no check is made of the actual structure or contents. A red Process Auditing light can mean audit records that could not be written are sitting in the Failed Process Audit cache. A green Business Calendars light does not verify that any particular calendar exists.", zh: "Process Engine Database 或 Process Auditing 是绿灯，表示数据库已连接且 schema 版本正确；IBM 说明并不会检查实际的结构或内容。Process Auditing 出现红灯，可能是因为写不进去的审计记录留在了 Failed Process Audit 缓存里。Business Calendars 是绿灯，也不代表某个具体的日历一定存在。", sources: [224], reviewed: "2026-12-15" },
        { id: "engine-ops.08", en: "Duplicate Event Detection is off by default. Duplicates can occur when the Integration Server stops abruptly after starting a process but before acknowledging the input document, with guaranteed input documents and no volatile transition documents. To use it you also set Exactly Once/Detect Duplicates to true on the model's generated trigger, set the Document Resolver Service to wm.prt.duplicate:checkDuplicates, and reload WmPRT.", zh: "Duplicate Event Detection 默认是关闭的。重复可能出现在这种情况：Integration Server 在启动流程之后、确认输入文档之前被突然停掉，并且用的是有保证的输入文档、没有用易失的转移文档。要使用它，还要在模型生成的触发器上把 Exactly Once/Detect Duplicates 设为 true，把 Document Resolver Service 设为 wm.prt.duplicate:checkDuplicates，并重新加载 WmPRT。", sources: [190,225], reviewed: "2026-12-15" },
        { id: "engine-ops.09", en: "Duplicate detection needs a UUID in the published document, only non-volatile publishable documents, and a process with volatile tracking and volatile transition documents disabled. To resubmit failed processes, the model must also log all steps and enable each for resubmission. With Optimize Locally on, detection is limited to the last unacknowledged document.", zh: "重复事件检测要求：发布的文档里有 UUID，所有可发布的文档都是非易失的，流程要关闭 volatile tracking 和 volatile transition documents。要能重新提交失败的流程，模型还必须记录所有步骤，并把每个步骤都设为可重新提交。开着 Optimize Locally 时，检测只限于最后一个还没确认的文档。", sources: [225], reviewed: "2026-12-15" },
        { id: "engine-ops.10", en: "The checkDuplicates service returns NEW when the Process Engine has not received the document, so it is delivered as usual; DUPLICATE when it was already completed, so it is discarded; and IN DOUBT when processing started but is not complete, which writes an entry to the WMDOCUMENT table of Process Audit for a Monitor user to decide. IBM's page describes this with Broker (deprecated); check it against your messaging setup.", zh: "checkDuplicates 服务在 Process Engine 还没收到这份文档时返回 NEW，文档照常投递；已经处理完时返回 DUPLICATE，文档被丢弃；已经开始处理但还没完成时返回 IN DOUBT，会在 Process Audit 的 WMDOCUMENT 表里写一条记录，由 Monitor 用户决定怎么处理。IBM 的这个页面是用 Broker（已弃用）来描述的；要对照你自己的消息层设置来核实。", sources: [226], reviewed: "2026-12-15" },
        { id: "engine-ops.11", en: "pub.prt.audit.truncateProcessAtRest truncates the Process Audit table WMPROCESSATREST and can be scheduled in the Integration Server Scheduler. It matters only if you use the optional database partitioning scripts for Process Audit archiving; without them the table has no entries.", zh: "pub.prt.audit.truncateProcessAtRest 会清空 Process Audit 表 WMPROCESSATREST，可以在 Integration Server Scheduler 里定时运行。只有在你使用了可选的数据库分区脚本来归档 Process Audit 数据时才有意义；没有用的话，这张表里没有记录。", sources: [227], reviewed: "2026-12-15" },
      ],
      practice: { en: "Keep the Dashboard in your daily checks and treat a red Process Auditing light as urgent, because audit records are piling up in a cache. Write down your own Storage Cleaner values from the Settings page, and enable duplicate detection only for models that really need exactly-once behaviour, since it removes volatile options.", zh: "每天的巡检里要包含仪表盘，Process Auditing 红灯要当成紧急情况，因为审计记录正在缓存里堆积。把你自己环境里 Settings 页面上的 Storage Cleaner 值记下来；重复事件检测只给真正需要「恰好一次」行为的模型启用，因为它会去掉易失选项。" },
      sources: [221,190,222,223,224,225,226,227]
    },
    {
      id: "cluster", reviewed: "2026-11-29", title: { en: "Running the Process Engine on several servers", zh: "让 Process Engine 跑在多台服务器上" },
      summary: { en: "One Process Engine on one Integration Server is enough for development; production usually runs several. The public guides describe three layouts, and what the servers share decides how they behave.", zh: "开发用一台 Integration Server 上的一个 Process Engine 就够了；生产环境通常有好几台。公开的指南描述了三种布局，服务器之间共享什么，决定了它们怎么表现。" },
      facts: [
        { id: "cluster.01", en: "In its simplest form the Process Engine is the WmPRT package on one Integration Server with its own Process Engine database. The guide calls this adequate for model development, testing or very small solutions; most process solutions run two or more Integration Servers.", zh: "最简单的形态，是 Process Engine（WmPRT 包）装在一台 Integration Server 上，配自己的 Process Engine 数据库。指南说这对流程模型开发、测试或很小的方案够用；大多数流程方案会用两台或更多 Integration Server。", sources: [96,97,98,99,100], reviewed: "2026-11-29" },
        { id: "cluster.02", en: "Process Engines on clustered Integration Servers share one Process Engine database, which must be an external RDBMS. IBM does not support a Process Engine reaching or sharing more than one database.", zh: "在集群的 Integration Server 上，各个 Process Engine 共用一个 Process Engine 数据库，必须是外部 RDBMS。IBM 不支持一个 Process Engine 访问或共用多个数据库。", sources: [96,97,98,99,100], reviewed: "2026-11-29" },
        { id: "cluster.03", en: "In an Integration Server cluster every node holds all the steps of a generated and uploaded process model, and the messaging layer delivers each process message to exactly one server, so a step runs once. The page describes webMethods Broker (now deprecated) doing this; how Universal Messaging does it is to be confirmed.", zh: "在 Integration Server 集群里，每个节点都有已生成并上传的流程模型的全部步骤，消息层把每条流程消息只交给一台服务器，所以一个步骤只会运行一次。页面说的是 webMethods Broker（现已弃用）在做这件事；Universal Messaging 怎么做，待核。", sources: [96,97,98,99,100], reviewed: "2026-11-29" },
        { id: "cluster.04", en: "An external cluster spreads processes over Integration Servers that are not formally clustered. You enable the External Cluster setting on each Process Engine so it follows cluster rules such as locking the step context; the nodes still share one Process Engine database and one messaging client prefix.", zh: "外部集群（external cluster）把流程分散到没有正式组成集群的 Integration Server 上。你要在每个 Process Engine 上打开 External Cluster 设置，它才会遵守集群规则，比如锁定步骤上下文；各节点仍然共用一个 Process Engine 数据库和同一个消息客户端前缀。", sources: [96,97,98,99,100], reviewed: "2026-11-29" },
        { id: "cluster.05", en: "In distributed (non-clustered) mode each server has its own messaging client prefix, and you design the process model so that specific parts of the process run on specific servers; together the servers' steps make up the whole process, and all of them still use one external Process Engine database.", zh: "分布式（非集群）模式下，每台服务器有自己的消息客户端前缀，你要把流程模型设计成让流程的特定部分在特定服务器上运行；各服务器的步骤加起来才是完整的流程，它们仍然共用同一个外部 Process Engine 数据库。", sources: [96,97,98,99,100], reviewed: "2026-11-29" },
        { id: "cluster.06", en: "Task Engine on My webMethods Server can connect to any Process Engine in an Integration Server cluster and communicates with all of them. In a clustered My webMethods Server, apply the Task Engine server role to every node where people work on tasks or where tasks queued by the Process Engine are handled.", zh: "My webMethods Server 上的 Task Engine 可以连到 Integration Server 集群里的任何一个 Process Engine，并和它们全部通信。在集群的 My webMethods Server 里，每个有人处理任务、或要处理 Process Engine 排进来的任务的节点，都要加上 Task Engine 服务器角色。", sources: [96,97,98,99,100], reviewed: "2026-11-29" },
        { id: "cluster.07", en: "Task Engine on Integration Server needs a separate My webMethods Server or Business Console node to administer tasks and provide task screens, registers as a My webMethods Server cluster node, and needs Universal Messaging for JMS and event synchronization. A cluster cannot mix Task Engines on Integration Server and on My webMethods Server.", zh: "Integration Server 上的 Task Engine 需要另一个 My webMethods Server 或 Business Console 节点来管理任务、提供任务界面；它注册为 My webMethods Server 集群的一个节点，并需要 Universal Messaging 做 JMS 和事件同步。一个集群里不能混用 Integration Server 上和 My webMethods Server 上的 Task Engine。", sources: [96,97,98,99,100], reviewed: "2026-11-29" },
        { id: "cluster.08", en: "The Process Engine cluster pages for this topic are now cited from the 12.1 guide, which still describes webMethods Broker (deprecated) as the messaging layer for distributed mode; check them against your own messaging setup (29 Nov 2026).", zh: "本主题的 Process Engine 集群页面现在引用 12.1 的指南，其中分布式模式仍然以 webMethods Broker（已弃用）作为消息层；请对照你自己的消息层配置（2026 年 11 月 29 日）。", sources: [96,97,98,99,100], reviewed: "2026-11-29" },
      ],
      practice: { en: "Choose the layout before you design the models: in distributed mode the model itself is split across servers, while in the other two layouts every node can run every step. Plan for Universal Messaging rather than Broker, give every node the same configuration, enable External Cluster on each node if you use that layout, and apply the Task Engine role on each My webMethods Server node that handles tasks. Test the loss of one node with a running instance in a test environment, and confirm with IBM how these pages apply to 12.1.", zh: "建模型之前先选好布局：分布式模式要把模型本身拆到各服务器上，另外两种布局里每个节点都能运行每个步骤。消息层规划用 Universal Messaging，不要用 Broker；每个节点配置一致，用外部集群的话每个节点都要打开 External Cluster，每个处理任务的 My webMethods Server 节点都要加 Task Engine 角色。在测试环境里，带着一个运行中的实例，试一次丢掉一个节点；并向 IBM 确认这些页面在 12.1 里是否仍然适用。" },
      sources: [96,97,98,99,100]
    },
    {
      id: "correlation", reviewed: "2026-11-29", title: { en: "Correlation: how a message finds its running process", zh: "关联（correlation）：消息怎样找到它的流程实例" },
      summary: { en: "Many instances of many models run at once. Correlation matches an incoming document to the one instance waiting for it, or starts a new one.", zh: "很多模型的很多实例同时在运行。关联就是把到达的文档匹配到正在等它的那个实例，或者启动一个新实例。" },
      facts: [
        { id: "correlation.01", en: "Instances of many process models run at the same time, so when a document arrives the Process Engine has to decide which running instance it is meant for; correlation does that.", zh: "许多流程模型的实例同时运行，所以文档到达时，Process Engine 必须判断它是发给哪个正在运行的实例；这件事就叫关联。", sources: [79,104,80,81,82,83,84,85], reviewed: "2026-11-29" },
        { id: "correlation.02", en: "Any step that receives input can use correlation, set on its Correlation page in Designer's Properties view. Catching message and signal intermediate events, and receive tasks that are not set to start new instances, use it to join a running instance.", zh: "任何接收输入的步骤都可以用关联，在 Designer 属性视图的 Correlation 页里设置。接收消息或信号的中间事件，以及没有设成「启动新实例」的接收任务，用它来加入一个正在运行的实例。", sources: [79,104,80,81,82,83,84,85], reviewed: "2026-11-29" },
        { id: "correlation.03", en: "Message start events, signal start events and receive tasks set to Allow this receive task to start new process instance can start a new instance, and the Designer help says they should initiate a correlation.", zh: "消息启动事件、信号启动事件，以及设成 Allow this receive task to start new process instance 的接收任务，可以启动新实例；Designer 帮助说它们应该发起一次关联。", sources: [79,104,80,81,82,83,84,85], reviewed: "2026-11-29" },
        { id: "correlation.04", en: "You can correlate in two ways: name a field in the incoming document as the correlation key, with no code, or write a correlation service, a flow service built on the pub.prt:CorrelationService specification that returns a ProcessCorrelationID. A step can also use no correlation.", zh: "关联有两种做法：指定传入文档里的一个字段作为关联键，不用写代码；或者写一个关联服务，也就是基于 pub.prt:CorrelationService 规范的 flow 服务，返回一个 ProcessCorrelationID。一个步骤也可以不用关联。", sources: [79,104,80,81,82,83,84,85], reviewed: "2026-11-29" },
        { id: "correlation.05", en: "The Process Engine ties each correlation ID to a process instance ID. With Volatile Tracking off, the pairs are stored in the WMPRTXREF table of the Process Engine database; with it on, they are held in server memory.", zh: "Process Engine 把每个关联 ID 和一个流程实例 ID 配成对。关闭 Volatile Tracking 时，这些配对存在 Process Engine 数据库的 WMPRTXREF 表里；打开时则放在服务器内存里。", sources: [79,104,80,81,82,83,84,85], reviewed: "2026-11-29" },
        { id: "correlation.06", en: "When a document's ID matches a running instance, its content is loaded and the step runs as part of that instance. When it matches none, the tracking pages say the engine creates a new process instance ID, stores it with the correlation ID and starts a new process.", zh: "文档的 ID 匹配到一个运行中的实例时，内容被载入，这个步骤作为那个实例的一部分运行。一个都匹配不到时，跟踪页面说引擎会新建一个流程实例 ID，连同关联 ID 一起保存，并启动一个新流程。", sources: [79,104,80,81,82,83,84,85], reviewed: "2026-11-29" },
        { id: "correlation.07", en: "The Process Engine sets up correlations itself when Trading Networks or Integration Server documents start processes. The services pub.prt.correlate:establishCorrelation, lookupCorrelation and deleteCorrelation let you manage them yourself, for example when a process starts with an Integration Server document and then waits for a Trading Networks document.", zh: "Trading Networks 或 Integration Server 文档启动流程时，Process Engine 会自己建立关联。pub.prt.correlate:establishCorrelation、lookupCorrelation 和 deleteCorrelation 这几个服务让你自己管理，例如流程先由 Integration Server 文档启动、再等一份 Trading Networks 文档的时候。", sources: [79,104,80,81,82,83,84,85], reviewed: "2026-11-29" },
        { id: "correlation.08", en: "For intermediate receive steps, retry behaviour for correlation is set in the subscription trigger, not in the process model.", zh: "对中间的接收步骤，关联的重试行为在订阅触发器里设置，不在流程模型里。", sources: [79,104,80,81,82,83,84,85], reviewed: "2026-11-29" },
        { id: "correlation.09", en: "You cannot change a model's subscription filter or its Integration Server document type between versions. Changing the filter stops correlation with running instances and can raise a 'No trigger available for incoming document' error.", zh: "同一个模型的不同版本之间，不能改订阅过滤器，也不能改 Integration Server 文档类型。改了过滤器，就会和运行中的实例失去关联，并可能报「No trigger available for incoming document」错误。", sources: [79,104,80,81,82,83,84,85], reviewed: "2026-11-29" },
      ],
      practice: { en: "Use a business key that is unique and stable, such as an order number, as the correlation field, and write a correlation service only when you need logic, for example a key built from two fields. Test the no-match case on purpose: a stray or late message can start a new instance instead of failing. Treat the subscription filter and document type as fixed for any version that still has running instances.", zh: "关联字段用唯一而且稳定的业务键，比如订单号；只有需要逻辑时才写关联服务，例如用两个字段拼出键。要专门测一次没有匹配的情况：游离的或迟到的消息可能启动一个新实例，而不是报错。只要某个版本还有运行中的实例，就把订阅过滤器和文档类型当作固定不变。" },
      sources: [79,104,80,81,82,83,84,85]
    },
    {
      id: "history", reviewed: "2026-11-29", title: { en: "Execution history and audit", zh: "执行历史和审计" },
      summary: { en: "Three stores hold execution data; only two are meant for analysis.", zh: "执行数据存在三个地方，其中只有两个是给你做分析用的。" },
      facts: [
        { id: "history.01", en: "The Process Engine database holds private, real-time instance state for the engine.", zh: "Process Engine 数据库保存引擎自己用的、实时的实例状态，不对外。", sources: [10,11,12,13], reviewed: "2026-11-29" },
        { id: "history.02", en: "The Process Audit database holds process and step status, transitions, logged fields and errors in tables that mostly start with PRA_ (a few, such as WMPROCESSDEFINITION and WMSERVICE, keep the WM prefix); Monitor reads it.", zh: "Process Audit 数据库在大多以 PRA_ 开头的表里（少数表如 WMPROCESSDEFINITION 和 WMSERVICE 仍以 WM 开头）保存流程和步骤的状态、转移、记录的字段和错误；Monitor 读的就是它。", sources: [10,11,12,13], reviewed: "2026-11-29" },
        { id: "history.03", en: "What is written depends on the logging level set per process (process status, step status, transitions, logged fields).", zh: "具体写进去什么，取决于每个流程设置的日志级别（流程状态、步骤状态、转移、记录的字段）。", sources: [10,11,12,13], reviewed: "2026-11-29" },
        { id: "history.04", en: "In 10.15, task status logging into Process Audit is disabled by default; task history comes from the Task Engine audit (getTaskAudit) or the task archive.", zh: "在 10.15 里，任务状态默认不写进 Process Audit；任务历史要从 Task Engine 的审计（getTaskAudit）或任务归档里取。", sources: [10,11,12,13], reviewed: "2026-11-29" },
      ],
      practice: { en: "Decide logging levels and retention up front: they determine what you can audit, mine for agent candidates, or prove to a regulator years later.", zh: "一开始就定好日志级别和保留期限：它们决定了你将来能审计什么、能从中挖出哪些 agent 候选，以及多年后能向监管机构证明什么。" },
      sources: [10,11,12,13]
    },
    {
      id: "audit-retention", reviewed: "2026-11-29", title: { en: "Archiving and deleting audit data", zh: "审计数据的归档和删除" },
      summary: { en: "Monitor reads from audit tables that only grow. IBM recommends removing data regularly; the choices are an Archive database, partitions or deletion.", zh: "Monitor 读取的审计表只会越来越大。IBM 建议定期清理；做法有三种：Archive 数据库、分区，或者直接删除。" },
      facts: [
        { id: "audit-retention.01", en: "IBM recommends removing audit data from the IS Core Audit Log and Process Audit Log databases regularly so that logging stays fast. The pages give no schedule or retention period; you choose them.", zh: "IBM 建议定期清理 IS Core Audit Log 和 Process Audit Log 数据库里的审计数据，让日志写入保持快速。文档没有给出清理周期或保留期，要自己决定。", sources: [86,87,88,89,90], reviewed: "2026-11-29" },
        { id: "audit-retention.02", en: "Archive moves audit data to the Archive database and then removes it from the source. Delete removes it from the source and keeps no copy. After either, the data no longer shows in My webMethods, but archived data can still be queried with SQL in the Archive database.", zh: "归档（Archive）把审计数据移到 Archive 数据库，再从源头删掉；删除（Delete）从源头删掉，不留副本。两种做法之后，数据都不会再显示在 My webMethods 里，但归档过的数据仍然可以用 SQL 在 Archive 数据库里查。", sources: [86,87,88,89,90], reviewed: "2026-11-29" },
        { id: "audit-retention.03", en: "Monitor's pages sort audit data into two schemas: the IS Core Audit Log tables (documents, processes, services and the server) and the Process Audit Log tables, which hold process and step data such as PRA_PROCESS, PRA_PROCESS_STEP and PRA_STEP_TRANSITION, plus control data such as resubmit actions.", zh: "Monitor 的页面把审计数据分成两套：IS Core Audit Log 表（文档、流程、服务和服务器），以及 Process Audit Log 表，里面有 PRA_PROCESS、PRA_PROCESS_STEP、PRA_STEP_TRANSITION 这些流程和步骤数据，还有重新提交操作之类的控制数据。", sources: [86,87,88,89,90], reviewed: "2026-11-29" },
        { id: "audit-retention.04", en: "IS Core Audit Log data can only be archived into an Archive database. Process Audit Log data can go to an Archive database or into database partitions; partitions suit high-volume systems and manage only Process Audit Log data, so you still need an Archive database for everything else.", zh: "IS Core Audit Log 的数据只能归档到 Archive 数据库。Process Audit Log 的数据可以归档到 Archive 数据库，也可以用数据库分区；分区适合高交易量的系统，只管理 Process Audit Log 的数据，所以其他审计数据仍然需要 Archive 数据库。", sources: [86,87,88,89,90], reviewed: "2026-11-29" },
        { id: "audit-retention.05", en: "You can archive or delete from the Archive Audit Data page in My webMethods (Applications > Administration > Business > Data Management), with the pub.monitor.archive built-in services (which you can schedule on Integration Server), or by running stored procedures from a database client. You set how long to keep data, then choose Archive and Delete or Delete only.", zh: "你可以在 My webMethods 的 Archive Audit Data 页面（Applications > Administration > Business > Data Management）、用 pub.monitor.archive 内置服务（可以在 Integration Server 上定时运行），或者在数据库客户端里运行存储过程来归档或删除。你设置数据保留多久，再选「Archive and Delete」或「Delete only」。", sources: [86,87,88,89,90], reviewed: "2026-11-29" },
        { id: "audit-retention.06", en: "Four stored procedures do the work: DOCUMENT_ARCHIVE, PROCESS_ARCHIVE, SERVER_ARCHIVE and SERVICE_ARCHIVE. PROCESS_ARCHIVE covers the Process Audit Log process tables listed above plus WMSERVICEACTIVITYLOG and WMERROR in the IS Core Audit Log.", zh: "四个存储过程干活：DOCUMENT_ARCHIVE、PROCESS_ARCHIVE、SERVER_ARCHIVE 和 SERVICE_ARCHIVE。PROCESS_ARCHIVE 负责上面列的 Process Audit Log 流程表，以及 IS Core Audit Log 里的 WMSERVICEACTIVITYLOG 和 WMERROR。", sources: [86,87,88,89,90], reviewed: "2026-11-29" },
        { id: "audit-retention.07", en: "Each procedure takes p_retaindays or p_retaindate (not both), p_action (ARCHIVE by default, or DELETE) and p_batchsize. PROCESS_ARCHIVE and SERVICE_ARCHIVE also take p_status, where 2 means Completed, 4 Failed, 1024 Stopped (processes only) and 32768 Resubmitted; data in other statuses stays in the source. PROCESS_ARCHIVE also takes p_modelid to limit a run to named process models.", zh: "每个存储过程都有 p_retaindays 或 p_retaindate（二选一）、p_action（默认 ARCHIVE，也可以是 DELETE）和 p_batchsize。PROCESS_ARCHIVE 和 SERVICE_ARCHIVE 还有 p_status：2 是 Completed，4 是 Failed，1024 是 Stopped（只用于流程），32768 是 Resubmitted；其他状态的数据留在源头。PROCESS_ARCHIVE 还有 p_modelid，可以把一次运行限制在指定的流程模型上。", sources: [86,87,88,89,90], reviewed: "2026-11-29" },
        { id: "audit-retention.08", en: "Integration Server's Service Monitoring guidance for IS Core Audit data is to pick the longest retention period you can for each run so that each run moves less data. Archiving or deleting too much at once makes the operation slower, raises the risk of locking problems and makes the database, transaction log and temp tables grow.", zh: "Integration Server 的 Service Monitoring 对 IS Core Audit 数据的建议是：每次运行尽量选最长的保留期，这样每次要搬的数据少。一次归档或删除太多，会让操作变慢，更容易发生锁问题，数据库、事务日志和临时表也会大幅增长。", sources: [86,87,88,89,90], reviewed: "2026-11-29" },
      ],
      practice: { en: "Decide before go-live how long people need to see instances in Monitor and how long a regulator needs the history, and archive for the second, not the first. Schedule small, regular runs rather than one yearly purge, use the status filter if support needs failed instances for longer than completed ones, and consider Process Audit partitions for high-volume processes. Test a query against the Archive database and write down who may run it, because archived data no longer appears in My webMethods.", zh: "上线前就决定：用户要在 Monitor 里看多久的实例，监管要多久的历史，并按第二个来归档，不是第一个。定期小批量运行，不要一年清一次；如果支持团队要把失败的实例保留得比完成的久，就用状态过滤；高交易量的流程可以考虑 Process Audit 分区。试一次查询 Archive 数据库，并写明谁可以运行，因为归档后的数据不再显示在 My webMethods 里。" },
      sources: [86,87,88,89,90]
    },
    {
      id: "tasks", reviewed: "2026-11-29", title: { en: "Task Engine and human work", zh: "Task Engine 和人的工作" },
      summary: { en: "User tasks in a process become task instances in the Task Engine on My webMethods Server. Each task moves through a set of statuses, can expire, can be decided by a vote and can be assigned by a decision table.", zh: "流程里的人工任务，会变成 My webMethods Server 上 Task Engine 里的任务实例。每个任务经过一组状态，可以到期，可以由投票决定，也可以由决策表分配。" },
      facts: [
        { id: "tasks.01", en: "Tasks appear in inboxes in My webMethods; the audit view shows every operation performed on a task.", zh: "任务出现在 My webMethods 的收件箱里；审计视图会显示对一个任务做过的每一个操作。", sources: [12,14,126,127,128,129,130], reviewed: "2026-11-29" },
        { id: "tasks.02", en: "The Task Engine web service getTaskAudit returns the audit history of a task instance.", zh: "Task Engine 的 Web 服务 getTaskAudit 返回一个任务实例的审计历史。", sources: [12,14,126,127,128,129,130], reviewed: "2026-11-29" },
        { id: "tasks.03", en: "Task instances can be archived to a separate data source for long-term audit.", zh: "任务实例可以归档到单独的数据源，用于长期审计。", sources: [12,14,126,127,128,129,130], reviewed: "2026-11-29" },
        { id: "tasks.04", en: "A task is New before it starts, Scheduled when it is set to start at a given time, then Active. Only Active tasks appear in user inboxes. A Suspended task is hidden from users, shows only on the Task List Management page, and no events or assignments are evaluated for it until it is resumed.", zh: "任务开始前是 New；定好时间开始的是 Scheduled，到时变成 Active。只有 Active 的任务会出现在用户收件箱里。Suspended（暂停）的任务对用户隐藏，只在 Task List Management 页面可见，恢复之前不评估任何事件和分配。", sources: [12,14,126,127,128,129,130], reviewed: "2026-11-29" },
        { id: "tasks.05", en: "Completed, Canceled and Error are terminal statuses: the only thing left to do with such a task is delete it. A task can also be set to Expired. Scheduled tasks are created and changed only in Business Console or with Task Engine services.", zh: "Completed、Canceled 和 Error 是终止状态：这样的任务只剩删除一件事可做。任务也可以被设成 Expired。Scheduled 的任务只能在 Business Console 里或用 Task Engine 服务创建和修改。", sources: [12,14,126,127,128,129,130], reviewed: "2026-11-29" },
        { id: "tasks.06", en: "My webMethods ships a global Delete Task rule that deletes tasks that have been Completed, Canceled, Expired or in Error for seven days (the default). It runs once a day.", zh: "My webMethods 自带一条全局规则 Delete Task：任务处于 Completed、Canceled、Expired 或 Error 状态满七天（默认）就删除，每天运行一次。", sources: [12,14,126,127,128,129,130], reviewed: "2026-11-29" },
        { id: "tasks.07", en: "A task's priority is optional and takes one of the case-sensitive values none, low, medium, high or critical. When its optional expireDate is reached, the Task Engine sets the task to expired; a task without an expire date never expires.", zh: "任务的 priority 是可选的，取值区分大小写：none、low、medium、high 或 critical。到了可选的 expireDate，Task Engine 把任务设成 expired；不设到期时间的任务永不过期。", sources: [12,14,126,127,128,129,130], reviewed: "2026-11-29" },
        { id: "tasks.08", en: "A votable task (enabled on My webMethods Server) lets several assignees decide its status together. The threshold is a percentage (51% by default, rounded up) or a fixed number, groups and roles count each member, and it can only be changed at design time. With 30 assignees, 51% is 15.3, so 16 matching votes are needed; the status does not change until then.", zh: "投票任务（在 My webMethods Server 上启用）让多个被分配人一起决定任务状态。阈值是百分比（默认 51%，向上取整）或固定人数，组和角色按其中每个人计数，只能在设计时修改。30 个被分配人时，51% 是 15.3，所以要 16 张相同的票；在那之前状态不变。", sources: [12,14,126,127,128,129,130], reviewed: "2026-11-29" },
        { id: "tasks.09", en: "A task assignment can come from a Business Rules decision table: add a Business Rule assignee on the task's Assignments tab, map the table's inputs to task data and pick the outputs that supply the assignee. Changing the table then changes assignment for every task that uses it; export the rule project to the runtime before the task runs.", zh: "任务分配可以来自 Business Rules 的决策表：在任务的 Assignments 页签加一个 Business Rule 被分配人，把表的输入映射到任务数据，再选出提供被分配人的输出。之后改这张表，所有用它的任务的分配都跟着变；任务运行前要把规则项目导出到运行环境。", sources: [12,14,126,127,128,129,130], reviewed: "2026-11-29" },
      ],
      practice: { en: "Design tasks with the decision context on the form, a clear owner role, a timer escalation and a recorded outcome field. Write the outcome back to the process or the business system, because a finished task is deleted after seven days by default; archive tasks if auditors need them. Give time-bound tasks an expire date plus a rule that escalates on expiry, use a votable task for committee decisions, and keep approver routing in one shared decision table so the business can change it without touching the process.", zh: "设计任务时，把做决定所需的背景放在表单上，指定明确的负责角色，加上计时升级，并留一个记录结果的字段。结果要写回流程或业务系统，因为完成的任务默认七天后就被删除；审计要用就归档任务。有时限的任务设到期时间，再配一条到期就升级的规则；委员会式的决定用投票任务；审批人的分配放在一张共享的决策表里，业务改规则不用动流程。" },
      sources: [12,14,126,127,128,129,130]
    },
    {
      id: "task-rules", reviewed: "2026-11-29", title: { en: "Task rules, events and timers", zh: "任务规则、事件和计时器" },
      summary: { en: "A task type carries rules that decide who gets a task, what the inbox shows and what happens as time passes. They are set in Designer, and timed events need upkeep.", zh: "任务类型里带着一组规则，决定任务给谁、收件箱显示什么、时间过去之后会发生什么。它们在 Designer 里设置，带时间的事件需要维护。" },
      facts: [
        { id: "task-rules.01", en: "Rules inside a task type control how a task is assigned and which task events are detected. They appear as rules in My webMethods but are defined and configured in Designer.", zh: "任务类型里的规则控制任务怎么分派、检测哪些任务事件。它们在 My webMethods 里显示成规则，但是在 Designer 里定义和配置。", sources: [101,102,103], reviewed: "2026-11-29" },
        { id: "task-rules.02", en: "Assignments (routing rules) assign a task to a user, group or role when a condition occurs, for example to a manager when the task is marked for escalation, or to a role when it is activated.", zh: "分派（Assignments，也叫路由规则）在某个条件发生时把任务分给用户、组或角色，例如任务被标成需要升级时分给经理，或者任务被激活时分给某个角色。", sources: [101,102,103], reviewed: "2026-11-29" },
        { id: "task-rules.03", en: "Events trigger an action at a set point in a task's life cycle, such as when it is accepted, assigned, canceled or suspended. Filters decide which tasks appear in a user's inbox, for example hiding tasks another member of the role has already accepted.", zh: "事件（Events）在任务生命周期的某个时点触发动作，例如被接受、被分派、被取消或被暂停。过滤器（Filters）决定哪些任务出现在用户的收件箱里，例如隐藏已经被同角色其他成员接受的任务。", sources: [101,102,103], reviewed: "2026-11-29" },
        { id: "task-rules.04", en: "Change rules act when a task's status or business data changes, for example deleting a task when its status becomes Expired, and can send an e-mail notification to an assigned user or role.", zh: "变更规则（Change rules）在任务的状态或业务数据变化时起作用，例如任务状态变成 Expired 时删除任务，也可以给被分派的用户或角色发邮件通知。", sources: [101,102,103], reviewed: "2026-11-29" },
        { id: "task-rules.05", en: "Schedules act on time or date: for example sending an e-mail if a loan application is not accepted within a set period, or reassigning, escalating or changing the priority of a task after a date or time interval.", zh: "计划（Schedules）按时间或日期起作用：例如贷款申请在设定的期限内没有被接受就发邮件，或者在某个日期或时间间隔之后重新分派、升级任务，或者改变任务的优先级。", sources: [101,102,103], reviewed: "2026-11-29" },
        { id: "task-rules.06", en: "Date/time events use a fixed date or a time interval, and an interval can be calculated from a business calendar or from the output of an Integration Server service.", zh: "日期/时间事件用固定日期或时间间隔；间隔可以按业务日历计算，也可以由一个 Integration Server 服务的输出得出。", sources: [101,102,103], reviewed: "2026-11-29" },
        { id: "task-rules.07", en: "When a task type is published to My webMethods Server, the Task Engine stores precalculated trigger times for its date/time events. They can become outdated, so an administrator recalculates them: manually for one task type or for all, when republishing a task type, or on a schedule.", zh: "任务类型发布到 My webMethods Server 时，Task Engine 会存下日期/时间事件预先算好的触发时间。这些时间会过时，所以管理员要重新计算：对单个任务类型或所有任务类型手动计算，在重新发布任务类型时，或者按计划自动计算。", sources: [101,102,103], reviewed: "2026-11-29" },
        { id: "task-rules.08", en: "In My webMethods you cannot edit a task type's rules, but you can view them on the Task Engine Administration page and change the order in which they are evaluated.", zh: "在 My webMethods 里不能编辑任务类型的规则，但可以在 Task Engine Administration 页面查看，并调整规则的评估顺序。", sources: [101,102,103], reviewed: "2026-11-29" },
      ],
      practice: { en: "Give every task with an SLA a schedule rule that first reminds and then escalates, and send it to a role rather than a person. Keep date logic in one place, such as a business calendar, and put recalculating date/time events into your release checklist and your regular operations schedule so that reminders do not fire on stale dates. Store who the task was escalated to and the outcome as task data.", zh: "每个有 SLA 的任务都加一条计划规则，先提醒再升级，并且发给角色，不要发给个人。日期逻辑集中放在一个地方，比如业务日历；把「重新计算日期/时间事件」写进发布清单和日常运维计划，避免提醒按过时的日期触发。把升级给了谁、结果如何，作为任务数据存下来。" },
      sources: [101,102,103]
    },
    {
      id: "process-design", reviewed: "2026-11-29", title: { en: "Process design building blocks: joins, timeouts, loops and reuse", zh: "流程设计构件：合流、超时、循环和复用" },
      summary: { en: "Most stuck or runaway processes come down to a few modelling choices: how a step joins incoming paths, what happens on a timeout, how many times a step may loop, and how one process reuses another.", zh: "流程卡住或停不下来，多半出在几个建模选择上：一个步骤怎么合并进来的路径、超时后怎么办、一个步骤最多循环几次，以及一个流程怎么复用另一个流程。" },
      facts: [
        { id: "process-design.01", en: "A join decides when a step with several incoming transitions runs. OR runs when any incoming transition is satisfied, AND when all are, and COMPLEX follows custom join logic. The standard (synchronized) OR is the default from Process Engine 8.0; the unsynchronized OR is kept only for compatibility with 7.x.", zh: "合流（join）决定有多条进来转移的步骤什么时候执行。OR 在任一进来的转移满足时执行，AND 要全部满足，COMPLEX 按自定义的合流逻辑。标准（同步）OR 从 Process Engine 8.0 起是默认；非同步 OR 只为兼容 7.x 保留。", sources: [131,132,133,134,135,136,139,137,138], reviewed: "2026-11-29" },
        { id: "process-design.02", en: "When an upstream step cannot finish, for example because it failed, its transition is incomplete (a dead path). The Process Engine treats an incomplete input as false, so an AND join with two incoming transitions can never be satisfied if one of them is incomplete; an OR join stays unsatisfied only when every input is incomplete.", zh: "上游步骤没法结束时（比如失败了），它的转移就是未完成的（死路）。Process Engine 把未完成的输入当作 false，所以有两条进来转移的 AND 合流，只要其中一条未完成就永远满足不了；OR 合流只有在全部输入都未完成时才不满足。", sources: [131,132,133,134,135,136,139,137,138], reviewed: "2026-11-29" },
        { id: "process-design.03", en: "Process Engine 7.x did not evaluate incomplete transitions, so a join could wait forever and every join step needed a join timeout. From 8.0 join timeouts are optional. The process debugger does not support unsatisfied AND joins.", zh: "Process Engine 7.x 不评估未完成的转移，合流可能永远等下去，所以每个合流步骤都要设合流超时。从 8.0 起合流超时是可选的。流程调试器不支持未满足的 AND 合流。", sources: [131,132,133,134,135,136,139,137,138], reviewed: "2026-11-29" },
        { id: "process-design.04", en: "When a process-wide timeout is reached, the Process Engine runs the process's timeout handler step; if there is none, it invokes the process error handler task; if there is none of those either, the instance fails.", zh: "整个流程的超时到了，Process Engine 运行流程的超时处理步骤；没有的话，调用流程的错误处理任务；两者都没有，实例就失败。", sources: [131,132,133,134,135,136,139,137,138], reviewed: "2026-11-29" },
        { id: "process-design.05", en: "A timeout can be a fixed period, a value from a process pipeline field or a business calendar that counts only business days and hours, though not every option is available everywhere. A Join Timeout transition is supported only on AND and COMPLEX joins; from 8.2, step timeout transitions are gone: when a process from 8.1 or earlier is imported, they are replaced with interrupting or non-interrupting boundary timer events.", zh: "超时可以是固定时长、流程 pipeline 字段里的值，或者只算工作日和工作时间的业务日历，但不是每个地方都能三种都用。Join Timeout 转移只支持 AND 和 COMPLEX 合流；从 8.2 起不再有步骤超时转移：导入 8.1 及更早的流程时，它们会被换成中断或不中断的边界定时事件。", sources: [131,132,133,134,135,136,139,137,138], reviewed: "2026-11-29" },
        { id: "process-design.06", en: "A Step Iterations Exceeded transition is taken when a step runs more times than its Maximum Iterations property. It ends a loop built from transitions and overrides every other transition, whatever their conditions. An Unsatisfied Join transition is taken when a join expression fails at run time; from 9.7 it is not escalated unless the step has an unsatisfied join handler.", zh: "步骤执行次数超过它的 Maximum Iterations 属性时，走 Step Iterations Exceeded 转移。它结束由转移构成的循环，并且压过其他所有转移，不管它们的条件是否成立。合流表达式在运行时失败时走 Unsatisfied Join 转移；从 9.7 起，步骤没有未满足合流处理时，它不会被升级。", sources: [131,132,133,134,135,136,139,137,138], reviewed: "2026-11-29" },
        { id: "process-design.07", en: "A boundary event on an activity can interrupt the step or let it continue. The option to let an event interrupt the step appears only for boundary timer, message and signal events. Designer follows the BPMN specification for interrupting behaviour, but not all event types or interrupting behaviours are supported; the documentation has a table by activity type.", zh: "活动上的边界事件可以中断步骤，也可以让步骤继续。「允许事件中断步骤」这个选项只在边界定时、消息和信号事件上出现。Designer 的中断行为遵循 BPMN 规范，但不是所有事件类型和中断方式都支持；文档里有一张按活动类型列出的对照表。", sources: [131,132,133,134,135,136,139,137,138], reviewed: "2026-11-29" },
        { id: "process-design.08", en: "A call activity reuses another process model. A callable process starts with a none start event and defines its inputs and outputs in a global process specification. According to the Process Engine 12.1 documentation, the call activity passes the entire pipeline to that start event and the callable process automatically returns its resulting pipeline to the parent.", zh: "调用活动复用另一个流程模型。可调用流程用无开始事件开始，并在全局流程规格里定义输入输出。按 Process Engine 12.1 文档的说法，调用活动把整个 pipeline 交给这个开始事件，可调用流程会自动把结果 pipeline 还给父流程。", sources: [131,132,133,134,135,136,139,137,138], reviewed: "2026-11-29" },
        { id: "process-design.09", en: "Subprocesses sit inside the same model. New subprocesses are BPMN subprocesses; webMethods subprocesses are deprecated. A BPMN subprocess passes on only the output of the last branch to finish, so branches must be merged explicitly.", zh: "子流程在同一个模型里。新加的子流程是 BPMN 子流程；webMethods 子流程已弃用。BPMN 子流程只把最后完成的那条分支的输出往下传，所以要显式汇合各条分支。", sources: [131,132,133,134,135,136,139,137,138], reviewed: "2026-11-29" },
      ],
      practice: { en: "Prefer an OR join unless every path must really finish, and for each AND join decide what happens if one upstream path fails: a join timeout or an unsatisfied join handler. Give processes with a deadline their own timeout handler step rather than letting them fall into the general error handler, and calculate SLAs from a business calendar. Every retry loop drawn with transitions needs a Maximum Iterations value and a Step Iterations Exceeded path to a person. Reuse logic through callable processes with a clear signature, test on your own release how results come back to the parent, and merge branches before a BPMN subprocess ends.", zh: "除非每条路径真的都要走完，否则优先用 OR 合流；每个 AND 合流都先想好某条上游失败了怎么办：合流超时，还是未满足合流处理。有截止时间的流程配自己的超时处理步骤，不要让它掉进通用的错误处理；SLA 用业务日历算。每个用转移画出来的重试循环都要有 Maximum Iterations 和一条转给人的 Step Iterations Exceeded 路径。用签名清楚的可调用流程复用逻辑，结果怎样回到父流程要在自己的版本上实测，BPMN 子流程结束前先汇合各条分支。" },
      sources: [131,132,133,134,135,136,139,137,138]
    },
    {
      id: "rules", reviewed: "2026-11-29", title: { en: "webMethods Business Rules", zh: "webMethods Business Rules" },
      image: "assets/diagrams/process-vs-rules.svg",
      summary: { en: "Business Rules keep decision logic out of the process diagram so it can change without redeploying the process.", zh: "Business Rules 把决策逻辑从流程图里拿出来，这样改决策不用重新部署流程。" },
      facts: [
        { id: "rules.01", en: "A rule project is the container for data models, rule sets, decision entities and actions.", zh: "规则项目（rule project）是一个容器，装着数据模型、规则集、决策实体和动作。", sources: [16,17,18], reviewed: "2026-11-29" },
        { id: "rules.02", en: "Decision entities are decision tables, decision trees and event rules; a rule set groups related decision entities.", zh: "决策实体包括决策表、决策树和事件规则；规则集把相关的决策实体放在一起。", sources: [16,17,18], reviewed: "2026-11-29" },
        { id: "rules.03", en: "In a decision table, columns are conditions (IF) or results (THEN), and each row is one rule.", zh: "在决策表里，每一列是条件（IF）或结果（THEN），每一行是一条规则。", sources: [16,17,18], reviewed: "2026-11-29" },
        { id: "rules.04", en: "Rule actions are Data, Service or Process actions; a decision table with a manual decision point must be process-aware.", zh: "规则动作分为 Data、Service 和 Process 三种；包含人工决定点的决策表必须设为 Process Aware。", sources: [16,17,18], reviewed: "2026-11-29" },
        { id: "rules.05", en: "Rule projects are tested locally in Designer, exported and deployed to Integration Server as the runtime, and can be shared through the My webMethods Server repository for business analysts.", zh: "规则项目先在 Designer 里本地测试，然后导出并部署到作为运行时的 Integration Server，还可以通过 My webMethods Server 的仓库共享给业务分析师。", sources: [16,17,18], reviewed: "2026-11-29" },
      ],
      practice: { en: "Put thresholds, eligibility and routing in decision tables owned by the business; for enterprise-wide governance, versioning and testing at scale, consider IBM ODM decision services.", zh: "把门槛、资格和分派路线放进由业务部门负责的决策表；如果需要全企业范围的治理、版本管理和大规模测试，可以考虑 IBM ODM 决策服务。" },
      sources: [16,17,18]
    },
    {
      id: "rules-config", reviewed: "2026-11-29", title: { en: "Rule Engine configuration & Rule Tasks", zh: "规则引擎配置和规则任务" },
      image: "assets/diagrams/rule-task-hot-deploy.svg",
      summary: { en: "How to wire webMethods Business Rules into a process and deploy them so changes stay agile.", zh: "怎样把 webMethods Business Rules 接进流程，并以保持灵活的方式部署它们。" },
      facts: [
        { id: "rules-config.01", en: "Rules Engine runs on Integration Server (WmBusinessRules package). By default, rules run on the Integration Server where the Process Engine is installed; to run them on a remote Integration Server, create a remote server alias named businessrulesruntime in Integration Server Administrator (or use configuration variables on Microservices Runtime).", zh: "规则引擎运行在 Integration Server 上（WmBusinessRules 包）。默认情况下，规则在装了 Process Engine 的那台 Integration Server 上运行；要在另一台 Integration Server 上运行，就在 Integration Server Administrator 里建一个名为 businessrulesruntime 的远程服务器别名（Microservices Runtime 上则用配置变量）。", sources: [21,22,23,24,25,26,27,28,29], reviewed: "2026-11-29" },
        { id: "rules-config.02", en: "In Designer, place a Rule Task on the process canvas (or drag a rule from the Rules Explorer). In Properties → Implementation set Rule Type to Rule Set or Decision Entity and browse to the asset.", zh: "在 Designer 里，把一个 Rule Task 放到流程画布上（或者从 Rules Explorer 里拖一条规则过来）。在 Properties → Implementation 里把 Rule Type 设为 Rule Set 或 Decision Entity，再选中对应的资产。", sources: [21,22,23,24,25,26,27,28,29], reviewed: "2026-11-29" },
        { id: "rules-config.03", en: "Map process variables to the rule inputs and the rule outputs back to process variables. Outputs are typically used by a subsequent Exclusive Gateway.", zh: "把流程变量映射到规则输入，再把规则输出映射回流程变量。输出通常交给紧接着的排他网关使用。", sources: [21,22,23,24,25,26,27,28,29], reviewed: "2026-11-29" },
        { id: "rules-config.04", en: "A decision table that contains a manual decision (Task Action) must be marked Process Aware; map TaskData, make the task's inputs and outputs match the table's, and map ProcessData outbound only (never overwrite or drop it).", zh: "包含人工决定（Task Action）的决策表必须标为 Process Aware；要映射 TaskData，让任务的输入输出和表的一致，ProcessData 只做向外映射（绝不能覆盖或丢弃它）。", sources: [21,22,23,24,25,26,27,28,29], reviewed: "2026-11-29" },
        { id: "rules-config.05", en: "To use a rule action in a process, set the process's Minimum Logging Level to 5 (Process and all steps).", zh: "要在流程里使用规则动作，把流程的 Minimum Logging Level 设为 5（流程及所有步骤）。", sources: [21,22,23,24,25,26,27,28,29], reviewed: "2026-11-29" },
        { id: "rules-config.06", en: "Event rules require a corresponding JMS trigger on the target Integration Server.", zh: "事件规则需要目标 Integration Server 上有对应的 JMS 触发器。", sources: [21,22,23,24,25,26,27,28,29], reviewed: "2026-11-29" },
        { id: "rules-config.07", en: "Hot Deploy pushes a rule project to one or more Integration Servers from the Business Rules UI in My webMethods or via Deployer; first configure the Integration Server connection (host, port, user, password) under Administration > My webMethods > System Settings > Business Rules Settings; for a cluster, or a group of servers sharing database components, one connection is enough.", zh: "Hot Deploy 可以在 My webMethods 的 Business Rules 界面里或通过 Deployer，把规则项目推到一台或多台 Integration Server；事先要在 Administration > My webMethods > System Settings > Business Rules Settings 里配置好 Integration Server 的连接（主机、端口、用户、密码）；集群或共用数据库组件的一组服务器，配一台就够了。", sources: [21,22,23,24,25,26,27,28,29], reviewed: "2026-11-29" },
        { id: "rules-config.08", en: "Advanced Rule Task properties (Process Developer mode) include Integration Server Name, Allow Parallel Execution, and Compensating marker.", zh: "规则任务的高级属性（Process Developer 模式下）包括 Integration Server Name、Allow Parallel Execution 和 Compensating 标记。", sources: [21,22,23,24,25,26,27,28,29], reviewed: "2026-11-29" },
      ],
      practice: { en: "Design rule outputs as clear enumerations (APPROVE / REFER / REJECT). Keep Rules Engine on a dedicated or horizontally scalable IS node in production. Combine process audit (path & timing) with rule decision logs (inputs & outcome) for full explainability.", zh: "把规则输出设计成清楚的枚举值（APPROVE / REFER / REJECT）。生产环境中把规则引擎放在专用的、或者可以横向扩展的 IS 节点上。把流程审计（走了哪条路、花了多久）和规则决策日志（输入和结果）结合起来，才能把决定完整地解释清楚。" },
      sources: [21,22,23,24,25,26,27,28,29]
    },
    {
      id: "rules-to-odm", reviewed: "2026-11-29", title: { en: "Moving webMethods Business Rules to IBM ODM", zh: "把 webMethods Business Rules 迁到 IBM ODM" },
      summary: { en: "The concepts map closely, but the two engines order and stop rules differently, so a move is a rebuild with side-by-side testing, not an export.", zh: "两边概念大体对得上，但规则按什么顺序跑、什么时候停不一样，所以迁移是重建加并行对比，不是导出导入。" },
      facts: [
        { id: "rules-to-odm.01", en: "A webMethods rule project holds data models, rule sets, decision entities and actions. In ODM, rules are written against a business object model (BOM) mapped to an execution object model (XOM), packaged as rulesets and deployed to Rule Execution Server as a RuleApp.", zh: "webMethods 的规则项目装着数据模型、规则集、决策实体和动作。ODM 的规则写在业务对象模型（BOM）上，BOM 映射到执行对象模型（XOM）；规则打包成 ruleset，以 RuleApp 的形式部署到 Rule Execution Server。", sources: [16,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70], reviewed: "2026-11-29" },
        { id: "rules-to-odm.02", en: "Both products use decision tables in which each row is one rule. In ODM, a decision table runs from the first row to the last, and each row whose conditions are met performs its actions.", zh: "两边的决策表都是一行一条规则。ODM 的决策表从第一行跑到最后一行，条件满足的每一行都会执行它的动作。", sources: [16,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70], reviewed: "2026-11-29" },
        { id: "rules-to-odm.03", en: "A webMethods rule set is Inferential (the default) or Sequential, and its mode overrides the modes of the decision tables inside it. A decision table can be Inferential, Sequential All, or Sequential First, which stops after the first rule that fires.", zh: "webMethods 的规则集是 Inferential（推理，默认）或 Sequential（顺序），规则集的模式会覆盖其中决策表自己的模式。单张决策表可以是 Inferential、Sequential All，或 Sequential First（第一条规则触发后就停）。", sources: [16,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70], reviewed: "2026-11-29" },
        { id: "rules-to-odm.04", en: "In ODM, order and stopping are set on each rule task of a ruleflow: the execution mode (Fastpath, the default for new rule tasks since V8.6; Sequential; or RetePlus, the only one of the three with inference) and the exit criteria (None runs every applicable rule; Rule runs only the first applicable rule; RuleInstance runs only its first instance).", zh: "ODM 在规则流的每个规则任务上设定顺序和停止方式：执行模式（Fastpath，自 V8.6 起是新建规则任务的默认值；Sequential；RetePlus，三者中唯一支持推理的）和退出条件（None 执行所有适用的规则；Rule 只执行第一条适用的规则；RuleInstance 只执行它的第一个实例）。", sources: [16,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70], reviewed: "2026-11-29" },
        { id: "rules-to-odm.05", en: "webMethods rules can call an Integration Server service, or start or join a process instance, from inside a rule through Service and Process actions.", zh: "webMethods 的规则可以通过 Service 和 Process 动作，在规则里直接调用 Integration Server 服务，或者启动、加入一个流程实例。", sources: [16,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70], reviewed: "2026-11-29" },
        { id: "rules-to-odm.06", en: "My webMethods Server has REST services that list rule projects and return a decision table as JSON. ODM's Business console can import an Excel file into an existing decision table, but the import cannot change the table's structure.", zh: "My webMethods Server 有 REST 服务，能列出规则项目，并以 JSON 返回一张决策表。ODM 的 Business console 可以把 Excel 文件导入一张已有的决策表，但导入改不了表的结构。", sources: [16,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70], reviewed: "2026-11-29" },
        { id: "rules-to-odm.07", en: "Integration Server has a REST service that executes a rule set or decision entity and returns the results. ODM's REST execution service runs a deployed ruleset with JSON; execution with XML has been deprecated since V8.11.1.", zh: "Integration Server 有一个 REST 服务，可以执行规则集或单个决策实体并返回结果。ODM 的 REST 执行服务用 JSON 运行已部署的 ruleset；用 XML 执行自 V8.11.1 起已弃用。", sources: [16,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70], reviewed: "2026-11-29" },
        { id: "rules-to-odm.08", en: "Rule Execution Server can generate an OpenAPI description (YAML or JSON) of a deployed ruleset. Integration Server can create a consumer REST API descriptor from a Swagger 2.0 or OpenAPI 3.0.x document, which generates a connector service that a process step can call.", zh: "Rule Execution Server 能为已部署的 ruleset 生成 OpenAPI 描述（YAML 或 JSON）。Integration Server 能用 Swagger 2.0 或 OpenAPI 3.0.x 文档生成 consumer REST API descriptor，自动生成一个流程步骤可以调用的连接服务。", sources: [16,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70], reviewed: "2026-11-29" },
        { id: "rules-to-odm.09", en: "The public IBM and Software AG documentation reviewed for this site describes no tool that converts a webMethods rule project into an ODM project (checked 19 Nov 2026).", zh: "本站查阅的 IBM 和 Software AG 公开文档里，没有把 webMethods 规则项目转换成 ODM 项目的工具（2026 年 11 月 19 日核）。", sources: [16,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70], reviewed: "2026-11-29" },
      ],
      practice: { en: "Move one decision table at a time, starting with the one that changes most and is shared by the most processes. Rebuild its structure in ODM, load the rows from Excel, then run the same historical inputs through both REST services and switch only when every outcome matches; keep the old rules for rollback. Keep Service and Process actions in the process and let the ODM rule return only a decision. Leave event rules and inferential rule sets for last: they need RetePlus or a redesign.", zh: "一次搬一张决策表，先搬改得最勤、被最多流程共用的那张。先在 ODM 里重建表结构，再用 Excel 导入行，然后拿同一批历史输入分别调用两边的 REST 服务，结果全部一致才切换，旧规则保留以便回退。Service 和 Process 动作留在流程里，ODM 规则只返回决定。事件规则和推理规则集放到最后：它们需要 RetePlus 或重新设计。" },
      sources: [16,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70]
    },
    {
      id: "rules-in-practice", reviewed: "2026-11-29", title: { en: "Business Rules in practice: data models, tests, guardrails and REST", zh: "Business Rules 实战：数据模型、测试、护栏和 REST" },
      summary: { en: "Most problems after go-live sit around the tables, not in them: document types that change, untested edge cases, business edits without checks, and two ways to call the same rule with different defaults.", zh: "上线后的问题多半出在表外面：文档类型改了、边界没测、业务改表没有检查，以及同一条规则两种调用方式的默认值不同。" },
      facts: [
        { id: "rules-in-practice.01", en: "Rules are written against Integration Server document types. Each document type is mapped to a data model that is stored in the rule project, and the Rules Engine uses instances of that data model at run time.", zh: "规则是在 Integration Server 文档类型上写的。每个文档类型映射成一个数据模型，存在规则项目里；运行时，规则引擎用这个数据模型的实例。", sources: [105,106,107,109,110,111,112,113,114,115,116,117,118], reviewed: "2026-11-29" },
        { id: "rules-in-practice.02", en: "When the document type changes, right-click the data model in Rules Explorer and choose Sync Data Model. The documentation warns that changes to the document type's fields may make decision entities invalid.", zh: "文档类型改了以后，在 Rules Explorer 里右键数据模型，选 Sync Data Model。文档提醒：文档类型的字段改动可能让决策实体失效。", sources: [105,106,107,109,110,111,112,113,114,115,116,117,118], reviewed: "2026-11-29" },
        { id: "rules-in-practice.03", en: "An event rule is an event plus one or more results. It reads WHENEVER an event source CHANGED THEN a result (from 10.11, CHANGED is the only event type), where the change comes from another event rule or a decision table; a result assigns a value or runs an action. Event rules work properly only inside a rule set.", zh: "事件规则由一个事件和一个或多个结果组成。写法是 WHENEVER 某个事件源 CHANGED THEN 结果（10.11 起只有 CHANGED 这一种事件类型），变化来自其他事件规则或决策表；结果可以赋值，也可以执行动作。事件规则必须放在规则集里才能正常工作。", sources: [105,106,107,109,110,111,112,113,114,115,116,117,118], reviewed: "2026-11-29" },
        { id: "rules-in-practice.04", en: "Rules can be tested locally in Designer before they are exported: Run As runs a decision table, decision tree, event rule or rule set and shows the outcome in the Results view. Test input values can be saved and loaded again, and a launch configuration can prompt for data at launch.", zh: "规则可以在导出前在 Designer 里本地测试：用 Run As 运行决策表、决策树、事件规则或规则集，结果显示在 Results 视图。测试输入可以保存、再加载；启动配置可以设成启动时提示输入数据。", sources: [105,106,107,109,110,111,112,113,114,115,116,117,118], reviewed: "2026-11-29" },
        { id: "rules-in-practice.05", en: "A data provider service is an external REST service assigned to one decision table column. It supplies the values and descriptions for the cell's drop-down list; in STRICT mode only the listed values can be entered.", zh: "数据提供服务是一个外部 REST 服务，分配给决策表的某一列，为单元格的下拉列表提供值和说明；STRICT 模式下只能选列表里的值。", sources: [105,106,107,109,110,111,112,113,114,115,116,117,118], reviewed: "2026-11-29" },
        { id: "rules-in-practice.06", en: "A verification service receives a decision table column as JSON over POST and returns messages, each with a description, a row number and a severity of ERROR or WARNING.", zh: "校验服务通过 POST 收到决策表的一列（JSON），返回若干条消息，每条带说明、行号，以及 ERROR 或 WARNING 两种严重程度之一。", sources: [105,106,107,109,110,111,112,113,114,115,116,117,118], reviewed: "2026-11-29" },
        { id: "rules-in-practice.07", en: "CSV import in My webMethods adds rules to an existing decision table. Imported rows are appended after the last rule and never overwrite it; columns map by position, the column count must match the table apart from In Effect, imported rules are always in effect, and action result columns cannot be imported.", zh: "My webMethods 的 CSV 导入给已有决策表加规则：导入的行追加在最后一条规则之后，不会覆盖；列按位置对应，列数要和表一致（In Effect 列除外），导入的规则一律始终生效，动作结果列不能导入。", sources: [105,106,107,109,110,111,112,113,114,115,116,117,118], reviewed: "2026-11-29" },
        { id: "rules-in-practice.08", en: "Integration Server's REST service POST …/businessrules/projects/invoke takes projectName, invocationTarget (RS/, DT/ or D3/), inputs, desiredOutputs and createMissingInputs, which defaults to false; an unknown project returns a 404 in the error field. The pub.businessrules.client:invoke service used in flows also defaults Create Missing Inputs to false (since 10.7; in 10.5 it defaulted to true).", zh: "Integration Server 的 REST 服务 POST …/businessrules/projects/invoke 接收 projectName、invocationTarget（RS/、DT/ 或 D3/）、inputs、desiredOutputs 和 createMissingInputs，后者默认为 false；项目不存在时 error 字段返回 404。流服务里用的 pub.businessrules.client:invoke 的 Create Missing Inputs 也默认为 false（10.7 起；10.5 时默认为 true）。", sources: [105,106,107,109,110,111,112,113,114,115,116,117,118], reviewed: "2026-11-29" },
        { id: "rules-in-practice.09", en: "To write Business Rules auditing to database tables, add the Java system property RulesAuditingDBOnOff=On to the servers, for example in Command Central; the procedure does not apply to Microservices Runtime. A Project Deployed record holds the event time, correlation ID, Integration Server host and port, and project name.", zh: "要把 Business Rules 审计信息写进数据库表，给服务器加 Java 系统属性 RulesAuditingDBOnOff=On（比如在 Command Central 里）；这套做法不适用于 Microservices Runtime。一条「项目已部署」记录包括事件时间、关联 ID、Integration Server 的主机和端口，以及项目名。", sources: [105,106,107,109,110,111,112,113,114,115,116,117,118], reviewed: "2026-11-29" },
      ],
      practice: { en: "Treat the document types behind rules as contracts: before renaming a field, find which rule projects use it, then sync, fix invalid tables and rerun the tests. Keep a small set of saved test inputs with each project (every boundary, every customer type, one missing input) and run them before every hot deploy. When the business edits tables, give enumerated columns a STRICT drop-down, put cross-row checks such as overlapping ranges in a verification service, and use CSV only to append. Leave Create Missing Inputs at its default of false on both the REST and the flow service, validate inputs before calling either, and switch on database auditing before go-live.", zh: "把规则背后的文档类型当成契约：改字段名之前先查哪些规则项目在用，改完同步、修好失效的表、重跑测试。每个项目带一小组保存好的测试输入（每个边界、每种客户类型、一个缺输入），每次热部署前都跑一遍。业务自己改表时，枚举列配 STRICT 下拉，范围重叠这类跨行检查放进校验服务，CSV 只用来追加。REST 服务和流服务的 Create Missing Inputs 都保持默认的 false，调用之前先校验输入；上线前打开数据库审计。" },
      sources: [105,106,107,109,110,111,112,113,114,115,116,117,118]
    },
    {
      id: "cloud-deploy", reviewed: "2026-11-20", title: { en: "Deploying decision services on IBM Cloud: Code Engine, ODM and Decision Optimization", zh: "在 IBM Cloud 上部署决策服务：Code Engine、ODM 和 Decision Optimization" },
      summary: { en: "Where the rules and optimisation around a process can run on IBM Cloud: Code Engine's three workload types have hard time limits, ODM containers are supported on certified Kubernetes (with full support on OpenShift), and optimisation models can run as managed Decision Optimization jobs.", zh: "流程周边的规则和优化在 IBM Cloud 上能放在哪：Code Engine 三种形态各有硬性时间上限；ODM 容器只支持认证的 Kubernetes，在 OpenShift 上支持最全；优化模型可以部署成托管的 Decision Optimization 作业。" },
      facts: [
        { id: "cloud-deploy.01", en: "IBM Cloud Code Engine runs functions, applications and jobs with different limits. A function runs for at most 120 seconds, with request and response bodies of up to 5 MB. An application's timeout is 300 seconds by default and 600 seconds at most. A job runs for 7,200 seconds (2 hours) by default and 86,400 seconds (24 hours) at most.", zh: "IBM Cloud Code Engine 把容器跑成函数、应用或作业，三者上限不同。函数最长运行 120 秒，请求体和响应体最大 5 MB。应用的超时默认 300 秒，最长 600 秒。作业默认运行 7,200 秒（2 小时），最长 86,400 秒（24 小时）。", sources: [119,120,121,122,123,124,125], reviewed: "2026-11-20" },
        { id: "cloud-deploy.02", en: "A Code Engine job retries a failed run 3 times by default, and at most 5 times.", zh: "Code Engine 作业失败后默认重试 3 次，最多 5 次。", sources: [119,120,121,122,123,124,125], reviewed: "2026-11-20" },
        { id: "cloud-deploy.03", en: "Each update of an application configuration property creates a new revision of the application. Code Engine keeps only the latest inactive revision in addition to the active one, so older revisions are not available to go back to.", zh: "应用的配置属性每更新一次，就生成一个新的修订版。Code Engine 除了当前生效的修订版，只保留最近的一个旧修订版，更早的修订版回不去。", sources: [119,120,121,122,123,124,125], reviewed: "2026-11-20" },
        { id: "cloud-deploy.04", en: "By default a Code Engine application can receive requests from the public internet, from a private network and from components in the same project. Its visibility can be narrowed, for example to other Code Engine resources in the same project plus the private network through Virtual Private Endpoints.", zh: "Code Engine 应用默认能接收来自公网、私网和同一项目内组件的请求。可见性可以收窄，比如只让同一项目里的 Code Engine 资源访问，再加上经虚拟私有端点（VPE）的私网访问。", sources: [119,120,121,122,123,124,125], reviewed: "2026-11-20" },
        { id: "cloud-deploy.05", en: "IBM Operational Decision Manager containers are supported only on CNCF Certified Kubernetes platforms, using the commercially available Kubernetes engine. IBM runs compatibility tests only on Red Hat OpenShift Container Platform and supports its platform configuration, such as networking, load balancing and security; on other platforms IBM cannot assist with environment setup (support note last modified in October 2020).", zh: "IBM Operational Decision Manager 容器只支持 CNCF 认证的 Kubernetes 平台，而且要用商用的 Kubernetes 引擎。IBM 只在 Red Hat OpenShift Container Platform 上做兼容性测试，并支持它的网络、负载均衡和安全等平台配置；在其他平台上，IBM 不能协助搭建环境（这份支持说明最后修改于 2020 年 10 月）。", sources: [119,120,121,122,123,124,125], reviewed: "2026-11-20" },
        { id: "cloud-deploy.06", en: "In watsonx.ai Runtime, a Decision Optimization model is packaged as a .tar.gz, .zip or .jar archive and uploaded to a deployment space. You choose a hardware specification and a runtime (do_22.1 is based on CPLEX 22.1.1.0), then submit jobs to the deployment and monitor their states.", zh: "在 watsonx.ai Runtime 里，Decision Optimization 模型打包成 .tar.gz、.zip 或 .jar 归档，上传到部署空间。选好硬件规格和运行时（do_22.1 基于 CPLEX 22.1.1.0），然后向部署提交作业、查看作业状态。", sources: [119,120,121,122,123,124,125], reviewed: "2026-11-20" },
        { id: "cloud-deploy.07", en: "Decision Optimization deployments use the S (2 vCPU, 8 GB), M (4 vCPU, 16 GB), L (8 vCPU, 32 GB) or XL (16 vCPU, 64 GB) hardware specifications.", zh: "Decision Optimization 部署可选的硬件规格是 S（2 个 vCPU、8 GB）、M（4 个 vCPU、16 GB）、L（8 个 vCPU、32 GB）和 XL（16 个 vCPU、64 GB）。", sources: [119,120,121,122,123,124,125], reviewed: "2026-11-20" },
        { id: "cloud-deploy.08", en: "The Community Edition of CPLEX solves problems with up to 1,000 variables and 1,000 constraints (or a 1000 × 1000 search space for constraint programming). Larger problems need a runtime or licence with the full commercial edition.", zh: "CPLEX 社区版能求解最多 1,000 个变量、1,000 个约束的问题（约束规划是 1000 × 1000 的搜索空间）。更大的问题要用带完整商用版的运行时或许可。", sources: [119,120,121,122,123,124,125], reviewed: "2026-11-20" },
      ],
      practice: { en: "Pick the Code Engine workload by the worst-case solve time, not the average: up to 120 seconds a function, up to 600 seconds an application, longer a job or a Decision Optimization deployment. Lower the retries on long jobs, because with the default of 3 a run that keeps timing out costs up to four times as much. Keep policy values such as limits and shares in the rules, so a policy change does not rebuild the solver image; tag images with versions rather than latest and rerun a set of golden test cases after every update, since only one earlier revision is kept. Narrow the solver's visibility to the project, keep credentials in Code Engine secrets, and count variables before production so the Community Edition limit does not surprise you. No IBM statement was found that supports running ODM itself on Code Engine; for production ODM use ODM on Cloud or OpenShift.", zh: "按最坏情况的求解时间选 Code Engine 形态，不按平均值：120 秒以内用函数，600 秒以内用应用，更长用作业或 Decision Optimization 部署。长作业要调低重试次数：默认 3 次，一直超时的话最多会跑四遍、花四倍的钱。上限、比例这类政策数字放在规则里，政策一改不用重建求解镜像；镜像用版本号打标签，不用 latest，每次更新后重跑一组黄金用例，因为只保留一个旧修订版。求解服务的可见性收窄到项目内，凭据放在 Code Engine 的 secret 里；上线前先数变量个数，免得被社区版的上限卡住。没找到 IBM 支持把 ODM 本体跑在 Code Engine 上的说明；生产环境的 ODM 用 ODM on Cloud 或 OpenShift。" },
      sources: [119,120,121,122,123,124,125]
    },
    {
      id: "monitor", reviewed: "2026-11-29", title: { en: "Monitor, resubmit and Optimize", zh: "Monitor、重新提交和 Optimize" },
      summary: { en: "Monitor is where operations find, fix and re-run process instances; Optimize for Process adds KPIs and analytics on top.", zh: "Monitor 是运维查找、修复、重跑流程实例的地方；Optimize for Process 在它之上加了 KPI 和分析。" },
      facts: [
        { id: "monitor.01", en: "Monitor runs in My webMethods: Navigate > Applications > Monitoring. Process instances are under Monitoring > Business > Process Instances.", zh: "Monitor 在 My webMethods 里：Navigate > Applications > Monitoring。流程实例在 Monitoring > Business > Process Instances 下面。", sources: [30,31,32,33,34,35,36], reviewed: "2026-11-29" },
        { id: "monitor.02", en: "A failed instance can be resubmitted from any step that failed. A completed instance can be resubmitted from any step that was enabled for resubmission before the instance began executing.", zh: "失败的实例可以从任何一个失败的步骤重新提交。已完成的实例，只能从实例开始执行之前就已设为可重新提交的步骤重新提交。", sources: [30,31,32,33,34,35,36], reviewed: "2026-11-29" },
        { id: "monitor.03", en: "Before resubmitting, you can edit the pipeline data of a step, which helps when bad data caused the failure. Only webMethods-executed processes can be resubmitted.", zh: "重新提交之前，你可以修改某一步的 pipeline 数据，如果失败是坏数据引起的，这很有用。只有由 webMethods 执行的流程才能重新提交。", sources: [30,31,32,33,34,35,36], reviewed: "2026-11-29" },
        { id: "monitor.04", en: "Resubmit Closest re-runs from the failed step if it is resubmit-enabled, otherwise from the closest resubmit-enabled step that ran before it; Resubmit Earliest re-runs the rest of the instance from the first resubmit-enabled step.", zh: "Resubmit Closest：如果失败的步骤可以重新提交，就从它重跑，否则从它之前、离它最近的可重新提交且已经跑过的步骤重跑；Resubmit Earliest：从第一个可重新提交的步骤开始重跑这个实例余下的部分。", sources: [30,31,32,33,34,35,36], reviewed: "2026-11-29" },
        { id: "monitor.05", en: "Monitor actions need functional privileges granted by a My webMethods Server administrator, for example Business Monitoring > Resubmit and Business Monitoring > Modify and Resubmit.", zh: "Monitor 里的操作需要 My webMethods Server 管理员授予功能权限，比如 Business Monitoring > Resubmit 和 Business Monitoring > Modify and Resubmit。", sources: [30,31,32,33,34,35,36], reviewed: "2026-11-29" },
        { id: "monitor.06", en: "Designer comes with pre-defined process-level KPIs (Volume, Cycle Time, Error Count) that are uploaded to Optimize for Process, and developers can add custom ones; KPIs can combine business data with process and step metrics, such as Process Cycle Time by Customer.", zh: "Designer 自带预定义的流程级 KPI（Volume、Cycle Time、Error Count），上传到 Optimize for Process，开发人员还可以加自定义 KPI；KPI 可以把业务数据和流程、步骤指标结合起来，比如「按客户统计的流程周期时间」。", sources: [30,31,32,33,34,35,36], reviewed: "2026-11-29" },
        { id: "monitor.07", en: "The Process Analytics page (Monitoring > Business > Process Analytics) analyses process activity over the current or previous day.", zh: "Process Analytics 页面（Monitoring > Business > Process Analytics）分析当天或前一天的流程活动。", sources: [30,31,32,33,34,35,36], reviewed: "2026-11-29" },
      ],
      practice: { en: "Decide which steps must be re-runnable before go-live and enable them for resubmission: you cannot add it to instances already running. Grant Modify and Resubmit sparingly, because it changes live data.", zh: "上线之前就决定哪些步骤必须能重跑，并把它们设为可重新提交：已经在跑的实例没法再补加。Modify and Resubmit 权限要少给，因为它会改动线上数据。" },
      sources: [30,31,32,33,34,35,36]
    },
    {
      id: "diagnose", reviewed: "2026-12-15", official: true, title: { en: "Reading a stuck or failed instance: statuses, logging levels and diagnostic logs", zh: "读懂卡住或失败的实例：状态、日志级别和诊断日志" },
      summary: { en: "Before you repair an instance, read what Monitor says about it: the instance status, the step statuses, and how much the model was set to log.", zh: "修实例之前，先读懂 Monitor 告诉你的信息：实例状态、步骤状态，以及这个模型被设成记录多少数据。" },
      facts: [
        { id: "diagnose.01", en: "A process instance is Failed when one or more steps executed with errors, or when it is no longer tracked and is missing information. Failed (Escalated) means the parent process took control of the failed instance and carried on; it cannot be resubmitted, because the parent is no longer waiting for a response.", zh: "流程实例在这两种情况下是 Failed：一个或多个步骤执行出错，或者它已不再被跟踪、缺少信息。Failed (Escalated) 表示父流程接管了这个失败的实例并继续往下走；它不能重新提交，因为父流程已经不再等待响应。", sources: [200], reviewed: "2026-12-15" },
        { id: "diagnose.02", en: "Completed does not always mean clean. The status covers an instance that finished successfully and one that finished although one or more of its steps executed with errors, so check the step statuses as well.", zh: "Completed 不一定代表干净。这个状态既包括顺利结束的实例，也包括虽然结束、但有一个或多个步骤执行出错的实例，所以还要看步骤状态。", sources: [200], reviewed: "2026-12-15" },
        { id: "diagnose.03", en: "Revised means a running instance was updated to a new version of its process model. The status changes to Revised automatically, whatever it was before, and the instance uses the new version from the next step it executes.", zh: "Revised 表示一个运行中的实例被更新到了流程模型的新版本。不论原来是什么状态，都会自动变成 Revised，实例从下一个要执行的步骤起使用新版本。", sources: [200,201], reviewed: "2026-12-15" },
        { id: "diagnose.04", en: "If the new model version is incompatible with the one the instance was using, the instance fails; for example, when the next step it should run is no longer in the new version. You can update all running instances when you enable the new version, or one instance with Update on its Process Instance Detail page.", zh: "如果新版本和实例原来用的版本不兼容，实例就会失败；比如它接下来要执行的步骤在新版本里已经没有了。你可以在启用新版本时更新所有运行中的实例，也可以在单个实例的 Process Instance Detail 页面上点 Update 只更新这一个。", sources: [201], reviewed: "2026-12-15" },
        { id: "diagnose.05", en: "Step statuses tell you why an instance is not moving. Waiting: the step waits for an event, such as a document to arrive. Unsatisfied Join: some incoming transitions have not arrived. Expired: the time set for an event ran out before it happened, for example a join timeout. Retries Exceeded: the step was attempted more times than specified. Interrupted: an interrupting boundary event stopped it.", zh: "步骤状态能告诉你实例为什么不动了。Waiting：步骤在等某个事件，比如一份文档到达。Unsatisfied Join：有些进入的转移还没到。Expired：为某个事件设的时间在它发生之前就到了，比如 join 超时。Retries Exceeded：步骤被尝试的次数超过了设定。Interrupted：被一个中断型边界事件打断了。", sources: [202], reviewed: "2026-12-15" },
        { id: "diagnose.06", en: "The logging level set on the model decides what Monitor can show and resubmit. At 1 - None nothing is logged. At 2 - Errors only you see process status only for failed steps and can resubmit at the failed step. From 3 - Process only you always see process status. At 4 - Process and start events you also see the start step's status and can resubmit at a start or failed step. At 5 you see every step and can resubmit at any step that has a logged input pipeline.", zh: "模型上设的日志级别，决定了 Monitor 能显示什么、能重新提交什么。1 - None 什么都不记。2 - Errors only：只在步骤失败时能看到流程状态，只能在失败的步骤重新提交。从 3 - Process only 起，始终能看到流程状态。4 - Process and start events：还能看到开始步骤的状态，可以在开始步骤或失败的步骤重新提交。5：能看到每一个步骤，可以在任何记录了输入 pipeline 的步骤重新提交。", sources: [140], reviewed: "2026-12-15" },
        { id: "diagnose.07", en: "Messages from every process instance always go to the Integration Server server.log, mixed with Process Engine messages and other instances. Turn on Diagnostic Logging Enabled for a process model (Administration > Business > Business Processes > Edit) and its instances also write to a separate log file. IBM warns that this adds overhead for all instances of the model, so switch it off when you are done.", zh: "每个流程实例的日志消息始终都会进 Integration Server 的 server.log，和 Process Engine 的消息、其他实例的消息混在一起。给某个流程模型勾选 Diagnostic Logging Enabled（Administration > Business > Business Processes > Edit），它的实例还会另外写一个单独的日志文件。IBM 提醒这会给该模型的所有实例增加开销，所以用完就关掉。", sources: [203], reviewed: "2026-12-15" },
        { id: "diagnose.08", en: "With diagnostic logging on, each instance gets its own file named processInstanceID.log in the log folder of the WmPRT package. If the process runs on several servers, such as in a distributed environment, each server writes its own file with the same name, so you have to read all of them to see the whole instance. Messages that are not about the instance, such as correlating an incoming document, stay in server.log.", zh: "开启诊断日志后，每个实例会在 WmPRT 包的 log 目录里得到一个名为 processInstanceID.log 的文件。如果流程在多台服务器上运行，比如分布式环境，每台服务器都会写一个同名的文件，所以要把它们都看完才能看到实例的全貌。与实例无关的消息，比如接收文档时的关联，仍然留在 server.log。", sources: [204], reviewed: "2026-12-15" },
        { id: "diagnose.09", en: "To keep logging fast, IBM's advice is to choose level 2, 3 or 4, and level 5 only when you need ultimate quality of service. Store input pipelines only where you must, because it is usually enough to store them for failed steps, and remove data you do not need from pipelines to cut what is stored.", zh: "为了让日志写得快，IBM 的建议是选 2、3 或 4 级，只有在需要最高服务质量时才选 5 级。输入 pipeline 只在必须的地方存，因为通常只存失败步骤的就够了；还要把 pipeline 里不需要的数据删掉，减少存储量。", sources: [205], reviewed: "2026-12-15" },
        { id: "diagnose.10", en: "Do not log the same thing twice. For steps that run services, the Process Engine can write start, completion and failure entries and store input pipelines, and the services can do the same. A service run by a process step is called through a wrapper service, so it counts as a nested service, not a top-level one; coordinate the two kinds of logging.", zh: "不要把同样的信息记两遍。对运行服务的步骤，Process Engine 可以写开始、成功完成或失败的记录并存输入 pipeline，服务自己也可以这么做。由流程步骤运行的服务，其实是通过一个包装服务调用的，所以它算嵌套服务，而不是顶层服务；要协调好这两种日志。", sources: [205], reviewed: "2026-12-15" },
      ],
      practice: { en: "Before an incident, decide per model how much it logs: level 2 to 4 for most, 5 only where you need every step, and a short list of steps whose input pipelines you may need to resubmit. During an incident, read the instance status, then the step statuses, and switch diagnostic logging on for one model only while you look.", zh: "出事之前，就要为每个模型决定记录多少：大多数用 2 到 4 级，只有确实需要每个步骤时才用 5 级，再列出一份可能要重新提交、因此需要保存输入 pipeline 的步骤清单。出事时，先看实例状态，再看步骤状态，并且只在看的这段时间里给一个模型打开诊断日志。" },
      sources: [200,201,202,140,203,204,205]
    },
    {
      id: "repair", reviewed: "2026-12-15", official: true, title: { en: "Repairing instances: what resubmit needs and what it does", zh: "修复实例：重新提交需要什么、会做什么" },
      summary: { en: "Resubmit re-runs part of an instance, with its pipeline edited if you like. It only works when the model, the logging level, your privileges and the servers are ready for it.", zh: "重新提交会重跑实例的一部分，必要时还可以先改 pipeline。只有在模型、日志级别、你的权限和服务器都准备好的情况下，它才管用。" },
      facts: [
        { id: "repair.01", en: "To resubmit you need all of these: a process executed by webMethods; a logging level that records the input pipelines of the steps you want to resubmit; privileges to resubmit the instance and any process it calls; and an available Integration Server, because the resubmit buttons appear only when there is one.", zh: "要重新提交，下面几条缺一不可：流程由 webMethods 执行；日志级别能记录你想重新提交的那些步骤的输入 pipeline；你有权限重新提交这个实例以及它调用的所有流程；还有一台可用的 Integration Server，因为只有它在时，重新提交按钮才会出现。", sources: [206], reviewed: "2026-12-15" },
        { id: "repair.02", en: "In a clustered Integration Server environment Monitor resubmits to its own host Integration Server. In a non-clustered environment, to resubmit to a remote Integration Server, create an access control list in Integration Server Administrator and a remote server alias that uses it as its Execute ACL.", zh: "在 Integration Server 集群环境里，Monitor 把实例重新提交到它所在的那台 Integration Server。在非集群环境里，要重新提交到远程 Integration Server，需要在 Integration Server Administrator 里建一个访问控制列表（ACL），再建一个远程服务器别名，把这个 ACL 设为它的 Execute ACL。", sources: [206], reviewed: "2026-12-15" },
        { id: "repair.03", en: "If the Integration Server that hosts Monitor is not connected to any messaging product and has no process model fragments, resubmission needs one more setting. In Integration Server Administrator open Package > Management, clear Resubmit to local IS for the WmMonitor package, submit, and reload the package.", zh: "如果托管 Monitor 的 Integration Server 没有连接任何消息产品，也没有流程模型片段，重新提交还需要多做一项设置。在 Integration Server Administrator 里打开 Package > Management，对 WmMonitor 包清除 Resubmit to local IS 复选框，提交，然后重新加载这个包。", sources: [207], reviewed: "2026-12-15" },
        { id: "repair.04", en: "A completed instance can be resubmitted only from steps that were enabled for resubmission before the instance began executing. The setting has no effect on instances that are already running or have stopped. You can enable steps in Monitor (Edit > Step Settings) or in Designer.", zh: "已完成的实例，只能从实例开始执行之前就已设为可重新提交的步骤重新提交。这个设置对已经在运行或已经停止的实例没有影响。你可以在 Monitor（Edit > Step Settings）或 Designer 里设置。", sources: [208], reviewed: "2026-12-15" },
        { id: "repair.05", en: "Enabling a step for resubmission saves that step's pipeline data. IBM warns that enabling all steps of all process models may reduce performance, so enable only the steps you may really need to re-run.", zh: "把一个步骤设为可重新提交，会保存这个步骤的 pipeline 数据。IBM 提醒，把所有流程模型的所有步骤都设为可重新提交，可能会降低性能，所以只启用你真正可能需要重跑的步骤。", sources: [208], reviewed: "2026-12-15" },
        { id: "repair.06", en: "Resubmitting a failed instance marks it Resubmitted, runs the step with the pipeline passed in from Monitor, keeps the instance iteration and raises the step iteration, then runs the rest of the instance from that point. Resubmitting a completed instance creates a completely new iteration of the instance and raises the instance iteration.", zh: "重新提交失败的实例：把它标为 Resubmitted，用从 Monitor 传入的 pipeline 执行那一步，实例迭代号不变、步骤迭代号加一，然后从这一点起执行实例的其余部分。重新提交已完成的实例：创建一个全新的实例迭代，实例迭代号加一。", sources: [209], reviewed: "2026-12-15" },
        { id: "repair.07", en: "With an unhandled exception, the failing step has no exception handler: the step and the instance are marked Failed and the step's pipeline is saved at the point of failure. Other tracks that were already running continue until the instance reaches a logical stopping point. You then find the failed step, edit the pipeline and resubmit, and the instance continues to its logical conclusion with the changed values.", zh: "未处理的异常：失败的步骤没有异常处理器，步骤和实例都被标为 Failed，步骤的 pipeline 在失败那一刻被保存。失败前已经在跑的其他分支会继续跑，直到实例到达一个逻辑上的停止点。然后你找到失败的步骤，修改 pipeline 并重新提交，实例就用修改后的值继续运行到它逻辑上的结束。", sources: [210], reviewed: "2026-12-15" },
        { id: "repair.08", en: "A handled exception is one where the model has an exception handler, for example a boundary error event that leads to an error-handling flow. Resubmit still works for the failed step, but IBM says this is not a common pattern: a working handler should prevent the failure, so if you keep resubmitting, fix the exception handling logic instead.", zh: "已处理的异常，是指模型里有异常处理器，比如一个边界错误事件通向错误处理流程。失败的步骤仍然可以重新提交，但 IBM 说这不是常见做法：处理器正常工作就应该避免失败，所以如果你总要重新提交，就应该去修改异常处理逻辑。", sources: [211], reviewed: "2026-12-15" },
        { id: "repair.09", en: "You can repair a failed instance by resubmitting an earlier step that completed fine and editing its pipeline, but Monitor supports this only if that step was enabled for resubmission before the instance ran. A suspended instance resumes from where it was suspended when you click Resubmit Closest, Resubmit Earliest or Restart. A completed instance with no resubmit-enabled step, or whose enabled step never ran, cannot be resubmitted.", zh: "你可以重新提交一个更早、已经正常完成的步骤并修改它的 pipeline，来修复失败的实例，但只有在这个步骤于实例运行之前就已设为可重新提交时，Monitor 才支持这样做。已挂起（Suspended）的实例，在你点 Resubmit Closest、Resubmit Earliest 或 Restart 时，会从挂起的地方继续。已完成的实例如果没有设为可重新提交的步骤，或者设了但那个步骤没有执行过，就不能重新提交。", sources: [212,32], reviewed: "2026-12-15" },
      ],
      practice: { en: "Treat resubmit as a designed feature, not a rescue: before go-live pick the steps you may need to re-run, enable them, set a logging level that stores their input pipelines, and rehearse one resubmit on a test server. If you find yourself resubmitting the same failure, change the model or its exception handler instead.", zh: "把重新提交当成设计出来的功能，而不是临时抢救：上线之前选好可能需要重跑的步骤，启用它们，把日志级别设到能保存它们输入 pipeline 的水平，并在测试服务器上演练一次重新提交。如果你发现总在重新提交同一种失败，就应该去改模型或它的异常处理器。" },
      sources: [206,207,208,209,210,211,212,32]
    },
    {
      id: "deploy", reviewed: "2026-11-29", title: { en: "Building, versioning and deploying process models", zh: "流程模型的构建、版本和部署" },
      summary: { en: "A process model reaches a running server as a numbered version, and moves between environments as a composite built by the Asset Build Environment and deployed with Deployer.", zh: "流程模型以带编号的版本进入运行中的服务器；在不同环境之间，则以 Asset Build Environment 构建的 composite 为单位，用 Deployer 部署。" },
      facts: [
        { id: "deploy.01", en: "A new process starts at version 1 and you can create a new version in Designer; the Version value can be up to 50 characters. A version can be uploaded for analysis only, or built and uploaded for execution.", zh: "新流程从版本 1 开始，你可以在 Designer 里创建新版本；Version 值最长 50 个字符。一个版本可以只上传供分析，也可以构建后上传供执行。", sources: [85,91,92,93,94,95], reviewed: "2026-11-29" },
        { id: "deploy.02", en: "Both kinds of upload write process information to the Process Audit metadata tables, which you can view in My webMethods Server: WMPROCESSDEFINITION (name, ID, version, quality-of-service settings, BPM or BAM type, enabled status), WMSTEPDEFINITION, WMPROCESSIMAGE, WMSTEPTRANSITIONDEFINITION and WMCUSTOMFIELDDEFINITION.", zh: "两种上传都会把流程信息写进 Process Audit 元数据表，你可以在 My webMethods Server 里看到：WMPROCESSDEFINITION（名称、ID、版本、服务质量设置、BPM 或 BAM 类型、启用状态）、WMSTEPDEFINITION、WMPROCESSIMAGE、WMSTEPTRANSITIONDEFINITION 和 WMCUSTOMFIELDDEFINITION。", sources: [85,91,92,93,94,95], reviewed: "2026-11-29" },
        { id: "deploy.03", en: "For a process built for execution, Designer also records what was last built in a generation receipt (WMGENERATIONRECEIPT). Deployer copies the receipt to the target environment so that regeneration there can remove old assets, such as triggers and services, from the previous logical server; without a receipt that cleanup cannot happen.", zh: "对构建成可执行的流程，Designer 还会把最近一次构建的内容记在生成回执（WMGENERATIONRECEIPT）里。Deployer 会把回执复制到目标环境，这样在那里重新生成时，可以清理上一个逻辑服务器上的旧资产，比如触发器和服务；没有回执，就没法清理。", sources: [85,91,92,93,94,95], reviewed: "2026-11-29" },
        { id: "deploy.04", en: "After you build, upload and enable a new version, you can update any or all running instances of the model to use it.", zh: "构建、上传并启用新版本之后，你可以把模型的任意或全部运行中实例升级到新版本。", sources: [85,91,92,93,94,95], reviewed: "2026-11-29" },
        { id: "deploy.05", en: "You cannot change a model's subscription filter or Integration Server document type between versions, and you cannot delete a process model in My webMethods Server once an instance of it has run.", zh: "同一个模型的不同版本之间，不能改订阅过滤器和 Integration Server 文档类型；只要一个流程模型运行过实例，就不能在 My webMethods Server 里删除它。", sources: [85,91,92,93,94,95], reviewed: "2026-11-29" },
        { id: "deploy.06", en: "If one deployment set holds several versions of a model and enables more than one on the target, the version deployed last is the one that ends up enabled; confirm in Monitor that the right version is enabled.", zh: "如果一个部署集里有同一个模型的多个版本，并且在目标上启用了不止一个，最后部署的那个版本最终是启用的；要在 Monitor 里确认启用的是正确的版本。", sources: [85,91,92,93,94,95], reviewed: "2026-11-29" },
        { id: "deploy.07", en: "In repository-based deployment, the Asset Build Environment builds assets from your development environment or version control system into composites stored in a repository, and Deployer deploys them to target servers or groups. Runtime-based deployment has been deprecated since 10.5; the docs say to use the Asset Build Environment and repository-based deployment instead.", zh: "基于仓库的部署：Asset Build Environment 把开发环境或版本控制系统里的资产构建成 composite，存进仓库，Deployer 再把它们部署到目标服务器或服务器组。基于运行时的部署从 10.5 起已弃用；文档要求改用 Asset Build Environment 和基于仓库的部署。", sources: [85,91,92,93,94,95], reviewed: "2026-11-29" },
        { id: "deploy.08", en: "A composite is a compressed file of asset definitions and dependencies for one runtime component, and every build also writes an ACDL descriptor, an XML manifest that Deployer reads. Deployable components include the Process Engine (BPM Process Development), Task Engine, My webMethods Server, Optimize, Integration Server, Business Rules and Universal Messaging.", zh: "composite 是一个压缩文件，装着某一个运行时组件的资产定义和依赖，每次构建还会生成一个 ACDL 描述文件，是 Deployer 读取的 XML 清单。可部署的组件包括 Process Engine（BPM Process Development）、Task Engine、My webMethods Server、Optimize、Integration Server、Business Rules 和 Universal Messaging。", sources: [85,91,92,93,94,95], reviewed: "2026-11-29" },
        { id: "deploy.09", en: "For daily or continuous builds, install the Asset Build Environment on a separate build machine; its build-number.xml numbers assets incrementally and can use a version-control revision number. A BPM build can be limited by process ID, process version or both.", zh: "每天或持续构建时，把 Asset Build Environment 装在单独的构建机上；它的 build-number.xml 会给资产逐次编号，也可以用版本控制的修订号。BPM 构建可以按流程 ID、流程版本，或两者一起限定范围。", sources: [85,91,92,93,94,95], reviewed: "2026-11-29" },
        { id: "deploy.10", en: "Deployer cannot work out dependencies for processes that are referenced dynamically, so you deploy those yourself. It also cannot show more than 2,500 assets at once, so the docs advise smaller deployment sets, and only models built for execution on Integration Server can be selected.", zh: "对于动态引用的流程，Deployer 算不出依赖，要你自己部署。它一次也不能显示超过 2,500 个资产，所以文档建议用较小的部署集；只有在 Integration Server 上构建成可执行的模型才能被选中。", sources: [85,91,92,93,94,95], reviewed: "2026-11-29" },
      ],
      practice: { en: "Run one pipeline: commit the process project to version control, build composites with the Asset Build Environment on a build machine, deploy through Deployer to test and then production, and check in Monitor which version is enabled. Raise the version number for every change that reaches a running instance, keep subscription filters and document types stable, and list dynamically referenced processes in your deployment checklist.", zh: "只走一条流水线：流程项目提交到版本控制，在构建机上用 Asset Build Environment 构建 composite，通过 Deployer 先部署到测试再到生产，并在 Monitor 里确认启用的是哪个版本。凡是会影响运行中实例的改动，都要升版本号；订阅过滤器和文档类型保持稳定；把动态引用的流程写进部署清单。" },
      sources: [85,91,92,93,94,95]
    },
    {
      id: "upgrade", reviewed: "2026-11-29", title: { en: "Upgrading from 10.15", zh: "从 10.15 升级" },
      summary: { en: "10.15 reaches end of support on 31 Oct 2027. An upgrade installs the new release side by side, then migrates databases, configuration and process models.", zh: "10.15 的支持在 2027 年 10 月 31 日结束。升级的做法是并排安装新版本，然后迁移数据库、配置和流程模型。" },
      facts: [
        { id: "upgrade.01", en: "IBM publishes an upgrade guide for each release; the 12.1 guide covers upgrades from 9.9 or later to 12.1. Its table of supported paths gives 10.1 to 11.1, 10.15 included, a direct upgrade to 12.1, while 9.9, 9.10 and 9.12 go directly only to 10.15; IBM does not test or support a path the table does not mark. Use the guide for your target release.", zh: "IBM 每个版本都发布一份升级指南；12.1 的指南涵盖从 9.9 或更高版本升级到 12.1。指南里的升级路径表显示：10.1 到 11.1（包括 10.15）可以直接升级到 12.1，而 9.9、9.10 和 9.12 只能直接升级到 10.15；表里没有标出的路径，IBM 不测试也不支持。请使用目标版本的指南。", sources: [37,199,38,39,40,3,46,47,48], reviewed: "2026-11-29" },
        { id: "upgrade.02", en: "You install the new release, migrate database components with Database Component Configurator, then migrate product configuration, data and assets with the migration utilities or Command Central (deprecated in 12.1).", zh: "先安装新版本，用 Database Component Configurator 迁移数据库组件，再用迁移工具或 Command Central（12.1 起已弃用）迁移产品配置、数据和资产。", sources: [37,199,38,39,40,3,46,47,48], reviewed: "2026-11-29" },
        { id: "upgrade.03", en: "Migrate the ProcessEngine and ProcessAudit database components if you want to finish in-progress instances, or resubmit completed or failed ones, in the new installation.", zh: "如果想在新环境里把进行中的实例跑完，或者重新提交已完成、已失败的实例，就要迁移 ProcessEngine 和 ProcessAudit 两个数据库组件。", sources: [37,199,38,39,40,3,46,47,48], reviewed: "2026-11-29" },
        { id: "upgrade.04", en: "For a process model with running instances, raise its version number before regenerating it in the new Designer; when you enable the new version in My webMethods and are asked whether to upgrade running processes, answer No.", zh: "对于还有实例在跑的流程模型，在新版 Designer 里重新生成之前，先把它的版本号调高；在 My webMethods 里启用新版本时，如果问你要不要升级正在运行的流程，回答 No。", sources: [37,199,38,39,40,3,46,47,48], reviewed: "2026-11-29" },
        { id: "upgrade.05", en: "After migrating, connect the ProcessEngine and ProcessAudit functions to their database components (Integration Server Administrator > Settings > JDBC Pools), reload the WmMonitor package, and make sure document retrieval is enabled for all webMethods Messaging triggers.", zh: "迁移完成后，把 ProcessEngine 和 ProcessAudit 功能连到它们的数据库组件（Integration Server Administrator > Settings > JDBC Pools），重新加载 WmMonitor 包，并确认所有 webMethods Messaging 触发器都启用了文档获取。", sources: [37,199,38,39,40,3,46,47,48], reviewed: "2026-11-29" },
        { id: "upgrade.06", en: "The Integration Server Pre-Upgrade Analyzer for 12.1 (July 2026) reports on custom packages, custom Java services and dependencies on changed or deprecated built-in services. It is provided as is, without support, and does not cover Process Engine, Task Engine, My webMethods Server or CAF assets.", zh: "12.1 版的 Integration Server 升级前分析工具（Pre-Upgrade Analyzer，2026 年 7 月）会报告自定义包、自定义 Java 服务，以及依赖已变更或已弃用内置服务的地方。它按原样提供、不含支持，也不覆盖 Process Engine、Task Engine、My webMethods Server 或 CAF 的资产。", sources: [37,199,38,39,40,3,46,47,48], reviewed: "2026-11-29" },
        { id: "upgrade.07", en: "From 11.1 and 12.1, IBM removed license keys from most webMethods products; the installer and Update Manager check your entitlement with your IBMid and an entitlement key.", zh: "从 11.1 和 12.1 起，IBM 去掉了大多数 webMethods 产品的许可证密钥；安装程序和 Update Manager 改用你的 IBMid 加授权密钥来核对授权。", sources: [37,199,38,39,40,3,46,47,48], reviewed: "2026-11-29" },
        { id: "upgrade.08", en: "For metered (transaction-based) contracts, 10.x keeps the transaction time defined in the last Software AG contract (3 seconds if none was defined) until you upgrade; 11.x and later always count 60 seconds as one transaction.", zh: "按交易量计费的合同，10.x 在升级前沿用上一份 Software AG 合同里定的交易时长（没写明就是 3 秒）；11.x 及以后一律按 60 秒算一笔交易。", sources: [37,199,38,39,40,3,46,47,48], reviewed: "2026-11-29" },
      ],
      practice: { en: "Rehearse on a copy of production first. Inventory in-flight instances and decide which must finish on the old release; plan rule projects, task applications and Monitor privileges together with the process models. The public analyzer only sizes the Integration Server part, so estimate the BPM part (process models, running instances, task applications, My webMethods pages) yourself, and confirm with IBM what your contract type means after the move.", zh: "先在生产环境的副本上演练。盘点正在进行中的实例，决定哪些必须在旧版本上跑完；规则项目、任务应用和 Monitor 权限要和流程模型一起规划。公开的分析工具只能估 Integration Server 那部分，BPM 那部分（流程模型、运行中的实例、任务应用、My webMethods 页面）要自己估；升级后合同类型意味着什么，要找 IBM 确认。" },
      sources: [37,199,38,39,40,3,46,47,48]
    },
    {
      id: "post-upgrade", reviewed: "2026-12-15", official: true, title: { en: "After the upgrade: first start, checks and clean-up", zh: "升级之后：首次启动、检查和收尾" },
      summary: { en: "Installing and migrating are only part of an upgrade. IBM's guide also lists what to read, check and change before you switch the old system off.", zh: "安装和迁移只是升级的一部分。IBM 的指南还列出了在关掉旧系统之前要读什么、查什么、改什么。" },
      facts: [
        { id: "post-upgrade.01", en: "Read the readme information for every release after your old one, up to and including the new one; for 9.9 that is 9.10 through 10.15. Read the matching IBM webMethods Infrastructure readmes too. They list known and resolved issues and changes to behaviour, services, parameters, properties and APIs, which can mean changing product files or assets after migration.", zh: "把你旧版本之后、直到新版本为止的每个版本的 readme 都读一遍；比如旧版本是 9.9，就读 9.10 到 10.15。对应版本的 IBM webMethods Infrastructure readme 也要读。它们列出已知和已解决的问题，以及行为、服务、参数、属性和 API 的变化，迁移之后你可能需要改产品文件或资产。", sources: [213], reviewed: "2026-12-15" },
        { id: "post-upgrade.02", en: "If the new product is on a different machine, update host names in the new product and in the product database tables, make sure absolute paths in configuration files are valid on the new machine, and, if the operating system or hardware differs, check the JVM settings.", zh: "如果新产品装在另一台机器上，要更新新产品里和产品数据库表里的主机名，确保配置文件里的绝对路径在新机器上有效；操作系统或硬件不同的话，还要检查 JVM 设置。", sources: [213], reviewed: "2026-12-15" },
        { id: "post-upgrade.03", en: "To avoid starting the old and the new product at once, you may have set Windows services to Manual and disabled the UNIX start-up scripts. When you stop the old product and start the new one, set them back to Automatic and re-enable the scripts. Reclaim disk space only after the new environment has been thoroughly tested, with the old product's Uninstaller or Command Central.", zh: "为了避免新旧产品同时启动，你可能把 Windows 服务设成了 Manual，并停用了 UNIX 的启动脚本。等你停掉旧产品、开始运行新产品时，再把它们改回 Automatic，并重新启用脚本。只有在新环境充分测试之后才回收磁盘空间，可以用旧产品的 Uninstaller 或 Command Central。", sources: [213], reviewed: "2026-12-15" },
        { id: "post-upgrade.04", en: "Initialize each new My webMethods Server instance by running mws.{bat|sh} -s instance_name init in the new MWS/bin directory. The components are deployed and the instance shuts itself down, and you restart it. The first start can take a long time, in rare cases an hour or more.", zh: "在新安装的 MWS/bin 目录里运行 mws.{bat|sh} -s instance_name init，初始化每一个新的 My webMethods Server 实例。组件部署完后，实例会自动关闭，然后你再重新启动它。第一次启动可能要很久，少数情况下超过一小时。", sources: [214], reviewed: "2026-12-15" },
        { id: "post-upgrade.05", en: "If the old and new My webMethods Server are on different machines, log on as Administrator and check the host name on Administration > My webMethods > Cluster Settings > Advanced Web and Cluster Configuration for MWS (the Host and MWS Front End URL field). Correct it if needed, and restart the instance from the Cluster Status and Control page.", zh: "如果新旧 My webMethods Server 在不同的机器上，用 Administrator 登录，检查 Administration > My webMethods > Cluster Settings > Advanced Web and Cluster Configuration for MWS 页面上的主机名（Host and MWS Front End URL 字段）。需要的话改正它，然后在 Cluster Status and Control 页面重启实例。", sources: [214], reviewed: "2026-12-15" },
        { id: "post-upgrade.06", en: "Business Rules projects deployed on My webMethods Server are migrated the first time a server instance starts; in a cluster the first node to start migrates all of them. While this runs, all rule projects on My webMethods Server are unavailable. The My webMethods Server log has the details, by default under MWS/server/instance_name/logs.", zh: "部署在 My webMethods Server 上的 Business Rules 项目，会在服务器实例第一次启动时迁移；在集群里，第一个启动的节点会迁移所有项目。迁移期间，My webMethods Server 上所有规则项目都不可用。详情在 My webMethods Server 的日志里，默认位于 MWS/server/instance_name/logs。", sources: [215], reviewed: "2026-12-15" },
        { id: "post-upgrade.07", en: "After the Business Rules migration, if the new installation directory has a different name, check the file-system location that Deployer uses for Business Rules asset deployment and restart My webMethods Server if you change it. If you use business verification or data providers, update their settings on the webMethods Business Rules Settings page (Administration > My webMethods > System Settings) and save.", zh: "Business Rules 迁移之后，如果新安装目录和旧的名字不同，要检查 Deployer 部署 Business Rules 资产所用的文件系统位置，改了的话要重启 My webMethods Server。如果你用了业务验证（business verification）或数据提供者（data provider），要在 webMethods Business Rules Settings 页面（Administration > My webMethods > System Settings）更新它们的设置并保存。", sources: [215], reviewed: "2026-12-15" },
        { id: "post-upgrade.08", en: "If you tested the new installation against a clone of the migrated database, which IBM recommends, switching to the live migrated database means running the My webMethods Server migration utility again for each server instance: choose the live database when asked, and choose to delete the migrated instances in the new installation.", zh: "如果你用迁移后数据库的克隆测试过新安装（IBM 推荐这样做），要切换到正式的迁移后数据库，就要对每个服务器实例再运行一次 My webMethods Server 迁移工具：被问到用哪个数据库时选正式数据库，被问到是删除还是保留新安装里已迁移的实例时，选择删除。", sources: [216], reviewed: "2026-12-15" },
        { id: "post-upgrade.09", en: "The migration utility moves #include directives from the old Java Service Wrapper configuration to the end of the new custom_wrapper.conf, so check them. If you edited wrapper.conf itself, which IBM says you should not do unless told to, copy those property values by hand into custom_wrapper.conf.", zh: "迁移工具会把旧的 Java Service Wrapper 配置里的 #include 指令移到新 custom_wrapper.conf 的末尾，所以要检查它们。如果你直接改过 wrapper.conf（IBM 说除非被告知，否则不应该改），就要手工把那些属性值复制到 custom_wrapper.conf 里。", sources: [217], reviewed: "2026-12-15" },
        { id: "post-upgrade.10", en: "Two things are not migrated for you. Custom assets and legacy custom applications are not transformed by the migration utility; deploying legacy custom applications to 12.1 without transforming and validating them is not supported. And since My webMethods Server 10.3 has no embedded database, instances that used one are not migrated; create a new instance and move content with Deployer or content import and export.", zh: "有两类东西不会替你迁移。自定义资产和旧的自定义应用不会被迁移工具转换；没有转换和验证就把旧的自定义应用部署到 12.1，是不被支持的。另外，从 My webMethods Server 10.3 起不再有内置数据库，用过内置数据库的实例不会被迁移；要新建一个实例，再用 Deployer 或内容导入导出把内容搬过去。", sources: [218,219], reviewed: "2026-12-15" },
        { id: "post-upgrade.11", en: "For a My webMethods Server cluster, install Universal Messaging first, because since 10.0 the cluster no longer uses the database to exchange JMS events and needs Universal Messaging to stay in sync. Build a set of new installations that matches the old cluster and shut down all old nodes; you can then install fixes, migrate instances and initialize them in parallel. You do not need to upgrade IBM webMethods Infrastructure.", zh: "对 My webMethods Server 集群，要先装 Universal Messaging：从 10.0 起，集群不再用数据库交换 JMS 事件，而是需要 Universal Messaging 来保持各节点同步。建一组和旧集群一一对应的新安装，关掉所有旧节点，然后可以并行安装补丁、迁移实例、初始化实例。你不需要升级 IBM webMethods Infrastructure。", sources: [220], reviewed: "2026-12-15" },
      ],
      practice: { en: "Turn these facts into a cut-over checklist and rehearse it on a clone: readmes read, host names and paths changed, first start done and timed, rule projects migrated, custom applications transformed, auto-start re-enabled. Remove the old installation only after the new one has been thoroughly tested.", zh: "把这些事实做成一份切换清单，并在克隆环境里演练一遍：readme 读完了，主机名和路径改好了，首次启动做完并记下了时间，规则项目迁移完了，自定义应用转换好了，自动启动重新启用了。只有在新安装经过充分测试之后，才删除旧安装。" },
      sources: [213,214,215,216,217,218,219,220]
    },
    {
      id: "bpm-1015-to-121", reviewed: "2026-11-29", title: { en: "What changes for BPM from 10.15 to 12.1", zh: "从 10.15 到 12.1，BPM 改了什么" },
      summary: { en: "Moving from 10.15 to 12.1 is two Java platform jumps as well as a product upgrade: 11.1 brings Java 17 and a refreshed My webMethods Server, 12.1 brings Java 21 and Jakarta EE 10.", zh: "从 10.15 升到 12.1，不只是产品升级，还是两次 Java 平台跳跃：11.1 换到 Java 17 并更新了 My webMethods Server，12.1 换到 Java 21 和 Jakarta EE 10。" },
      facts: [
        { id: "bpm-1015-to-121.01", en: "IBM webMethods BPM 12.1 became generally available on 4 May 2026.", zh: "IBM webMethods BPM 12.1 于 2026 年 5 月 4 日正式发布（GA）。", sources: [71,72,73,74,6,75,76,77,78], reviewed: "2026-11-29" },
        { id: "bpm-1015-to-121.02", en: "Java runtime by release: BPMS components support Java 11 at runtime from 10.11 and all compile with Java 11 in 10.15; in 11.1 all webMethods BPM runtimes support Java 17; 12.1 moves to a runtime based on Java 21 and Jakarta EE 10.", zh: "各版本的 Java：从 10.11 起 BPMS 组件运行在 Java 11 上，10.15 全部用 Java 11 编译；11.1 所有 webMethods BPM 运行时支持 Java 17；12.1 换到基于 Java 21 和 Jakarta EE 10 的运行时。", sources: [71,72,73,74,6,75,76,77,78], reviewed: "2026-11-29" },
        { id: "bpm-1015-to-121.03", en: "In 11.1, My webMethods Server moves to Jetty 9.4.x and JavaServer Faces 2.3.9, replaces the Netscape SDK with UnboundID LDAP for user directories, supports IPv6, and supports OAuth for e-mail with Exchange Online and Microsoft 365.", zh: "11.1 里，My webMethods Server 升到 Jetty 9.4.x 和 JavaServer Faces 2.3.9，用户目录改用 UnboundID LDAP（取代 Netscape SDK），支持 IPv6，并支持 Exchange Online 和 Microsoft 365 邮件的 OAuth 认证。", sources: [71,72,73,74,6,75,76,77,78], reviewed: "2026-11-29" },
        { id: "bpm-1015-to-121.04", en: "In 11.1, the Task Engine on Integration Server adds lightweight user task management for automated processes, can run in pure integration scenarios, and offers a REST layer for all its core functions.", zh: "11.1 里，Integration Server 上的 Task Engine 为自动化流程加了轻量的人工任务管理，可以在纯集成场景里运行，所有核心功能都有 REST 接口。", sources: [71,72,73,74,6,75,76,77,78], reviewed: "2026-11-29" },
        { id: "bpm-1015-to-121.05", en: "Business Rules 10.15 deprecates rule audit events (auditing to database tables remains) and has removed external event rules, because the Event-Driven Architecture behind them has been deprecated since April 2018. Existing rule projects are upgraded automatically, or manually in Designer or My webMethods.", zh: "Business Rules 10.15 把规则审计事件标为弃用（仍可把审计信息写进数据库表），并移除了外部事件规则，因为它依赖的事件驱动架构（EDA）从 2018 年 4 月起就已弃用。现有规则项目会自动升级，也可以在 Designer 或 My webMethods 里手动升级。", sources: [71,72,73,74,6,75,76,77,78], reviewed: "2026-11-29" },
        { id: "bpm-1015-to-121.06", en: "Since 10.11, Business Rules runs on Java 11 and accepts only ISO 8601 and predefined Java date/time patterns, so rules with other date patterns need changing.", zh: "从 10.11 起，Business Rules 运行在 Java 11 上，只接受 ISO 8601 和 Java 预定义的日期时间格式，用了其他日期格式的规则要改。", sources: [71,72,73,74,6,75,76,77,78], reviewed: "2026-11-29" },
        { id: "bpm-1015-to-121.07", en: "webMethods Broker has been deprecated since 10.2 in favour of Universal Messaging, and webMethods subprocesses (used by models from 8.2.2 and earlier) are deprecated in favour of BPMN subprocesses.", zh: "webMethods Broker 从 10.2 起已弃用，改用 Universal Messaging；webMethods 子流程（8.2.2 及更早版本的模型在用）也已弃用，改用 BPMN 子流程。", sources: [71,72,73,74,6,75,76,77,78], reviewed: "2026-11-29" },
        { id: "bpm-1015-to-121.08", en: "An IBM security bulletin for CVE-2025-53689 (jackrabbit-spi-commons) lists My webMethods Server 10.15 up to Fix 6 and 11.1 up to Fix 2 as affected.", zh: "IBM 关于 CVE-2025-53689（jackrabbit-spi-commons）的安全公告列出受影响的版本：My webMethods Server 10.15 到 Fix 6、11.1 到 Fix 2。", sources: [71,72,73,74,6,75,76,77,78], reviewed: "2026-11-29" },
        { id: "bpm-1015-to-121.09", en: "The public 12.1 material reviewed for this site describes platform changes (Java 21, Jakarta EE 10, FIPS 140-3, containers) but no BPM-specific list of added or removed features (checked 19 Nov 2026).", zh: "本站查阅的 12.1 公开资料讲了平台变化（Java 21、Jakarta EE 10、FIPS 140-3、容器），但没有 BPM 专门的新增或移除功能清单（2026 年 11 月 19 日核）。", sources: [71,72,73,74,6,75,76,77,78], reviewed: "2026-11-29" },
      ],
      practice: { en: "Plan the jump as a platform change as well as an upgrade: Java 11 to 17 to 21, and javax to jakarta for any custom Java or CAF code under Jakarta EE 10. Before you migrate, find rules with custom date patterns or external event rules, convert old webMethods subprocesses, move off Broker, and bring My webMethods Server to its latest fix. Run the 12.1 Pre-Upgrade Analyzer for the Integration Server part, and test My webMethods pages, task applications and LDAP login separately, since the analyzer does not cover them.", zh: "把这次升级当成平台迁移来规划，而不只是产品升级：Java 从 11 到 17 再到 21；Jakarta EE 10 下自定义 Java 或 CAF 代码要从 javax 改成 jakarta。迁移前先找出用了自定义日期格式或外部事件规则的规则，转换旧的 webMethods 子流程，换掉 Broker，并把 My webMethods Server 打到最新补丁。Integration Server 部分用 12.1 Pre-Upgrade Analyzer 扫描；My webMethods 页面、任务应用和 LDAP 登录要单独测试，因为扫描工具不覆盖它们。" },
      sources: [71,72,73,74,6,75,76,77,78]
    },
    {
      id: "fixes", reviewed: "2026-11-29", official: true, title: { en: "Keeping 12.1 patched: Update Manager, fix images and security bulletins", zh: "让 12.1 保持最新补丁：Update Manager、补丁镜像和安全公告" },
      summary: { en: "For 12.1, fixes come through IBM webMethods Update Manager. IBM's own pages recommend testing fixes first and installing production from a fix image, so every server gets exactly the fixes you tested.", zh: "12.1 的补丁通过 IBM webMethods Update Manager 安装。IBM 自己的页面建议先测试补丁，再用补丁镜像安装生产环境，这样每台服务器拿到的正是你测试过的那些补丁。" },
      facts: [
        { id: "fixes.01", en: "IBM webMethods Update Manager 12.0 is the standalone tool that manages fixes and support patches for release 12.1. You install it on the same machine as the products it updates, and it manages installations of release 10.5 or higher.", zh: "IBM webMethods Update Manager 12.0 是管理 12.1 补丁和支持补丁的独立工具。它要装在被更新产品所在的同一台机器上，可以管理 10.5 及以上版本的安装。", sources: [142,143,144,145,146,147,148,149,150,151,152], reviewed: "2026-11-29" },
        { id: "fixes.02", en: "In online mode Update Manager connects to Passport Advantage Online, so it needs an internet connection (direct or through a proxy) and valid credentials. IBM's download page says to enter your IBMid email address as the user name and your entitlement key as the password; the key is created in the IBM Dashboard under Container Software & Entitlement Keys.", zh: "在线模式下，Update Manager 连接 Passport Advantage Online，所以需要能上网（直连或通过代理）和有效的凭据。IBM 的下载页面写明：用户名填你的 IBMid 邮箱，密码填授权密钥；密钥在 IBM Dashboard 的 Container Software & Entitlement Keys 里创建。", sources: [142,143,144,145,146,147,148,149,150,151,152], reviewed: "2026-11-29" },
        { id: "fixes.03", en: "The same IBM page says the Installer and Update Manager can be downloaded from IBM Fix Central, and that your network team must allow sdc.webmethods.io and cdn.sdc.webmethods.io.", zh: "同一个 IBM 页面说，安装程序和 Update Manager 可以从 IBM Fix Central 下载，并且你们的网络团队要放行 sdc.webmethods.io 和 cdn.sdc.webmethods.io。", sources: [142,143,144,145,146,147,148,149,150,151,152], reviewed: "2026-11-29" },
        { id: "fixes.04", en: "Passport Advantage Online offers only the latest version of each fix, while an image keeps exactly the versions you downloaded into it. IBM recommends images for consistency across installations over time; the machine that installs from an image needs free disk space of at least twice the image size.", zh: "Passport Advantage Online 只提供每个补丁的最新版本，而镜像会原样保留你下载进去的版本。IBM 建议用镜像，让各套安装长期保持一致；从镜像安装的机器，空闲磁盘至少要有镜像大小的两倍。", sources: [142,143,144,145,146,147,148,149,150,151,152], reviewed: "2026-11-29" },
        { id: "fixes.05", en: "For a machine with no internet access, Update Manager can write an inventory of its products and installed fixes; you copy the inventory to a connected machine and build an image with the fixes you want.", zh: "不能上网的机器，可以让 Update Manager 生成一份清单，列出它的产品和已装补丁；把清单拷到能上网的机器上，再做出包含所需补丁的镜像。", sources: [142,143,144,145,146,147,148,149,150,151,152], reviewed: "2026-11-29" },
        { id: "fixes.06", en: "IBM recommends verifying fixes in a development or test environment before production, and creating the fix image from that verified environment to install into production.", zh: "IBM 建议先在开发或测试环境验证补丁，再推到生产；并且从验证过的环境做补丁镜像，用它安装生产环境。", sources: [142,143,144,145,146,147,148,149,150,151,152], reviewed: "2026-11-29" },
        { id: "fixes.07", en: "Update Manager installs the selected fixes and any fixes they depend on. If a product must be shut down for a fix, Update Manager asks for the product's connection details to shut it down.", zh: "Update Manager 会安装选中的补丁，以及它们依赖的其他补丁。如果某个产品打补丁前必须停机，Update Manager 会要产品的连接信息，替你把它停掉。", sources: [142,143,144,145,146,147,148,149,150,151,152], reviewed: "2026-11-29" },
        { id: "fixes.08", en: "Every installed fix creates a backup that lets you uninstall it and return to the previous fix version. If you delete the backup of the latest version, you can no longer uninstall the latest fix.", zh: "每装一个补丁都会生成一份备份，可以用它卸载这个补丁、回到上一个补丁版本。如果删掉了最新版本的备份，就再也卸载不了最新的补丁。", sources: [142,143,144,145,146,147,148,149,150,151,152], reviewed: "2026-11-29" },
        { id: "fixes.09", en: "After a product version reaches its end of maintenance date, you see the latest fixes only if you have extended maintenance. You cannot install fixes into an existing installation that has both IBM webMethods and Software AG products.", zh: "产品版本过了维护截止日期之后，只有买了延长维护才能看到最新的补丁。已经同时装有 IBM webMethods 和 Software AG 产品的安装，不能再往里装补丁。", sources: [142,143,144,145,146,147,148,149,150,151,152], reviewed: "2026-11-29" },
        { id: "fixes.10", en: "IBM publishes security bulletins as IBM Support pages, and the fixes they name are installed with Update Manager. A bulletin's Affected Products and Versions are intended to be only supported versions that have not passed their end-of-support or warranty date.", zh: "IBM 把安全公告发在 IBM Support 页面上，公告里提到的补丁用 Update Manager 安装。公告里的「受影响的产品和版本」只打算列出仍受支持、没有过支持期或保修期的版本。", sources: [142,143,144,145,146,147,148,149,150,151,152], reviewed: "2026-11-29" },
      ],
      practice: { en: "Patch in one direction: test, then promote. Install fixes in development or test, check each fix readme, build a fix image from that tested installation and install production from the image. Keep the latest fix backups so you can roll back, and check IBM's security bulletins on a schedule. Plan for 31 Oct 2027: after a release leaves support, its bulletins are not meant to list it, and the latest fixes need extended maintenance.", zh: "补丁只朝一个方向走：先测试，再推广。先在开发或测试环境装补丁，读每个补丁的 readme，从这套测试过的安装做补丁镜像，再用镜像装生产。保留最新的补丁备份以便回退，并定期查看 IBM 的安全公告。为 2027 年 10 月 31 日做好准备：版本过了支持期以后，安全公告不打算再列出它，最新补丁也要靠延长维护。" },
      sources: [142,143,144,145,146,147,148,149,150,151,152]
    },
    {
      id: "security", reviewed: "2026-11-29", official: true, title: { en: "Users, roles and sign-on for BPM", zh: "BPM 的用户、角色和登录" },
      summary: { en: "People reach BPM through My webMethods Server: its directories decide who they are, roles group them, privileges decide what they may see and change, and Integration Server ACLs guard the services underneath.", zh: "人通过 My webMethods Server 进入 BPM：它的目录决定你是谁，角色把人归组，权限决定能看什么、能改什么，底下的服务则由 Integration Server 的 ACL 把守。" },
      facts: [
        { id: "security.01", en: "My webMethods Server keeps users, groups and roles from its system directory service in its own database; IBM says to use it for a moderate number of users and groups. It can also connect to external LDAP, ADSI or ADAM directories, or to a database used as a directory once that database is connected as an external data source.", zh: "My webMethods Server 把系统目录服务里的用户、组和角色存在自己的数据库里；IBM 说它适合用户和组数量不多的情况。它也能连接外部的 LDAP、ADSI 或 ADAM 目录；把数据库接成外部数据源之后，还能把数据库当目录用。", sources: [154,155,156,157,158,159,160,161,162,163,33,164,165,166,167,168,169], reviewed: "2026-11-29" },
        { id: "security.02", en: "As installed, the cluster user account is WEBM_CLUSTERUSER with the password manage. Do not delete it; change its password on one node of the cluster and restart all nodes for the change to take effect.", zh: "安装后，集群用户账户是 WEBM_CLUSTERUSER，口令是 manage。不要删除它；在集群的一个节点上改口令，然后重启所有节点才会生效。", sources: [154,155,156,157,158,159,160,161,162,163,33,164,165,166,167,168,169], reviewed: "2026-11-29" },
        { id: "security.03", en: "Role membership can be static, like a group, or dynamic. The My webMethods Users role holds the My webMethods Server Administrator by default; you add every other user to it.", zh: "角色成员可以是静态的，像组一样逐个指定；也可以是动态的。My webMethods Users 角色默认只包含 My webMethods Server 管理员，其他用户都要你自己加进去。", sources: [154,155,156,157,158,159,160,161,162,163,33,164,165,166,167,168,169], reviewed: "2026-11-29" },
        { id: "security.04", en: "Single sign-on uses SAML, and a user must be known on both the source server and the target. With a third-party identity provider, My webMethods Server is the SAML consumer and the identity provider is the SAML authority. Kerberos is also supported; if Kerberos sign-on fails, it falls back to the forms login page.", zh: "单点登录基于 SAML，用户必须在来源服务器和目标两边都存在。使用第三方身份提供方时，My webMethods Server 是 SAML 使用方，身份提供方是 SAML 授权方。也支持 Kerberos；Kerberos 登录失败时，会退回到表单登录页。", sources: [154,155,156,157,158,159,160,161,162,163,33,164,165,166,167,168,169], reviewed: "2026-11-29" },
        { id: "security.05", en: "My webMethods Server can require two-factor authentication with a time-based one-time password (TOTP). Password complexity policies work only for the system directory, not for external directory services.", zh: "My webMethods Server 可以要求用基于时间的一次性口令（TOTP）做双因素认证。口令复杂度策略只对系统目录有效，对外部目录服务无效。", sources: [154,155,156,157,158,159,160,161,162,163,33,164,165,166,167,168,169], reviewed: "2026-11-29" },
        { id: "security.06", en: "Access privileges decide what a user can see; functional privileges decide what they can change, and granting functional privileges requires granting access privileges. Only members of the My webMethods Server Administrator role can grant Monitor actions such as resubmit.", zh: "访问权限决定用户能看到什么；功能权限决定能改什么，而授予功能权限的前提是先授予访问权限。只有 My webMethods Server 管理员角色的成员，才能授予重新提交这类 Monitor 操作。", sources: [154,155,156,157,158,159,160,161,162,163,33,164,165,166,167,168,169], reviewed: "2026-11-29" },
        { id: "security.07", en: "Monitor can also limit which business processes, services or documents a user may act on. IBM calls this content-based access or data-level security, and you assign it to a role.", zh: "Monitor 还能限制用户可以操作哪些业务流程、服务或文档。IBM 把这叫作基于内容的访问，或数据级安全，要分配给角色。", sources: [154,155,156,157,158,159,160,161,162,163,33,164,165,166,167,168,169], reviewed: "2026-11-29" },
        { id: "security.08", en: "With central user management, you add the My webMethods Users role to the MonitorAdministrators and MonitorUsers ACLs on the Integration Server that hosts Monitor. Task Engine permissions cover three aspects of task interaction, and the services in the WmTaskClient package are guarded by an Integration Server ACL that is Internal by default.", zh: "使用集中用户管理时，要在托管 Monitor 的 Integration Server 上，把 My webMethods Users 角色加进 MonitorAdministrators 和 MonitorUsers 两个 ACL。Task Engine 的权限涵盖任务交互的三个方面；WmTaskClient 包里的服务由一个 Integration Server ACL 把守，默认是 Internal。", sources: [154,155,156,157,158,159,160,161,162,163,33,164,165,166,167,168,169], reviewed: "2026-11-29" },
        { id: "security.09", en: "In 12.1 you turn on FIPS 140-3 mode for Integration Server by setting the WM_ENABLE_FIPS environment variable to true and restarting. The minimum password length is then 10 characters, and IBM notes that Integration Server itself is not considered FIPS 140 certified.", zh: "在 12.1 里，给 Integration Server 打开 FIPS 140-3 模式的方法是把环境变量 WM_ENABLE_FIPS 设成 true 并重启。之后口令最少 10 个字符；IBM 也写明 Integration Server 本身不算通过 FIPS 140 认证。", sources: [154,155,156,157,158,159,160,161,162,163,33,164,165,166,167,168,169], reviewed: "2026-11-29" },
      ],
      practice: { en: "Connect My webMethods Server to your corporate directory and use SAML single sign-on so people use their normal login. Change the WEBM_CLUSTERUSER password on day one. Give Monitor actions such as Resubmit and Modify and Resubmit through roles, not to named people, and narrow them with data-level security. If you need FIPS 140-3, plan it per product: IBM documents it for Integration Server and Universal Messaging, and the pages reviewed here describe none for My webMethods Server, Process Engine, Task Engine or Monitor (checked 29 Nov 2026).", zh: "把 My webMethods Server 接到公司目录，用 SAML 单点登录，让大家用平常的账号登录。第一天就改掉 WEBM_CLUSTERUSER 的口令。Resubmit、Modify and Resubmit 这类 Monitor 操作通过角色授予，不要直接给某个人，再用数据级安全收窄范围。如果需要 FIPS 140-3，要按产品逐个规划：IBM 为 Integration Server 和 Universal Messaging 写了文档，这里查过的页面没有写 My webMethods Server、Process Engine、Task Engine 或 Monitor 的（2026 年 11 月 29 日核对）。" },
      sources: [154,155,156,157,158,159,160,161,162,163,33,164,165,166,167,168,169]
    },
    {
      id: "containers", reviewed: "2026-11-29", official: true, title: { en: "Containers: what IBM documents for BPM 12.1", zh: "容器：IBM 为 BPM 12.1 写了什么" },
      summary: { en: "IBM publishes certified Integration Server, Microservices Runtime and Universal Messaging images. My webMethods Server, and the Task Engine on it, you build into an image yourself from a configured installation.", zh: "IBM 发布了经过认证的 Integration Server、Microservices Runtime 和 Universal Messaging 镜像。My webMethods Server 以及装在它上面的 Task Engine，要你自己从配置好的安装做成镜像。" },
      facts: [
        { id: "containers.01", en: "Certified Integration Server images (for example ibm-webmethods-integration-integrationserver:12.1) use Red Hat Universal Base Image 9 Minimal; Microservices Runtime images come with ubi9-minimal or Alpine with a musl JDK. IBM's 12.1 page says license keys do not apply to webMethods 12.1 products and may be introduced in a later fix or release.", zh: "认证的 Integration Server 镜像（比如 ibm-webmethods-integration-integrationserver:12.1）基于 Red Hat Universal Base Image 9 Minimal；Microservices Runtime 镜像有 ubi9-minimal 和带 musl JDK 的 Alpine 两种。IBM 的 12.1 页面写明，许可证密钥不适用于 webMethods 12.1 产品，以后的补丁或版本可能重新引入。", sources: [182,183,170,171,172,173,174,175,176,177,178,179,180,181], reviewed: "2026-11-29" },
        { id: "containers.02", en: "There is no pulled My webMethods Server image in these pages: the mws-docker.sh script in MWS/tools/docker/bin creates Dockerfiles and images from your own installation. Only single-instance installations can be containerized, and IBM recommends building from a fully configured installation with every application and layered product already installed.", zh: "这些页面里没有可以直接拉取的 My webMethods Server 镜像：MWS/tools/docker/bin 里的 mws-docker.sh 脚本会从你自己的安装生成 Dockerfile 和镜像。只有单实例安装可以容器化；IBM 建议用完全配置好、所有应用和附加产品都已装好的安装来构建。", sources: [182,183,170,171,172,173,174,175,176,177,178,179,180,181], reviewed: "2026-11-29" },
        { id: "containers.03", en: "By default the image includes Database Component Configurator, so My webMethods Server containers run database scripts and attempt to migrate the database at start-up; the SKIP_DCC variable skips that step. Each container also checks database connectivity, database integrity and volume consistency at start-up, and exits if a check fails.", zh: "镜像默认带 Database Component Configurator，所以 My webMethods Server 容器启动时会执行数据库脚本，并尝试迁移数据库；设置 SKIP_DCC 变量可以跳过这一步。每个容器启动时还会检查数据库连通性、数据库完整性和卷的一致性，任何一项失败，容器就退出。", sources: [182,183,170,171,172,173,174,175,176,177,178,179,180,181], reviewed: "2026-11-29" },
        { id: "containers.04", en: "The data volume holds the search index and events from the Task Engine lightweight event queue, and cannot be reused between containers. Containers expose a /health endpoint, and those with Task Engine check by default that they can reach the Integration Server that hosts the Process Engine.", zh: "数据卷存放搜索索引和 Task Engine 轻量事件队列里的事件，不能在不同容器之间复用。容器提供 /health 端点；带 Task Engine 的容器默认会检查能否连到托管 Process Engine 的 Integration Server。", sources: [182,183,170,171,172,173,174,175,176,177,178,179,180,181], reviewed: "2026-11-29" },
        { id: "containers.05", en: "Task Engine instances installed on My webMethods Server are containerized with it. In Integration Server or Microservices Runtime containers, the WmTaskClient package is configured at start-up through the application.properties file.", zh: "装在 My webMethods Server 上的 Task Engine 实例随它一起容器化。在 Integration Server 或 Microservices Runtime 容器里，WmTaskClient 包在启动时通过 application.properties 文件配置。", sources: [182,183,170,171,172,173,174,175,176,177,178,179,180,181], reviewed: "2026-11-29" },
        { id: "containers.06", en: "Copying BPM packages into an image does not put the process metadata into that environment's Process Audit schema. The Process Engine can deploy it when Upload Model is enabled on the WmPRT home page (Advanced > Upload Model).", zh: "把 BPM 包复制进镜像，并不会把流程元数据写进那个环境的 Process Audit 库。在 WmPRT 主页上打开 Upload Model（Advanced > Upload Model）后，Process Engine 可以自己部署这些元数据。", sources: [182,183,170,171,172,173,174,175,176,177,178,179,180,181], reviewed: "2026-11-29" },
        { id: "containers.07", en: "Container clusters of My webMethods Server cannot be hybrid (containers plus servers or VMs). Clustering is left to Docker-native approaches and orchestrators such as Kubernetes; on Kubernetes, IBM says to define My webMethods Server with StatefulSet and Ingress objects.", zh: "My webMethods Server 的容器集群不能混搭（容器加物理机或虚拟机）。集群交给 Docker 原生方式和 Kubernetes 这类编排工具；在 Kubernetes 上，IBM 说要用 StatefulSet 和 Ingress 对象来定义 My webMethods Server。", sources: [182,183,170,171,172,173,174,175,176,177,178,179,180,181], reviewed: "2026-11-29" },
      ],
      practice: { en: "Treat containers as a build pipeline, not a download. Use IBM's certified images for Integration Server, Microservices Runtime and Universal Messaging, build your own My webMethods Server image from a fully configured installation, and switch on Upload Model so process metadata reaches the audit database. Give each My webMethods Server container its own data and logs volumes and watch /health. The pages reviewed here have no Helm chart or support statement for BPM components on Kubernetes beyond the StatefulSet and Ingress line (checked 29 Nov 2026); ask IBM before you commit to a design.", zh: "把容器当成一条构建流水线，而不是下载。Integration Server、Microservices Runtime 和 Universal Messaging 用 IBM 的认证镜像；My webMethods Server 从完全配置好的安装自己构建镜像，并打开 Upload Model，让流程元数据进到审计库。每个 My webMethods Server 容器给独立的数据卷和日志卷，并盯住 /health。这里查过的页面，除了 StatefulSet 和 Ingress 那一句，没有 BPM 组件在 Kubernetes 上的 Helm chart 或支持声明（2026 年 11 月 29 日核对）；定方案之前请先问 IBM。" },
      sources: [182,183,170,171,172,173,174,175,176,177,178,179,180,181]
    },
    {
      id: "ha-backup", reviewed: "2026-11-29", official: true, title: { en: "High availability and backup", zh: "高可用和备份" },
      summary: { en: "A cluster spreads the work; it does not by itself survive the loss of its database. IBM's pages put the database, Universal Messaging and consistent backups at the centre of availability.", zh: "集群能分摊工作，但它本身扛不住数据库的故障。IBM 的页面把数据库、Universal Messaging 和一致的备份放在可用性的中心。" },
      facts: [
        { id: "ha-backup.01", en: "A My webMethods Server cluster is active/active: all nodes run at once and share one database, and they exchange JMS events through Universal Messaging to keep their caches in sync. Nodes go into maintenance mode if no Universal Messaging URL is set or the server is unavailable.", zh: "My webMethods Server 集群是双活（active/active）的：所有节点同时运行、共用一个数据库，并通过 Universal Messaging 交换 JMS 事件来同步缓存。没有设置 Universal Messaging URL，或者它不可用时，节点会进入维护模式。", sources: [184,185,186,187,188,189,190,191,192,193,197,194,86,195,198], reviewed: "2026-11-29" },
        { id: "ha-backup.02", en: "A cluster has one Front End URL, behind a load balancer that must use sticky sessions. By itself the cluster does not provide high availability: the database server must have a failover capability.", zh: "一个集群只有一个前端 URL（Front End URL），放在负载均衡后面，负载均衡必须使用粘性会话。集群本身不提供高可用：数据库服务器必须具备故障切换能力。", sources: [184,185,186,187,188,189,190,191,192,193,197,194,86,195,198], reviewed: "2026-11-29" },
        { id: "ha-backup.03", en: "If all Notification nodes go down, notification requests keep accumulating in the queue. A component deployed to one node is not deployed automatically to the other nodes.", zh: "如果所有 Notification 节点都宕了，通知请求会在队列里不断堆积。部署到一个节点的组件，不会自动部署到其他节点。", sources: [184,185,186,187,188,189,190,191,192,193,197,194,86,195,198], reviewed: "2026-11-29" },
        { id: "ha-backup.04", en: "Process Engine configuration settings are not propagated across a cluster: you apply them on each node. In a clustered or distributed Integration Server environment, the JMS Connection Client ID must be identical on all nodes.", zh: "Process Engine 的配置不会在集群里自动同步：要在每个节点上分别设置。在集群或分布式的 Integration Server 环境里，JMS 的 Connection Client ID 必须在所有节点上一致。", sources: [184,185,186,187,188,189,190,191,192,193,197,194,86,195,198], reviewed: "2026-11-29" },
        { id: "ha-backup.05", en: "Storage Cleaner must be enabled on at least one Process Engine node in the cluster, preferably several; if none has been running, a node that rejoins may transfer so much data that out-of-memory errors result.", zh: "集群里至少要有一个 Process Engine 节点打开 Storage Cleaner，最好是好几个；如果一直没有节点在跑它，重新加入的节点可能要传输大量数据，导致内存不足。", sources: [184,185,186,187,188,189,190,191,192,193,197,194,86,195,198], reviewed: "2026-11-29" },
        { id: "ha-backup.06", en: "A Universal Messaging active/active cluster needs 51% of its realms to form a functioning cluster. Back up all nodes in the same time frame, and shut a realm down before copying its data directory, because a backup taken while it runs could be inconsistent or corrupt.", zh: "Universal Messaging 的双活集群需要 51% 的 realm 才能正常组成集群。所有节点要在同一时间段内备份；复制 realm 的数据目录之前要先停掉它，因为在运行中备份可能得到不一致或损坏的数据。", sources: [184,185,186,187,188,189,190,191,192,193,197,194,86,195,198], reviewed: "2026-11-29" },
        { id: "ha-backup.07", en: "The My webMethods Server database also holds Task Engine task status, distribution and business data. IBM recommends removing audit data from the IS Core Audit Log and Process Audit Log databases regularly; archived data can still be queried in the Archive database with SQL.", zh: "My webMethods Server 数据库里还存着 Task Engine 的任务状态、分配和业务数据。IBM 建议定期清理 IS Core Audit Log 和 Process Audit Log 两个库里的审计数据；归档后的数据仍然可以在 Archive 库里用 SQL 查询。", sources: [184,185,186,187,188,189,190,191,192,193,197,194,86,195,198], reviewed: "2026-11-29" },
        { id: "ha-backup.08", en: "For upgrades, IBM says to shut down every product that connects to the database components before the backup, to back up the My webMethods Server installation directory together with its database, and calls an in-place upgrade on a live database risky, with complicated rollback.", zh: "关于升级，IBM 写明：备份之前要停掉所有连着数据库组件的产品；My webMethods Server 的安装目录要和它的数据库一起备份；在线上数据库上原地升级有风险，回退也复杂。", sources: [184,185,186,187,188,189,190,191,192,193,197,194,86,195,198], reviewed: "2026-11-29" },
      ],
      practice: { en: "Design availability from the bottom up: a database with failover, a Universal Messaging cluster of at least three realms, then the Integration Server and My webMethods Server clusters on top. Keep a node checklist so every Process Engine has the same settings and Client ID, enable Storage Cleaner on more than one node, and deploy components to each My webMethods Server node. Back up databases, installation directories and Universal Messaging data together, and rehearse a restore before you need one.", zh: "从下往上设计可用性：先是能故障切换的数据库，再是至少三个 realm 的 Universal Messaging 集群，然后才是上面的 Integration Server 和 My webMethods Server 集群。准备一份节点清单，让每个 Process Engine 的设置和 Client ID 都一致；在不止一个节点上打开 Storage Cleaner；组件要部署到每个 My webMethods Server 节点。数据库、安装目录和 Universal Messaging 的数据要一起备份，并在真正需要之前演练一次恢复。" },
      sources: [184,185,186,187,188,189,190,191,192,193,197,194,86,195,198]
    },
    {
      id: "iwhi", reviewed: "2026-11-17", title: { en: "IBM Integration (formerly webMethods Hybrid Integration, IWHI)", zh: "IBM Integration（原 webMethods Hybrid Integration，IWHI）" },
      summary: { en: "IWHI, now sold as IBM Integration, is IBM's integration offering with one hybrid control plane. It brings runtimes together under central management; BPMS keeps running in the webMethods estate it manages.", zh: "IWHI 现在以 IBM Integration 的名字销售，是 IBM 的集成产品，有一个统一的混合控制平面。它把各种运行时放在一起集中管理；BPMS 继续在它所管理的 webMethods 环境里运行。" },
      facts: [
        { id: "iwhi.01", en: "IBM announced webMethods Hybrid Integration at IBM Think on 6 May 2025, with general availability in June 2025.", zh: "IBM 在 2025 年 5 月 6 日的 IBM Think 大会上发布 webMethods Hybrid Integration，2025 年 6 月正式上市。", sources: [19,41,42,43,44,45], reviewed: "2026-11-17" },
        { id: "iwhi.02", en: "IBM positions it as one integration offering across on-premises and multicloud landscapes, with a hybrid control plane for centralized management, troubleshooting, governance and authentication.", zh: "IBM 把它定位为一个覆盖本地和多云环境的集成产品，用一个混合控制平面做集中管理、排障、治理和身份认证。", sources: [19,41,42,43,44,45], reviewed: "2026-11-17" },
        { id: "iwhi.03", en: "The hybrid control plane covers IBM, third-party and hybrid runtimes, naming App Connect, API Connect, webMethods and IBM MQ, on premises, multicloud or at the edge, SaaS or self-managed.", zh: "混合控制平面覆盖 IBM、第三方和混合环境的运行时，点名了 App Connect、API Connect、webMethods 和 IBM MQ；可以在本地、多云或边缘，SaaS 或自管。", sources: [19,41,42,43,44,45], reviewed: "2026-11-17" },
        { id: "iwhi.04", en: "It monitors APIs, events, messaging and integrations end to end; MQ transactions can be traced on the control plane.", zh: "它端到端监控 API、事件、消息和集成；MQ 交易可以在控制平面上追踪。", sources: [19,41,42,43,44,45], reviewed: "2026-11-17" },
        { id: "iwhi.05", en: "Self-managed webMethods Integration Server runtimes can be registered with the hybrid control plane and managed remotely from it.", zh: "自管的 webMethods Integration Server 运行时可以登记到混合控制平面，并从那里远程管理。", sources: [19,41,42,43,44,45], reviewed: "2026-11-17" },
        { id: "iwhi.06", en: "IBM now sells it as IBM Integration, described as formerly IBM webMethods Hybrid Integration and IBM Cloud Pak for Integration: IBM Integration SaaS with usage-based credits, or IBM Integration Software, self-managed, with entitlement-based licensing (a capacity offering, 16.2.1 since August 2026, and a consumption offering).", zh: "IBM 现在把它叫作 IBM Integration，注明前身是 IBM webMethods Hybrid Integration 和 IBM Cloud Pak for Integration：IBM Integration SaaS 用按用量计费的点数；IBM Integration Software 由客户自管，按授权计费（有按容量的版本，2026 年 8 月起为 16.2.1，也有按用量的版本）。", sources: [19,41,42,43,44,45], reviewed: "2026-11-17" },
        { id: "iwhi.07", en: "The IBM Integration product page groups its capabilities in six areas: AI gateway, application integration, B2B integration, events and messaging, file and data transfer, and API management. BPM is not one of them; webMethods BPM 12.1 remains a separate product.", zh: "IBM Integration 的产品页把能力分成六组：AI 网关、应用集成、B2B 集成、事件与消息、文件与数据传输、API 管理。其中没有 BPM；webMethods BPM 12.1 仍是单独的产品。", sources: [19,41,42,43,44,45], reviewed: "2026-11-17" },
        { id: "iwhi.08", en: "IBM's July 2026 announcement adds that existing REST APIs can be exposed as Model Context Protocol (MCP) tools without rewriting business logic, with IBM DataPower Interact Gateway as a control point between agents, models and tools.", zh: "IBM 2026 年 7 月的公告还说，现有的 REST API 不用改业务逻辑就能变成模型上下文协议（MCP）工具，并由 IBM DataPower Interact Gateway 作为 agent、模型和工具之间的控制点。", sources: [19,41,42,43,44,45], reviewed: "2026-11-17" },
        { id: "iwhi.09", en: "The announcement also adds an AI Gateway and lays foundations for the Model Context Protocol (MCP); neither the announcement nor the control-plane page mentions BPM, process instances or human tasks.", zh: "发布公告还加入了 AI Gateway，并为模型上下文协议（MCP）打下基础；公告和控制平面页面都没有提到 BPM、流程实例或人工任务。", sources: [19,41,42,43,44,45], reviewed: "2026-11-17" },
      ],
      practice: { en: "Use the new name, IBM Integration, with IBM teams. Treat it as a layer around the existing webMethods estate, not a replacement for BPMS: the Process Engine still runs inside Integration Server and human tasks on My webMethods Server. Keep long-running, human-centric processes in BPMS, send integration-centric work to IWHI, and never present IWHI as a forced migration. Before promising one view of everything, ask IBM whether BPMS process and task status shows in the control plane.", zh: "和 IBM 团队沟通时用新名字 IBM Integration。把它看成套在现有 webMethods 环境外面的一层，而不是 BPMS 的替代品：Process Engine 仍然在 Integration Server 里运行，人工任务仍然在 My webMethods Server 上。长时间、以人为中心的流程留在 BPMS，以集成为主的工作交给 IWHI，绝不把 IWHI 说成必须迁移的去处。承诺「一个界面看全部」之前，先问 IBM：BPMS 的流程和任务状态能不能在控制平面里看到。" },
      sources: [19,41,42,43,44,45]
    },
    {
      id: "agents", reviewed: "2026-11-17", title: { en: "Agents and human tasks across IBM's process products", zh: "IBM 各流程产品里的 agent 与人工任务" },
      summary: { en: "Several IBM products now let AI agents start work and keep a person in the loop. webMethods BPM offers a task API today but no announced MCP interface.", zh: "IBM 好几个产品已经能让 AI agent 发起工作，同时让人留在环节里。webMethods BPM 目前有任务 API，但没有公布 MCP 接口。" },
      facts: [
        { id: "agents.01", en: "watsonx Orchestrate's March 2026 release added user pickers to forms in flows, so a task can be assigned to named colleagues, plus date fields and validation rules; IBM names document review and cross-functional approvals as uses.", zh: "watsonx Orchestrate 2026 年 3 月的版本给流程里的表单加了人员选择器，可以把任务指派给具体同事，还加了日期字段和校验规则；IBM 举的用途包括文件审阅和跨部门审批。", sources: [49,50,51,52,53], reviewed: "2026-11-17" },
        { id: "agents.02", en: "IBM Business Automation Workflow 26.0.0.0 (July 2026) lets AI agents discover, start and manage workflows, cases and tasks through standardized MCP interfaces.", zh: "IBM Business Automation Workflow 26.0.0.0（2026 年 7 月）让 AI agent 通过标准的 MCP 接口发现、发起和管理流程、案例和任务。", sources: [49,50,51,52,53], reviewed: "2026-11-17" },
        { id: "agents.03", en: "Cloud Pak for Business Automation 25.0.1 (December 2025) runs MCP-compliant local servers for its capabilities, including workflow, content and decisions, and lets workflows invoke watsonx Orchestrate agents natively.", zh: "Cloud Pak for Business Automation 25.0.1（2025 年 12 月）为各项能力（包括流程、内容和决策）运行符合 MCP 的本地服务器，并让流程能直接调用 watsonx Orchestrate 的 agent。", sources: [49,50,51,52,53], reviewed: "2026-11-17" },
        { id: "agents.04", en: "webMethods Integration (SaaS, June 2026) exposes workflows and flow services as MCP tools over Streamable HTTP; a service exposed as a tool can be disabled and re-enabled.", zh: "webMethods Integration（SaaS，2026 年 6 月）把工作流和 flow 服务通过 Streamable HTTP 开放成 MCP 工具；开放成工具的服务可以停用、再启用。", sources: [49,50,51,52,53], reviewed: "2026-11-17" },
        { id: "agents.05", en: "In webMethods BPM 12.1, the Task Engine web-service API lets a client program add, delete, locate and update tasks. The IBM 12.1 documentation and announcements reviewed for this site describe no MCP interface for BPM processes or tasks (checked 17 Nov 2026).", zh: "在 webMethods BPM 12.1 里，Task Engine 的 Web 服务 API 让客户端程序新增、删除、查找和更新任务。本站核对过的 IBM 12.1 文档和公告里，没有面向 BPM 流程或任务的 MCP 接口（2026 年 11 月 17 日核对）。", sources: [49,50,51,52,53], reviewed: "2026-11-17" },
      ],
      practice: { en: "To let an agent work with an existing BPMS process today, expose process start and the Task Engine operations as services, publish them as tools through the integration layer, and keep the person in the existing inbox. Let rules decide, route referrals to a person, and log the rule version, as in the checklist below.", zh: "想让 agent 今天就能用现有的 BPMS 流程：把发起流程和 Task Engine 的操作做成服务，通过集成层发布成工具，人仍然在原来的收件箱里处理。让规则做决定，转人工的交给人，并记下规则版本，做法同下面的设计清单。" },
      sources: [49,50,51,52,53]
    },
    {
      id: "java-services", reviewed: "2026-12-26", title: { en: "Java services for BPM steps", zh: "面向 BPM 步骤的 Java 服务" },
      summary: { en: "A process service step runs an Integration Server service. When that service is Java, it reads and writes one IData pipeline, and the Process Engine decides what a thrown exception means for the step.", zh: "流程的服务步骤运行的是 Integration Server 服务。如果这个服务是 Java，它读写同一个 IData pipeline；步骤抛出异常后意味着什么，由 Process Engine 决定。" },
      facts: [
        { id: "java-services.01", en: "A Java service is a public static method that takes exactly one IData object. Integration Server passes the pipeline in, and the same IData object carries the outputs back.", zh: "Java 服务是一个 public static 方法，只接收一个 IData 对象。Integration Server 把 pipeline 传进来，输出也写回同一个 IData 对象。", sources: [228, 229], reviewed: "2026-12-26" },
        { id: "java-services.02", en: "An IData object is an ordered collection of key/value pairs. Each key is a String; each value can be any Java object, including another IData object.", zh: "IData 对象是一组有序的键值对。键必须是 String；值可以是任何 Java 对象，包括另一个 IData 对象。", sources: [228, 231], reviewed: "2026-12-26" },
        { id: "java-services.03", en: "Use IDataCursor to move to a key and read or write it. IDataUtil.getString, getIData and put are convenience methods on that cursor. Destroy the cursor when the service is finished with it.", zh: "用 IDataCursor 移到某个键并读写它。IDataUtil.getString、getIData 和 put 是这个 cursor 上的简便方法。服务用完 cursor 后要 destroy。", sources: [228, 230], reviewed: "2026-12-26" },
        { id: "java-services.04", en: "Declaring a service's input and output parameters does not filter the pipeline at run time. Integration Server still passes every key the Java service writes.", zh: "声明服务的输入和输出参数，并不会在运行时过滤 pipeline。Java 服务写进去的每一个键，Integration Server 仍会传出去。", sources: [228], reviewed: "2026-12-26" },
        { id: "java-services.05", en: "From a Java service, call another service with Service.doInvoke, passing the folder name, the service name and an IData input. Designer can generate that invoke code from the target service's signature.", zh: "在 Java 服务里调用另一个服务，用 Service.doInvoke，传入文件夹名、服务名和 IData 输入。Designer 可以根据目标服务的签名生成这段调用代码。", sources: [228, 230], reviewed: "2026-12-26" },
        { id: "java-services.06", en: "A Java service reports failure by throwing ServiceException. IBM's own-IDE guidance says services can throw ServiceException and must not call Service.throwError.", zh: "Java 服务用抛出 ServiceException 来报告失败。IBM 关于在自己的 IDE 里编写服务的说明写明：服务可以抛出 ServiceException，不要调用 Service.throwError。", sources: [229], reviewed: "2026-12-26" },
        { id: "java-services.07", en: "When you edit data mapping for a service step, Designer creates a generated mapping service. That generated service uses the step inputs and outputs, invokes the service named on the step, and maps between the two signatures.", zh: "编辑服务步骤的数据映射时，Designer 会生成一个映射服务。这个生成的服务使用步骤的输入和输出，调用步骤上指定的服务，并在两套签名之间做映射。", sources: [233], reviewed: "2026-12-26" },
        { id: "java-services.08", en: "On a service task, Retry Count is the number of times the Process Engine retries the service after an Integration Server run-time exception. The default is 0. Retry Interval defaults to 60000 milliseconds. Any other exception, such as an EXIT with FAILURE, fails the step and is not retried.", zh: "服务任务上的 Retry Count，是 Integration Server 运行时异常之后 Process Engine 重试该服务的次数，默认 0。Retry Interval 默认 60000 毫秒。其他异常，例如带 FAILURE 的 EXIT，会让步骤失败，并且不会重试。", sources: [232], reviewed: "2026-12-26" },
        { id: "java-services.09", en: "Service audit logging records when flow and Java services start, their status and their duration. If you store the input pipeline, you can resubmit the service later. Error logging still writes a stack trace when a service error occurs.", zh: "服务审计日志记录 flow 服务和 Java 服务何时开始、状态和耗时。如果保存了输入 pipeline，之后可以重新提交这个服务。即使关掉其他日志，出错时错误日志仍会写下堆栈。", sources: [248], reviewed: "2026-12-26" }
      ],
      practice: { en: "Keep validation and idempotency in plain Java classes, and let the Java service only read the pipeline, call those classes and write outputs. Throw ServiceException for a business failure the process should see. Set Retry Count only for failures that can succeed on a later try, and log the order id on every step so a failed instance can be found again. Complete examples are in examples/java-bpms/.", zh: "校验和幂等放在普通 Java 类里，Java 服务只负责读 pipeline、调用这些类、写输出。业务失败、需要让流程看见时，抛出 ServiceException。只有以后可能成功的失败才设置 Retry Count；每一步都记下订单号，失败的实例才能再找到。完整示例在 examples/java-bpms/。" },
      sources: [228, 229, 230, 231, 232, 233, 248],
      examples: [
        {
          title: { en: "Validate a purchase request in a service step", zh: "在服务步骤里校验采购申请" },
          note: { en: "Illustrative Java service academy.bpms.steps:validatePurchase. Package names, the 5000.00 limit and field names are placeholders. The helper PurchaseRules has no Integration Server types, so it can be unit-tested.", zh: "示意用的 Java 服务 academy.bpms.steps:validatePurchase。包名、5000.00 这个上限和字段名都是占位符。辅助类 PurchaseRules 不依赖 Integration Server 类型，因此可以做单元测试。" },
          code: "public static void validatePurchase(IData pipeline) throws ServiceException {\n  IDataCursor cursor = pipeline.getCursor();\n  try {\n    PurchaseRequest request = new PurchaseRequest(\n        IDataUtil.getString(cursor, \"orderId\"),\n        IDataUtil.getString(cursor, \"requester\"),\n        new BigDecimal(IDataUtil.getString(cursor, \"amount\")),\n        IDataUtil.getString(cursor, \"currency\"),\n        IDataUtil.getString(cursor, \"costCenter\"));\n    List<String> errors = PurchaseRules.validate(request);\n    if (!errors.isEmpty()) {\n      throw new ServiceException(\"Purchase request is not valid: \" + String.join(\"; \", errors));\n    }\n    IDataUtil.put(cursor, \"validationStatus\", \"OK\");\n    IDataUtil.put(cursor, \"needsManagerApproval\",\n        PurchaseRules.needsManagerApproval(request) ? \"true\" : \"false\");\n  } finally {\n    cursor.destroy();\n  }\n}"
        },
        {
          title: { en: "Call another service and keep the step idempotent", zh: "调用另一个服务，并让步骤保持幂等" },
          note: { en: "Service.doInvoke calls the placeholder ERP service. A retry or a Monitor resubmit must find the first confirmation instead of posting twice. The in-memory ledger in the sample is only for tests; persist the key in a real system.", zh: "Service.doInvoke 调用占位的 ERP 服务。重试或 Monitor 重新提交时，必须找回第一次的确认号，不能再过账一次。示例里的内存账本只用于测试；真实系统要把这个键持久保存。" },
          code: "IData input = IDataFactory.create();\nIDataCursor in = input.getCursor();\nIDataUtil.put(in, \"orderId\", orderId);\nin.destroy();\ntry {\n  IData output = Service.doInvoke(\"academy.bpms.erp\", \"createPurchaseOrder\", input);\n  String confirmationId = Pipeline.getString(output, \"confirmationId\");\n  IDataUtil.put(cursor, \"confirmationId\", confirmationId);\n} catch (Exception e) {\n  throw new ServiceException(e);\n}"
        }
      ]
    },
    {
      id: "java-process-engine", reviewed: "2026-12-26", title: { en: "Calling Process Engine and Monitor from Java", zh: "用 Java 调用 Process Engine 和 Monitor" },
      summary: { en: "Process Engine work is exposed as Integration Server services in the WmPRT package. A Java service calls them with Service.doInvoke; an external Java client calls the same services with Context. Monitor itself is the My webMethods application that reads the audit history.", zh: "Process Engine 的工作以 WmPRT 包里的 Integration Server 服务开放出来。Java 服务用 Service.doInvoke 调用它们；外部 Java 客户端用 Context 调用同样的服务。Monitor 本身是读取审计历史的 My webMethods 应用。" },
      facts: [
        { id: "java-process-engine.01", en: "The WmPRT pub folder lists the Process Engine services a developer can call, including correlation, JMS send, custom IDs, process timers and admin services that change process status.", zh: "WmPRT 的 pub 文件夹列出开发人员可以调用的 Process Engine 服务，包括关联、JMS 发送、自定义 ID、流程计时器，以及改变流程状态的管理服务。", sources: [235], reviewed: "2026-12-26" },
        { id: "java-process-engine.02", en: "pub.prt:ProcessData is the document type that describes the ProcessData section of a process pipeline. LoopCounter, used by standard loops, lives in that document.", zh: "pub.prt:ProcessData 是描述流程 pipeline 里 ProcessData 部分的文档类型。标准循环使用的 LoopCounter 就在这个文档里。", sources: [235], reviewed: "2026-12-26" },
        { id: "java-process-engine.03", en: "pub.prt.jms:send encodes an Integration Server document as a JMS message and sends it so the Process Engine can start an instance. Unlike pub.jms:send, it has a documentType input, which the Process Engine needs to match the message to a process model.", zh: "pub.prt.jms:send 把 Integration Server 文档编码成 JMS 消息并发送，让 Process Engine 启动实例。和 pub.jms:send 不同，它有 documentType 输入；Process Engine 需要这个值才能把消息对应到流程模型。", sources: [236, 235], reviewed: "2026-12-26" },
        { id: "java-process-engine.04", en: "If pub.prt.jms:send is called with no connection alias, it uses PE_NONTRANSACTIONAL_ALIAS. destinationName is the Destination Name of the subscription trigger Designer generated for the model, often like Project_Process_SUBQUEUE. Set useCSQ to false when guaranteed transitions are required.", zh: "调用 pub.prt.jms:send 时如果不给连接别名，就使用 PE_NONTRANSACTIONAL_ALIAS。destinationName 是 Designer 为该模型生成的订阅触发器上的 Destination Name，常见形式类似 Project_Process_SUBQUEUE。需要有保证的转移时，把 useCSQ 设为 false。", sources: [236], reviewed: "2026-12-26" },
        { id: "java-process-engine.05", en: "pub.prt.correlate:lookupCorrelation returns the process instance ID mapped to a correlation ID or a Trading Networks conversation ID. If no association exists, it creates a new process instance ID and mapping.", zh: "pub.prt.correlate:lookupCorrelation 返回与某个关联 ID 或 Trading Networks 会话 ID 对应的流程实例 ID。如果还没有对应关系，它会新建一个流程实例 ID 并建立映射。", sources: [237, 235], reviewed: "2026-12-26" },
        { id: "java-process-engine.06", en: "pub.prt.log:logCustomID associates a friendly name, the customID, with a process instance identifier. That name can be used to search for the instance in Monitor.", zh: "pub.prt.log:logCustomID 把一个好记的名字 customID 和流程实例标识关联起来。之后可以在 Monitor 里用这个名字查找该实例。", sources: [238, 235], reviewed: "2026-12-26" },
        { id: "java-process-engine.07", en: "pub.prt.admin:changeProcessStatus broadcasts a status change to the servers participating in the process. Action can be SUSPEND, RESUME, CANCEL or FAIL. The same kinds of control also appear as Monitor actions, which need functional privileges.", zh: "pub.prt.admin:changeProcessStatus 把状态变更广播给参与该流程的服务器。Action 可以是 SUSPEND、RESUME、CANCEL 或 FAIL。同类控制也出现在 Monitor 操作里，那些操作需要功能权限。", sources: [239, 235], reviewed: "2026-12-26" },
        { id: "java-process-engine.08", en: "An external Java client opens a Context, connects to Integration Server, builds an IData input, calls invoke with the folder and service name, then disconnects. Designer can generate a starting client, which IBM says is not meant to be used unchanged.", zh: "外部 Java 客户端先打开 Context，连接到 Integration Server，构造 IData 输入，用文件夹名和服务名调用 invoke，然后断开。Designer 可以生成一个起步用的客户端；IBM 说明它不能原样直接使用。", sources: [240, 230], reviewed: "2026-12-26" },
        { id: "java-process-engine.09", en: "When a step fails, the process can pass the error pipeline and the pub.prt.ExceptionTransitionInfo document to a process error handler step. If no step-level or process-level handler applies, the Process Engine sets the instance to Failed.", zh: "步骤失败时，流程可以把错误 pipeline 和 pub.prt.ExceptionTransitionInfo 文档交给流程错误处理步骤。如果步骤级和流程级都没有可用的处理，Process Engine 就把实例设为 Failed。", sources: [234, 235], reviewed: "2026-12-26" }
      ],
      practice: { en: "Start processes from Java with pub.prt.jms:send and the model's own document type, not with a guessed queue name. Write the business key with logCustomID so operations can find the instance in Monitor. Use changeProcessStatus only from a controlled operations service, and keep Monitor privileges narrow. Host names in the examples, such as is.examplecorp.local, are placeholders.", zh: "从 Java 启动流程时，用 pub.prt.jms:send 和模型自己的文档类型，不要猜队列名。用 logCustomID 写下业务键，运维才能在 Monitor 里找到实例。changeProcessStatus 只放在受控的运维服务里，Monitor 权限要收窄。示例里的主机名，例如 is.examplecorp.local，是占位符。" },
      sources: [235, 236, 237, 238, 239, 240, 230, 234],
      examples: [
        {
          title: { en: "Start a process with pub.prt.jms:send", zh: "用 pub.prt.jms:send 启动流程" },
          note: { en: "destinationName, documentType and the package academy.bpms are placeholders taken from the shape of IBM's pub.prt.jms:send page. Read the real Destination Name from the generated subscription trigger.", zh: "destinationName、documentType 和包名 academy.bpms 是按 IBM 的 pub.prt.jms:send 页面形式写的占位符。真正的 Destination Name 要从生成的订阅触发器上读取。" },
          code: "IData send = IDataFactory.create();\nIDataCursor c = send.getCursor();\nIDataUtil.put(c, \"destinationName\", \"Academy_PurchaseApproval_SUBQUEUE\");\nIDataUtil.put(c, \"destinationType\", \"QUEUE\");\nIDataUtil.put(c, \"documentType\", \"academy.bpms.docs:PurchaseRequest\");\nIDataUtil.put(c, \"data\", purchaseRequest);\nIDataUtil.put(c, \"deliveryMode\", \"PERSISTENT\");\nIDataUtil.put(c, \"useCSQ\", \"false\");\nc.destroy();\nIData result = Service.doInvoke(\"pub.prt.jms\", \"send\", send);"
        },
        {
          title: { en: "External client that invokes the start service", zh: "调用启动服务的外部客户端" },
          note: { en: "Context.connect uses a placeholder host. Read the user and password from the environment; do not put credentials in source.", zh: "Context.connect 使用占位主机。用户名和密码从环境变量读取，不要把凭据写进源码。" },
          code: "Context context = new Context();\ncontext.connect(\"is.examplecorp.local:5555\", System.getenv(\"IS_USER\"), System.getenv(\"IS_PASSWORD\"));\ntry {\n  IData inputs = IDataFactory.create();\n  IDataCursor cursor = inputs.getCursor();\n  IDataUtil.put(cursor, \"orderId\", \"PO-1001\");\n  cursor.destroy();\n  IData outputs = context.invoke(\"academy.bpms.steps\", \"startPurchaseProcess\", inputs);\n} finally {\n  context.disconnect();\n}"
        }
      ]
    },
    {
      id: "java-task-engine", reviewed: "2026-12-26", title: { en: "Task Engine from Java services, Task Client and REST", zh: "用 Java 服务、Task Client 和 REST 调用 Task Engine" },
      summary: { en: "A process user task is created by the Task Engine when the step runs. Java code that must find, create or update a task uses the WmTaskClient services on Integration Server, or the Task Engine REST and web-service APIs from an outside client.", zh: "流程里的人工任务，是步骤运行时由 Task Engine 创建的。需要查找、创建或更新任务的 Java 代码，在 Integration Server 上使用 WmTaskClient 服务；外部客户端则使用 Task Engine 的 REST 和 Web 服务 API。" },
      facts: [
        { id: "java-task-engine.01", en: "IBM says that to manipulate tasks from Integration Server you use the built-in Task Client services, and you do not use the Task Engine web-service operations from web services created inside Integration Server.", zh: "IBM 写明：要从 Integration Server 操作任务，应使用内置的 Task Client 服务；不要在 Integration Server 里创建的 Web 服务中使用 Task Engine 的 Web 服务操作。", sources: [53, 245], reviewed: "2026-12-26" },
        { id: "java-task-engine.02", en: "pub.task.taskclient:queueTask adds a task instance to the Task Engine queue and returns taskID. taskTypeID is required and must match the deployed task type ID exactly; the IDs are case-sensitive.", zh: "pub.task.taskclient:queueTask 把一个任务实例加入 Task Engine 队列，并返回 taskID。taskTypeID 必填，必须和已部署的任务类型 ID 完全一致；这些 ID 区分大小写。", sources: [245, 243], reviewed: "2026-12-26" },
        { id: "java-task-engine.03", en: "If queueTask is called with no user, it runs as the user ID configured on the WmTaskClient package. That user must have permission to queue tasks, or the service raises an exception.", zh: "调用 queueTask 时如果不给 user，就以 WmTaskClient 包上配置的用户 ID 运行。这个用户必须有排队任务的权限，否则服务会抛出异常。", sources: [245], reviewed: "2026-12-26" },
        { id: "java-task-engine.04", en: "queueTask can name a CallbackServiceName on the same Integration Server. That service runs when the task ends: completed, cancelled, expired or error. Its signature must match pub.task:TaskCallbackService.", zh: "queueTask 可以指定同一台 Integration Server 上的 CallbackServiceName。任务结束时（completed、cancelled、expired 或 error）会运行这个服务。它的签名必须符合 pub.task:TaskCallbackService。", sources: [245, 243], reviewed: "2026-12-26" },
        { id: "java-task-engine.05", en: "pub.task.taskclient:searchTasks returns tasks that match a TaskSearchQuery. Only tasks the user can access are searched. includeTaskData defaults to false, so TaskData is omitted unless you ask for it.", zh: "pub.task.taskclient:searchTasks 返回符合 TaskSearchQuery 的任务。只搜索该用户有权访问的任务。includeTaskData 默认为 false，不主动要求就不会返回 TaskData。", sources: [246], reviewed: "2026-12-26" },
        { id: "java-task-engine.06", en: "pub.task.taskclient:updateTask changes TaskInfo and TaskData on a task that is Active, Error or Suspended. Updating TaskInfo changes only the fields you set. The TaskData document you pass replaces the task's TaskData in full.", zh: "pub.task.taskclient:updateTask 修改状态为 Active、Error 或 Suspended 的任务的 TaskInfo 和 TaskData。更新 TaskInfo 时只改你设置的字段。你传入的 TaskData 会整份替换任务原来的 TaskData。", sources: [247], reviewed: "2026-12-26" },
        { id: "java-task-engine.07", en: "Tasks with status Error that belong to a process instance cannot be updated with updateTask, regardless of the optional Task Engine settings.", zh: "属于某个流程实例、状态为 Error 的任务，不能用 updateTask 更新，即使打开了 Task Engine 的可选设置也不行。", sources: [247], reviewed: "2026-12-26" },
        { id: "java-task-engine.08", en: "The Task Engine REST API on My webMethods Server uses /rest/pub/opentask. GET reads a task, POST creates one, and PUT updates one. Parameter names are case-sensitive, and parameters can be query values or a JSON document.", zh: "My webMethods Server 上的 Task Engine REST API 使用 /rest/pub/opentask。GET 读取任务，POST 创建任务，PUT 更新任务。参数名区分大小写，参数可以放在查询字符串里，也可以放在 JSON 文档里。", sources: [242, 244, 243], reviewed: "2026-12-26" },
        { id: "java-task-engine.09", en: "The Task Engine web service for regular clients is hosted at http://host:port/services/bizPolicy/task on the My webMethods Server that runs the Task Engine. The default port is 8585. The client must log on with a user who has the needed task privileges.", zh: "普通客户端使用的 Task Engine Web 服务，托管在运行 Task Engine 的 My webMethods Server 上，地址是 http://host:port/services/bizPolicy/task。默认端口是 8585。客户端必须用具备所需任务权限的用户登录。", sources: [53], reviewed: "2026-12-26" }
      ],
      practice: { en: "Let the process user-task step create the inbox task. Call queueTask only for a task that is outside that step, and store the returned taskID on the process. From an external Java program, prefer the REST API and keep credentials out of source. Do not try to complete a process-owned task that is in Error through updateTask.", zh: "收件箱里的任务交给流程的人工任务步骤去创建。只有步骤之外的任务才调用 queueTask，并把返回的 taskID 记到流程上。外部 Java 程序优先用 REST API，凭据不要写进源码。流程所属、处于 Error 的任务，不要试图用 updateTask 去完成。" },
      sources: [53, 242, 243, 244, 245, 246, 247],
      examples: [
        {
          title: { en: "Queue a task from a Java service", zh: "从 Java 服务排队一个任务" },
          note: { en: "taskTypeID PurchaseApproval is a placeholder. TaskQueueInfo carries the name and priority; TaskData carries the business fields for this task type.", zh: "taskTypeID PurchaseApproval 是占位符。TaskQueueInfo 放名称和优先级；TaskData 放这个任务类型的业务字段。" },
          code: "IData input = IDataFactory.create();\nIDataCursor c = input.getCursor();\nIDataUtil.put(c, \"taskTypeID\", \"PurchaseApproval\");\nIDataUtil.put(c, \"TaskQueueInfo\", taskQueueInfo);\nIDataUtil.put(c, \"TaskData\", taskData);\nIDataUtil.put(c, \"CallbackServiceName\", \"academy.bpms.steps:approvalFinished\");\nc.destroy();\nIData output = Service.doInvoke(\"pub.task.taskclient\", \"queueTask\", input);\nString taskID = Pipeline.getString(output, \"taskID\");"
        },
        {
          title: { en: "Read a task through the REST API", zh: "通过 REST API 读取一个任务" },
          note: { en: "The host mws.examplecorp.local and task ID 7565 are placeholders. IBM's REST example uses taskID=7565. includeTaskData=true asks for the business data as well as TaskInfo.", zh: "主机 mws.examplecorp.local 和任务 ID 7565 是占位符。IBM 的 REST 示例使用 taskID=7565。includeTaskData=true 表示除了 TaskInfo 还要业务数据。" },
          code: "HttpRequest get = HttpRequest.newBuilder(\n    URI.create(\"https://mws.examplecorp.local:8585/rest/pub/opentask?taskID=7565&includeTaskData=true\"))\n  .header(\"Authorization\", \"Basic \" + basicToken)\n  .header(\"Accept\", \"application/json\")\n  .GET()\n  .build();\nHttpResponse<String> response = HttpClient.newHttpClient()\n  .send(get, HttpResponse.BodyHandlers.ofString());"
        }
      ]
    },
    {
      id: "java-patterns", reviewed: "2026-12-26", title: { en: "Java patterns: correlation, retries, JMS and tests", zh: "Java 模式：关联、重试、JMS 和测试" },
      summary: { en: "The Java that sits on a BPM step has to survive a second delivery, a retry and a Monitor resubmit. These patterns use the documented Process Engine, JMS and correlation services, and keep the business rules in classes a unit test can call.", zh: "放在 BPM 步骤上的 Java，必须能承受第二次投递、一次重试和一次 Monitor 重新提交。这些模式使用文档里写明的 Process Engine、JMS 和关联服务，并把业务规则放进单元测试能直接调用的类。" },
      facts: [
        { id: "java-patterns.01", en: "A correlation service is built on the pub.prt:CorrelationService specification and returns a ProcessCorrelationID. Use it when the key needs logic, for example a value built from two fields; a single stable field can be named as the correlation field with no code.", zh: "关联服务基于 pub.prt:CorrelationService 规范，返回 ProcessCorrelationID。键需要逻辑时才用它，例如由两个字段拼出的值；单个稳定字段可以直接指定为关联字段，不用写代码。", sources: [81, 235], reviewed: "2026-12-26" },
        { id: "java-patterns.02", en: "lookupCorrelation with MappingType IS treats ProcessCorrelationID as a correlation ID for an Integration Server document. MappingType TN treats it as a Trading Networks conversation ID.", zh: "lookupCorrelation 在 MappingType 为 IS 时，把 ProcessCorrelationID 当作 Integration Server 文档的关联 ID；为 TN 时，当作 Trading Networks 的会话 ID。", sources: [237], reviewed: "2026-12-26" },
        { id: "java-patterns.03", en: "A JMS-triggered process receives its start document through a JMS receive protocol. The receive step names the document type, the connection alias and the destination.", zh: "由 JMS 触发的流程，通过 JMS 接收协议收到启动文档。接收步骤要指定文档类型、连接别名和目标。", sources: [251], reviewed: "2026-12-26" },
        { id: "java-patterns.04", en: "pub.jms:send sends a JMS message through a JMS connection alias. A Java trigger service is the consumer side: the trigger receives the message and invokes the service with the document on the pipeline.", zh: "pub.jms:send 通过 JMS 连接别名发送 JMS 消息。消费一侧是 Java 触发器服务：触发器收到消息后，把文档放在 pipeline 上调用该服务。", sources: [250, 249], reviewed: "2026-12-26" },
        { id: "java-patterns.05", en: "A JMS connection alias can retry pub.jms:send automatically after a transient error. Max Retry Count defaults to 0, which turns automatic retry off. Retry Interval defaults to 1000 milliseconds. A transacted alias ignores those producer retry values.", zh: "JMS 连接别名可以在 pub.jms:send 遇到暂时性错误时自动重试。Max Retry Count 默认为 0，表示关闭自动重试。Retry Interval 默认 1000 毫秒。事务型别名会忽略这些生产者重试值。", sources: [249], reviewed: "2026-12-26" },
        { id: "java-patterns.06", en: "When Integration Server sends a JMS message to Universal Messaging with pub.jms:send, it sets the JMSMessageID.", zh: "Integration Server 用 pub.jms:send 向 Universal Messaging 发送 JMS 消息时，会设置 JMSMessageID。", sources: [252], reviewed: "2026-12-26" },
        { id: "java-patterns.07", en: "Duplicate Event Detection needs a UUID in the published document. The Process Engine can then tell a new document from one it has already completed, which matters when a sender retries after a lost acknowledgement.", zh: "重复事件检测要求发布的文档里有 UUID。这样 Process Engine 才能区分新文档和已经处理完的文档；发送方在确认丢失后重试时，这一点很重要。", sources: [225], reviewed: "2026-12-26" },
        { id: "java-patterns.08", en: "A completed instance can be resubmitted only from a step that was enabled for resubmission before the instance began. Enabling a step stores its pipeline, so a Java step that may be re-run must be safe to run twice.", zh: "已完成的实例，只能从实例开始执行之前就已设为可重新提交的步骤重新提交。启用步骤会保存它的 pipeline，所以可能被重跑的 Java 步骤必须能安全地执行两次。", sources: [31, 208], reviewed: "2026-12-26" },
        { id: "java-patterns.09", en: "IBM webMethods Integration 12.1 moves to a runtime based on Java 21 and Jakarta EE 10. Custom Java services written for an earlier release should be rebuilt and retested on that runtime as part of the upgrade.", zh: "IBM webMethods Integration 12.1 换到基于 Java 21 和 Jakarta EE 10 的运行时。为更早版本编写的自定义 Java 服务，升级时要在这个运行时上重新构建并重新测试。", sources: [141, 6], reviewed: "2026-12-26" }
      ],
      practice: { en: "Give every start document a UUID and a business correlation key. Make the Java step look up the business key before it posts, pays or sends, and return the first result on a repeat. Keep those checks in helper classes and test them without Integration Server. Use pub.prt.jms:send to start a process, and a JMS trigger service to consume a later message. Author's view: treat an in-memory map as a test double only.", zh: "每份启动文档都带上 UUID 和业务关联键。Java 步骤在过账、付款或发送之前先按业务键查找，重复执行时返回第一次的结果。这些检查放在辅助类里，不依赖 Integration Server 也能测试。启动流程用 pub.prt.jms:send，后续消息用 JMS 触发器服务来消费。作者观点：内存里的 Map 只当作测试替身。" },
      sources: [81, 235, 237, 251, 250, 249, 252, 225, 31, 208, 141, 6],
      examples: [
        {
          title: { en: "Correlation service that returns ProcessCorrelationID", zh: "返回 ProcessCorrelationID 的关联服务" },
          note: { en: "The order id is the stable business key. CorrelationKeys rejects a blank id so a missing key cannot start or join the wrong instance.", zh: "订单号是稳定的业务键。CorrelationKeys 会拒绝空的 id，避免缺失的键启动或加入错误的实例。" },
          code: "public static void correlateOrder(IData pipeline) throws ServiceException {\n  IDataCursor cursor = pipeline.getCursor();\n  try {\n    String orderId = IDataUtil.getString(cursor, \"orderId\");\n    IDataUtil.put(cursor, \"ProcessCorrelationID\", CorrelationKeys.forOrder(orderId));\n  } catch (IllegalArgumentException e) {\n    throw new ServiceException(e);\n  } finally {\n    cursor.destroy();\n  }\n}"
        },
        {
          title: { en: "JMS trigger service that looks up the waiting instance", zh: "查找正在等待的实例的 JMS 触发器服务" },
          note: { en: "lookupCorrelation creates a new process instance ID when no mapping exists. Test that no-match path: a late shipment message should not silently start a second purchase process.", zh: "没有映射时，lookupCorrelation 会新建流程实例 ID。要专门测试这种不匹配：迟到的发货消息不应悄悄再启动一个采购流程。" },
          code: "String correlationId = CorrelationKeys.forOrder(orderId);\nIData lookup = IDataFactory.create();\nIDataCursor lc = lookup.getCursor();\nIDataUtil.put(lc, \"ProcessCorrelationID\", correlationId);\nIDataUtil.put(lc, \"MappingType\", \"IS\");\nlc.destroy();\nIData found = Service.doInvoke(\"pub.prt.correlate\", \"lookupCorrelation\", lookup);"
        },
        {
          title: { en: "Unit-test the rule without the pipeline", zh: "不经过 pipeline，直接单元测试规则" },
          note: { en: "Run examples/java-bpms/run-tests.sh. The helper classes compile with a plain JDK. The Integration Server wrappers need the product jars, which this repository does not ship.", zh: "运行 examples/java-bpms/run-tests.sh。辅助类用普通 JDK 就能编译。Integration Server 包装类需要产品 jar，本仓库不附带这些 jar。" },
          code: "PurchaseRequest request = new PurchaseRequest(\n    \"PO-1001\", \"mia\", new BigDecimal(\"1200.00\"), \"CAD\", \"CC-10\");\nif (!PurchaseRules.validate(request).isEmpty()) {\n  throw new AssertionError(\"valid request should pass\");\n}\nIdempotentLedger ledger = new IdempotentLedger();\nledger.remember(\"ORDER:PO-1001|post\", new IdempotentLedger.Result(\"POSTED\", \"CNF-1\"));\nIdempotentLedger.Result again =\n    ledger.remember(\"ORDER:PO-1001|post\", new IdempotentLedger.Result(\"POSTED\", \"CNF-2\"));\nif (!\"CNF-1\".equals(again.confirmationId())) {\n  throw new AssertionError(\"retry must return the first confirmation\");\n}"
        }
      ]
    },
    {
      id: "checklist", reviewed: "2026-11-29", title: { en: "Practitioner design checklist", zh: "实践者的设计清单" },
      summary: { en: "Ten checks that come from how the product actually behaves.", zh: "十条检查，都来自产品真实的运行方式。" },
      facts: [
        { id: "checklist.01", en: "Model the happy path first; send only exceptions to people.", zh: "先把顺利的主路径画出来；只把例外交给人。", sources: [], reviewed: "2026-11-29" },
        { id: "checklist.02", en: "Keep every changeable threshold in a rule, never in a gateway condition.", zh: "每一个可能变化的门槛都放进规则，绝不写在网关条件里。", sources: [], reviewed: "2026-11-29" },
        { id: "checklist.03", en: "Choose quality of service per process: guaranteed for auditable work, volatile only for replayable flows.", zh: "按流程选服务质量：需要审计的工作用有保证的设置，只有可以重放的流程才用易失设置。", sources: [], reviewed: "2026-11-29" },
        { id: "checklist.04", en: "Turn on step logging and log the decision fields you will need to explain outcomes.", zh: "打开步骤日志，并记录将来解释结果时需要的决策字段。", sources: [], reviewed: "2026-11-29" },
        { id: "checklist.05", en: "Record task outcomes as data, not just as completed tasks.", zh: "把任务结果作为数据记下来，而不只是「任务已完成」。", sources: [], reviewed: "2026-11-29" },
        { id: "checklist.06", en: "Add timers and escalation to every user task with an SLA.", zh: "每一个有 SLA 的人工任务，都要加计时器和升级。", sources: [], reviewed: "2026-11-29" },
        { id: "checklist.07", en: "Plan audit retention and archiving before go-live.", zh: "上线之前就规划好审计的保留和归档。", sources: [], reviewed: "2026-11-29" },
        { id: "checklist.08", en: "Keep service steps idempotent so failed steps can be resubmitted safely.", zh: "让服务步骤具有幂等性，这样失败的步骤可以安全地重新提交。", sources: [], reviewed: "2026-11-29" },
        { id: "checklist.09", en: "Version processes and rule projects together and test them together.", zh: "流程和规则项目一起管理版本，一起测试。", sources: [], reviewed: "2026-11-29" },
        { id: "checklist.10", en: "For agents: let them propose, let rules decide, route referrals to a person, and log the rule version.", zh: "对 agent：让它提议，让规则决定，把转人工的事交给人，并记录规则版本。", sources: [], reviewed: "2026-11-29" },
      ],
      practice: { en: "Use the checklist in design reviews and before upgrades.", zh: "在设计评审和升级之前，都用这份清单过一遍。" },
      sources: []
    },
  ],

  glossary: [
    [
      "Quality of service (Process Engine)",
      "Per-process trade-off between guaranteed, persisted execution and faster volatile execution."
    ],
    [
      "Volatile tracking",
      "Process status kept in memory only; faster, but lost if a server fails mid-step, and Monitor's step iteration count becomes inaccurate. Ignored in a cluster."
    ],
    [
      "Transition document",
      "Message the Process Engine uses to pass control between steps."
    ],
    [
      "Universal Messaging",
      "webMethods messaging server; can be the Process Engine's JMS provider."
    ],
    [
      "Rule project",
      "Container for data models, rule sets, decision entities and actions."
    ],
    [
      "Decision table",
      "Decision entity where each row is a rule, with IF (condition) and THEN (result) columns."
    ],
    [
      "Decision tree / event rule",
      "Other decision entities in webMethods Business Rules."
    ],
    [
      "Rule Task",
      "BPMN activity that invokes a webMethods Business Rule or Rule Set at runtime."
    ],
    [
      "Hot Deploy",
      "Push an updated rule project to Integration Server without redeploying the process model."
    ],
    [
      "Process Aware",
      "Decision table setting required when the rule contains a manual decision / task action."
    ],
    [
      "Processing mode (webMethods rules)",
      "How a rule set or decision table runs: Inferential (the default for rule sets) or Sequential; a decision table can also be Sequential All or Sequential First."
    ],
    [
      "BOM / XOM (ODM)",
      "The business object model is the vocabulary ODM rules are written in; it maps to the execution object model, the Java or XML classes the rules run against."
    ],
    [
      "RuleApp",
      "ODM deployment unit that carries one or more rulesets to Rule Execution Server."
    ],
    [
      "Exit criteria (ODM rule task)",
      "How much a rule task runs before it stops: None (every applicable rule), Rule (the first applicable rule) or RuleInstance (only its first instance)."
    ],
    [
      "Data model (Business Rules)",
      "The copy of an Integration Server document type stored in a rule project; rules are written against it, and it must be synced when the document type changes."
    ],
    [
      "Data provider service",
      "External REST service that fills the drop-down list of one decision table column; in STRICT mode only its values can be entered."
    ],
    [
      "Verification service",
      "External REST service that checks a decision table column and returns ERROR or WARNING messages by row."
    ],
    [
      "IBM Cloud Code Engine",
      "Serverless IBM Cloud platform that runs containers as functions (up to 120 seconds), applications (up to 600 seconds per request) or jobs (up to 24 hours)."
    ],
    [
      "CPLEX Community Edition",
      "Free edition of the CPLEX optimisers, limited to 1,000 variables and 1,000 constraints; larger problems need the full commercial edition."
    ],
    [
      "Join (process step)",
      "Rule for when a step with several incoming transitions runs: OR (any), AND (all) or COMPLEX (custom logic); an incomplete transition counts as false."
    ],
    [
      "Votable task",
      "Task type whose status is decided by assignees voting; the default threshold is 51% of assignees, rounded up."
    ],
    [
      "Jakarta EE 10",
      "The successor to Java EE that 12.1 is based on; its APIs use jakarta.* package names instead of javax.*, so custom Java code may need updating."
    ],
    [
      "Correlation ID",
      "Value that ties an incoming document to one running process instance; it comes from a field in the document or from a correlation service."
    ],
    [
      "External cluster (Process Engine)",
      "Several Integration Servers that are not formally clustered but run Process Engines with the External Cluster setting, one shared Process Engine database and one messaging client prefix."
    ],
    [
      "Archive database (Monitor)",
      "Separate database that audit data moves to before it is removed from the IS Core Audit Log and Process Audit Log tables; Process Audit Log data can use partitions instead."
    ],
    [
      "Composite (Deployer)",
      "Compressed file of asset definitions and dependencies for one runtime component, built by the Asset Build Environment and deployed by Deployer."
    ],
    [
      "Generation receipt",
      "Record Designer keeps of what was last built for a process; Deployer copies it to the target so regeneration can remove the old assets."
    ],
    [
      "Java service",
      "Integration Server service written in Java: a public static method that reads and writes one IData pipeline."
    ],
    [
      "IData",
      "Ordered collection of key/value pairs that Integration Server services use as the pipeline. Keys are strings; values can be any Java object, including another IData."
    ],
    [
      "IDataCursor",
      "Cursor used to move to a key in an IData object and read or write its value. Destroy it when finished."
    ],
    [
      "Service.doInvoke",
      "Integration Server Java API that calls another service from a Java service, using the folder name, service name and an IData input."
    ],
    [
      "WmTaskClient",
      "Integration Server package that holds the pub.task.taskclient services used to queue, search and update Task Engine tasks."
    ],
    [
      "pub.prt.jms:send",
      "Process Engine service that sends a JMS message with a document type so the Process Engine can start a process instance."
    ]
  ],

  quiz: [
    {
      "q": "Which Process Engine setting keeps process status in memory only?",
      "fact": "engine.07",
      "a": [
        "Optimize Locally",
        "Volatile Tracking",
        "Guaranteed Transition",
        "Process Aware"
      ],
      "c": 1,
      "e": "Volatile Tracking (off by default) stores status in memory; it is faster but status is lost on failure and Monitor loses visibility."
    },
    {
      "q": "What does 'Optimize Locally' do?",
      "fact": "engine.05",
      "a": [
        "Caches rule results",
        "Runs adjacent steps on the same Integration Server without publishing transition documents",
        "Compresses audit tables",
        "Moves tasks to a local inbox"
      ],
      "c": 1,
      "e": "It is on by default and avoids messaging round-trips between adjacent steps."
    },
    {
      "q": "In a webMethods decision table, what does each row represent?",
      "fact": "rules.03",
      "a": [
        "A rule set",
        "One individual rule",
        "A data model",
        "An event"
      ],
      "c": 1,
      "e": "Columns are conditions (IF) or results (THEN); each row is one rule."
    },
    {
      "q": "Which runtime platform change arrives with IBM webMethods 12.1?",
      "fact": "releases.04",
      "a": [
        "Java 8 only",
        "Java 21 and Jakarta EE 10",
        "A move to .NET",
        "No runtime change"
      ],
      "c": 1,
      "e": "12.1 moves to a newer runtime based on Java 21 and Jakarta EE 10."
    },
    {
      "q": "What is required for a decision table that contains a manual decision (Task Action)?",
      "fact": "rules-config.04",
      "a": [
        "It must be marked Process Aware and map TaskData / ProcessData",
        "It must run only on MWS",
        "It cannot be called from a Rule Task",
        "It requires an ODM licence"
      ],
      "c": 0,
      "e": "Process Aware is mandatory for tables with task actions; ProcessData mappings are outbound only."
    },
    {
      "q": "How do you update rules without redeploying the process?",
      "fact": "rules-config.07",
      "a": [
        "Edit the BPMN gateway condition",
        "Hot Deploy the rule project to Integration Server",
        "Rebuild the entire process model",
        "Restart Designer"
      ],
      "c": 1,
      "e": "Hot Deploy pushes the updated rule project; the process model stays unchanged."
    },
    {
      "q": "A completed instance must be re-run from step 3, but the button does nothing. Most likely?",
      "fact": "repair.04",
      "a": [
        "Monitor is offline",
        "Step 3 was not enabled for resubmission before the instance began",
        "The process is volatile",
        "Hot Deploy failed"
      ],
      "c": 1,
      "e": "Completed instances can only be resubmitted from steps that were enabled for resubmission before the instance started executing."
    },
    {
      "q": "When upgrading, you enable the new version of a model that has running instances and are asked to upgrade running processes. What does the upgrade guide say?",
      "fact": "deploy.04",
      "a": [
        "Answer Yes",
        "Answer No",
        "Delete the old version first",
        "Disable Monitor"
      ],
      "c": 1,
      "e": "Raise the model version before regenerating it, enable the new version, and answer No to upgrading running processes."
    },
    {
      "q": "A webMethods rule set left at its default processing mode is moved to ODM. Which ODM execution mode supports the same kind of inference?",
      "fact": "rules-to-odm.03",
      "a": [
        "Fastpath",
        "Sequential",
        "RetePlus",
        "Literal"
      ],
      "c": 2,
      "e": "webMethods rule sets default to Inferential. In ODM only RetePlus supports inference; Fastpath, the default for new rule tasks, does not."
    },
    {
      "q": "How can you load the rows of an existing webMethods decision table into ODM without retyping them?",
      "fact": "rules-to-odm.06",
      "a": [
        "Hot Deploy the rule project to Rule Execution Server",
        "Get the table as JSON from My webMethods Server, turn it into an Excel file, and import it into an ODM decision table that already has the same columns",
        "Import the rule project into Decision Center",
        "ODM reads webMethods rule projects directly"
      ],
      "c": 1,
      "e": "My webMethods Server returns decision tables as JSON, and ODM's Business console imports Excel into an existing table; the import cannot change the table's structure, so build the columns first."
    },
    {
      "q": "Which Java version do all webMethods BPM runtimes support in release 11.1?",
      "fact": "bpm-1015-to-121.02",
      "a": [
        "Java 8",
        "Java 11",
        "Java 17",
        "Java 21"
      ],
      "c": 2,
      "e": "BPMS moved to Java 11 around 10.11 and 10.15, to Java 17 in 11.1, and 12.1 is based on Java 21 and Jakarta EE 10."
    },
    {
      "q": "A 10.15 rule project still uses external event rules. What happens?",
      "fact": "bpm-1015-to-121.05",
      "a": [
        "They run unchanged",
        "They were removed; the Event-Driven Architecture behind them has been deprecated since April 2018",
        "They move to ODM automatically",
        "They become decision trees"
      ],
      "c": 1,
      "e": "Business Rules 10.15 removed creating, displaying and using external event rules; plan a replacement before upgrading."
    },
    {
      "q": "A document arrives for a process, but its correlation ID matches no running instance. What do the Process Engine tracking pages say happens?",
      "fact": "correlation.06",
      "a": [
        "It is discarded",
        "The engine creates a new process instance ID and starts a new process",
        "It waits in the task inbox",
        "It is sent to every node"
      ],
      "c": 1,
      "e": "The engine stores a new process instance ID with the correlation ID and starts a new process. With Volatile Tracking off the pair is kept in the WMPRTXREF table; with it on, in server memory."
    },
    {
      "q": "Between two versions of a model that has running instances, someone changes the subscription filter. What is the risk?",
      "fact": "deploy.05",
      "a": [
        "None, filters are read only at start",
        "Correlation with the running instances stops and documents may find no trigger",
        "The model is deleted",
        "Monitor switches to volatile tracking"
      ],
      "c": 1,
      "e": "You cannot change the subscription filter or the Integration Server document type between versions; changing the filter stops correlation with running instances."
    },
    {
      "q": "Which audit data can use database partitions instead of an Archive database?",
      "fact": "audit-retention.04",
      "a": [
        "IS Core Audit Log data",
        "Process Audit Log data",
        "Task Engine audit data",
        "Rule project versions"
      ],
      "c": 1,
      "e": "Partitions manage Process Audit Log data only, for high-volume systems. IS Core Audit Log data always needs an Archive database, and you still need one for everything else."
    },
    {
      "q": "Which Process Engine setting makes a node that is not in an Integration Server cluster follow cluster rules, such as locking the step context?",
      "fact": "cluster.04",
      "a": [
        "Optimize Locally",
        "External Cluster",
        "Volatile Tracking",
        "Process Aware"
      ],
      "c": 1,
      "e": "Enabling External Cluster on each Process Engine makes it behave as if it were in an Integration Server cluster; the nodes still share one Process Engine database."
    },
    {
      "q": "Why does Deployer copy the generation receipt to the target environment?",
      "fact": "deploy.03",
      "a": [
        "To license the process",
        "So regeneration can remove the old process assets, such as triggers and services, from the previous logical server",
        "To archive the audit data",
        "To enable the new version automatically"
      ],
      "c": 1,
      "e": "The receipt holds the logical-to-physical server mapping. Without it the cleanup of old assets cannot happen. Confirm the right version is enabled in Monitor afterwards."
    },
    {
      "q": "A task type with date/time events was published months ago. What should an administrator do so reminders fire on the right dates?",
      "fact": "task-rules.07",
      "a": [
        "Nothing, the dates are live",
        "Recalculate the date/time events",
        "Delete and recreate the inbox",
        "Restart Designer"
      ],
      "c": 1,
      "e": "The Task Engine stores precalculated trigger times when the task type is published, and they can become outdated; recalculate them manually, on republishing or on a schedule."
    },
    {
      "q": "A flow calls a rule set with pub.businessrules.client:invoke and another system calls it through the Integration Server REST invoke service. What is the default for creating missing inputs?",
      "fact": "rules-in-practice.08",
      "a": [
        "True for both",
        "False for both",
        "True for the flow service, false for REST",
        "False for the flow service, true for REST"
      ],
      "c": 1,
      "e": "Since 10.7 both default to false: Create Missing Inputs on the flow service and createMissingInputs on the REST service. Only the 10.5 flow service defaulted to true."
    },
    {
      "q": "A business user imports a CSV file of 20 rules into a decision table that has 4 rules. How many rules does the table have afterwards?",
      "fact": "rules-in-practice.07",
      "a": [
        "20",
        "24",
        "4",
        "It depends on the header names"
      ],
      "c": 1,
      "e": "CSV import appends rows after the last rule and never overwrites; columns map by position, not by header name."
    },
    {
      "q": "An AND join has two incoming transitions. The step on one of them fails. What happens at the join?",
      "fact": "process-design.02",
      "a": [
        "It runs once the other path finishes",
        "It can never be satisfied",
        "It waits for an operator to resubmit, then runs",
        "It behaves like an OR join"
      ],
      "c": 1,
      "e": "The failed path leaves an incomplete transition, which the Process Engine treats as false, so the AND join can never be satisfied. Add a join timeout or an unsatisfied join handler."
    },
    {
      "q": "A votable task has 30 assignees and the default 51% threshold. How many matching votes change its status?",
      "fact": "tasks.08",
      "a": [
        "15",
        "16",
        "51",
        "30"
      ],
      "c": 1,
      "e": "51% of 30 is 15.3, and the Task Engine rounds up, so 16 assignees must vote for the same status."
    },
    {
      "q": "A task was completed on Monday. Under My webMethods' default Delete Task rule, when is it deleted?",
      "fact": "tasks.06",
      "a": [
        "Immediately",
        "After 24 hours",
        "After seven days",
        "Never"
      ],
      "c": 2,
      "e": "The global Delete Task rule deletes Completed, Canceled, Expired and Error tasks after seven days in that status by default, running once a day."
    },
    {
      "q": "An optimisation solve takes about 40 minutes. Which IBM Cloud Code Engine workload can run it?",
      "fact": "cloud-deploy.01",
      "a": [
        "A function",
        "An application",
        "A job",
        "None of them"
      ],
      "c": 2,
      "e": "40 minutes is 2,400 seconds: more than a function's 120 seconds and an application's 600-second maximum. A job runs for 2 hours by default and up to 24 hours."
    },
    {
      "q": "A weekly roster has 60 nurses × 7 days × 3 shifts, one yes/no variable each. Can the CPLEX Community Edition solve it?",
      "fact": "cloud-deploy.08",
      "a": [
        "Yes",
        "No: 1,260 variables is over the 1,000 limit",
        "Only as a Code Engine function",
        "Only with fewer constraints"
      ],
      "c": 1,
      "e": "60 × 7 × 3 = 1,260 variables, above the Community Edition limit of 1,000 variables and 1,000 constraints. Use a runtime or licence with the full commercial edition."
    },
    {
      "q": "An instance shows Failed (Escalated) in Monitor. Can you resubmit it?",
      "fact": "diagnose.01",
      "a": [
        "Yes, from the failed step",
        "Yes, but only with Resubmit Earliest",
        "No: the parent process took control and is no longer waiting",
        "Only after raising the logging level to 5"
      ],
      "c": 2,
      "e": "Failed (Escalated) means the parent process took control of the failed instance and carried on, so it cannot be resubmitted."
    },
    {
      "q": "An instance is Completed, but the customer says the work was not done. What should you check?",
      "fact": "diagnose.02",
      "a": [
        "Nothing: Completed always means every step succeeded",
        "The step statuses: Completed also covers instances that finished although a step had errors",
        "Only server.log",
        "Delete the instance and start it again"
      ],
      "c": 1,
      "e": "Completed covers an instance that finished successfully and one that finished although one or more steps executed with errors, so check the step statuses as well."
    },
    {
      "q": "A step in a stuck instance shows Unsatisfied Join. What does that mean?",
      "fact": "diagnose.05",
      "a": [
        "Some of the join's incoming transitions have not arrived",
        "The time set for an event ran out",
        "The step was attempted more often than specified",
        "An interrupting boundary event stopped the step"
      ],
      "c": 0,
      "e": "Unsatisfied Join: some incoming transitions have not arrived. Expired is a timeout, Retries Exceeded is too many attempts, and Interrupted is an interrupting boundary event."
    },
    {
      "q": "At which logging level do you see process status only for failed steps, and can resubmit only at the failed step?",
      "fact": "diagnose.06",
      "a": [
        "1 - None",
        "2 - Errors only",
        "3 - Process only",
        "5 - All"
      ],
      "c": 1,
      "e": "At 2 - Errors only you see process status only for failed steps and can resubmit at the failed step. At 1 nothing is logged; from 3 you always see process status; at 5 you can resubmit at any step with a logged input pipeline."
    },
    {
      "q": "Diagnostic Logging is on for a model. Where do you read the messages of one instance?",
      "fact": "diagnose.08",
      "a": [
        "Only in the Integration Server server.log",
        "In processInstanceID.log in the log folder of the WmPRT package, one file per server",
        "In the WMDOCUMENT table of Process Audit",
        "In the My webMethods Server logs folder"
      ],
      "c": 1,
      "e": "Each instance gets processInstanceID.log in the WmPRT log folder. On several servers each server writes its own file with the same name; messages not about the instance, such as correlating an incoming document, stay in server.log."
    },
    {
      "q": "In a non-clustered environment, Monitor must resubmit to a remote Integration Server. What do you set up?",
      "fact": "repair.02",
      "a": [
        "A new model version",
        "An access control list in Integration Server Administrator and a remote server alias that uses it as its Execute ACL",
        "A JMS alias on Universal Messaging",
        "A Deployer candidate"
      ],
      "c": 1,
      "e": "Clustered: Monitor resubmits to its own host Integration Server. Non-clustered with a remote target: create an ACL in Integration Server Administrator and a remote server alias with that ACL as its Execute ACL."
    },
    {
      "q": "Why should you not enable every step of every model for resubmission?",
      "fact": "repair.05",
      "a": [
        "Only one step per model can be enabled",
        "Enabling a step saves its pipeline data, and enabling all steps may reduce performance",
        "It deletes the audit log",
        "It switches off Optimize Locally"
      ],
      "c": 1,
      "e": "Enabling a step for resubmission saves its pipeline data. IBM warns that enabling all steps of all models may reduce performance, so enable only steps you may really re-run."
    },
    {
      "q": "A model has a working boundary error handler, yet you keep resubmitting the same failed step. What does IBM advise?",
      "fact": "repair.08",
      "a": [
        "Raise the logging level to 5",
        "Fix the exception handling logic, because a working handler should prevent the failure",
        "Switch on Volatile Tracking",
        "Stop using resubmit"
      ],
      "c": 1,
      "e": "Resubmit still works with a handled exception, but IBM says this is not a common pattern: if you keep resubmitting, fix the exception handling logic instead."
    },
    {
      "q": "You installed a new My webMethods Server instance as part of an upgrade. How do you initialize it?",
      "fact": "post-upgrade.04",
      "a": [
        "Run mws.{bat|sh} -s instance_name init in the new MWS/bin directory, then restart it",
        "Copy the old instance folder over the new one",
        "Run a Deployer project",
        "Edit wrapper.conf and start it"
      ],
      "c": 0,
      "e": "The init command deploys the components and the instance shuts itself down; you then start it. The first start can take a long time, in rare cases an hour or more."
    },
    {
      "q": "When does My webMethods Server migrate Business Rules projects after an upgrade, and what is the impact?",
      "fact": "post-upgrade.06",
      "a": [
        "The first time a server instance starts; all rule projects on My webMethods Server are unavailable meanwhile",
        "Only when you click Migrate in the Business Rules UI; nothing is unavailable",
        "Every night; rule projects stay available",
        "Never; each project must be re-imported by hand"
      ],
      "c": 0,
      "e": "Projects are migrated the first time an instance starts; in a cluster the first node to start migrates all of them. The My webMethods Server log has the details."
    },
    {
      "q": "You edited wrapper.conf in the old installation. What happens to those values in the new one?",
      "fact": "post-upgrade.09",
      "a": [
        "The migration utility only moves #include directives into custom_wrapper.conf; you copy edited property values by hand",
        "The migration utility copies every edited property automatically",
        "They are read from server.log",
        "They are ignored on purpose and need no action"
      ],
      "c": 0,
      "e": "The utility moves #include directives to the end of the new custom_wrapper.conf. IBM says not to edit wrapper.conf unless told to; if you did, copy those values into custom_wrapper.conf yourself."
    },
    {
      "q": "What do IBM's Process Engine pages say about the default of Failed Process Expiration?",
      "fact": "engine-ops.02",
      "a": [
        "It is always 60 seconds",
        "The Settings page says 3600 seconds and the Storage Cleaner overview says 600: read the value on your own Settings page",
        "It is 0, which means failed processes are never removed",
        "It is one day on every page"
      ],
      "c": 1,
      "e": "IBM's two pages disagree, so trust the value shown on your own Settings page rather than either published default."
    },
    {
      "q": "How do you disable the Storage Cleaner?",
      "fact": "engine-ops.03",
      "a": [
        "Set Cleanup Service Execution Interval to 0 and reload the WmPRT package",
        "Set Completed Process Expiration to 0 and restart the server",
        "Drop the Process Engine tables",
        "Switch off Volatile Tracking"
      ],
      "c": 0,
      "e": "Setting the interval to 0 and reloading WmPRT disables it. Otherwise choose an interval that cleans often enough to protect the database size limit but not so often that it slows things down."
    },
    {
      "q": "Which two settings control the in-memory cache of instance-complete events, separate from the Storage Cleaner?",
      "fact": "engine-ops.04",
      "a": [
        "Cache Cleanup Interval and Maximum Cache Buffer Size",
        "Cleanup Service Execution Interval and Failed Process Expiration",
        "Database Operation Retry Limit and Retry Interval",
        "Duplicate Event Detection and Document Resolver Service"
      ],
      "c": 0,
      "e": "When either limit is reached the Process Engine empties the cache and publishes one bulk control event so other nodes learn those instances have completed."
    },
    {
      "q": "The checkDuplicates service returns IN DOUBT. What does that mean?",
      "fact": "engine-ops.10",
      "a": [
        "The Process Engine never received the document",
        "Processing started but is not complete; an entry goes to WMDOCUMENT in Process Audit for a Monitor user to decide",
        "The document was already completed and is discarded",
        "The model has no resubmit-enabled step"
      ],
      "c": 1,
      "e": "NEW: not received, deliver as usual. DUPLICATE: already completed, discard. IN DOUBT: started but not complete, so a Monitor user decides. IBM's page describes this with Broker (deprecated); check it against your messaging setup."
    },
    {
      "q": "The Process Engine Database light on the Dashboard is green. What does that tell you?",
      "fact": "engine-ops.07",
      "a": [
        "The data in the database is correct",
        "The database is connected and has the correct schema version; IBM says the actual structure and contents are not checked",
        "The Storage Cleaner has just run",
        "The model is deployed"
      ],
      "c": 1,
      "e": "A green light is a connection and schema-version check only. A red Process Auditing light can also mean audit records that could not be written are sitting in the Failed Process Audit cache."
    },
    {
      "q": "What does a Java service method receive, and where do its outputs go?",
      "fact": "java-services.01",
      "a": [
        "A Java Map, and it returns a new Map",
        "Exactly one IData pipeline; outputs are written back into that same IData object",
        "The process instance ID only",
        "A JDBC connection"
      ],
      "c": 1,
      "e": "A Java service is a public static method with one IData argument. Integration Server passes the pipeline in, and the same object carries the outputs."
    },
    {
      "q": "A service task has Retry Count 3. The Java service throws ServiceException. What does the Process Engine do?",
      "fact": "java-services.08",
      "a": [
        "Retries the service three times",
        "Fails the step; Retry Count applies only to an Integration Server run-time exception",
        "Suspends the instance",
        "Moves the task to the inbox"
      ],
      "c": 1,
      "e": "Retry Count retries only an ISRuntimeException. Any other exception, such as an EXIT with FAILURE, fails the step."
    },
    {
      "q": "Which service starts a process instance and lets the caller set the document type the Process Engine needs?",
      "fact": "java-process-engine.03",
      "a": [
        "pub.jms:send",
        "pub.prt.jms:send",
        "pub.task.taskclient:queueTask",
        "pub.prt.log:logCustomID"
      ],
      "c": 1,
      "e": "pub.prt.jms:send has a documentType input. pub.jms:send can also start a process, but the document type has to be set in the properties document."
    },
    {
      "q": "From a Java service on Integration Server, how should you queue a Task Engine task?",
      "fact": "java-task-engine.01",
      "a": [
        "Call the Task Engine web service at /services/bizPolicy/task",
        "Call pub.task.taskclient:queueTask",
        "Insert a row into PRA_PROCESS",
        "Publish to the Process Engine transition topic"
      ],
      "c": 1,
      "e": "IBM says to use the Task Client built-in services from Integration Server, and not the Task Engine web-service operations."
    },
    {
      "q": "pub.prt.correlate:lookupCorrelation finds no mapping for the correlation ID. What does it do?",
      "fact": "java-process-engine.05",
      "a": [
        "Throws and leaves no mapping",
        "Creates a new process instance ID and mapping",
        "Returns the oldest running instance",
        "Sends the document to the task inbox"
      ],
      "c": 1,
      "e": "If no association exists, lookupCorrelation creates a new process instance ID and mapping. Test that path so a late message does not start unintended work."
    },
    {
      "q": "What is the default Max Retry Count on a JMS connection alias for pub.jms:send?",
      "fact": "java-patterns.05",
      "a": [
        "3",
        "10",
        "0, which turns automatic retry off",
        "Unlimited"
      ],
      "c": 2,
      "e": "Max Retry Count defaults to 0, so automatic retry is off until you set a count. A transacted alias ignores the producer retry values."
    },
    {
      "q": "Why must a Java step that posts an order be safe to run twice?",
      "fact": "java-patterns.08",
      "a": [
        "Java services always run twice",
        "A retry or a Monitor resubmit can run the step again, and a second post would duplicate the business transaction",
        "Monitor deletes the first result",
        "Universal Messaging drops every second message"
      ],
      "c": 1,
      "e": "Resubmit and retries can run a step more than once. The step should find the first confirmation and return it."
    },
    {
      "q": "Which REST call creates a Task Engine task on My webMethods Server?",
      "fact": "java-task-engine.08",
      "a": [
        "GET /rest/pub/opentask",
        "PUT /rest/pub/opentask",
        "DELETE /rest/pub/opentask",
        "POST /rest/pub/opentask"
      ],
      "c": 3,
      "e": "POST /rest/pub/opentask creates a task. The underlying built-in service is pub.task.taskclient:queueTask. Parameter names are case-sensitive."
    }
  ],

  familySources: [19],
  sources: {
    "3": [
      "webMethods support lifecycle (IBM)",
      "https://www.ibm.com/support/pages/node/7180543"
    ],
    "5": [
      "IBM webMethods Integration 11.1 lifecycle (IBM)",
      "https://www.ibm.com/support/pages/node/7167777"
    ],
    "6": [
      "From legacy integration to AI-ready architecture with IBM webMethods 12.1 (IBM community)",
      "https://community.ibm.com/community/user/blogs/noboru-tanaka/2026/07/23/ibm-webmethods12-ai-led-integration-arc"
    ],
    "7": [
      "Tuning Process Engine performance and quality of service (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=concepts-tuning-process-engine-performance-quality-service"
    ],
    "8": [
      "Quality of service settings (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=service-setting-quality-process"
    ],
    "9": [
      "Configuring Process Engine settings (IBM 11.1 docs)",
      "https://www.ibm.com/docs/en/SSLMF12_11.1/ta-configuring_monitoring_configuring_settings.html"
    ],
    "10": [
      "Process Audit Log database component tables (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=processing-process-audit-log-database-component-tables"
    ],
    "11": [
      "Process Engine vs Process Audit databases (IBM community)",
      "https://community.ibm.com/community/user/discussion/differences-between-process-engine-db-and-process-audit-log-db"
    ],
    "12": [
      "Task Engine getTaskAudit (Task Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=api-gettaskaudit"
    ],
    "13": [
      "Task audit logging into Process Audit disabled by default (IBM 10.15 docs)",
      "https://www.ibm.com/docs/en/SSHZPA_10.15.0/te_users_guide/co-disable_enable_task_logging_in_processes.html"
    ],
    "14": [
      "Task archiving (Task Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=tasks-about-task-archiving"
    ],
    "16": [
      "Rules Development terminology (Business Rules 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/12.1.0?topic=webmethods-rules-development-terminology"
    ],
    "17": [
      "About webMethods Business Rules (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=rules-about-webmethods-bpm-business"
    ],
    "18": [
      "Rules Development overview (Business Rules 11.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/11.1.0?topic=help-rules-development-overview"
    ],
    "19": [
      "Introducing IBM webMethods Hybrid Integration (IBM)",
      "https://www.ibm.com/new/announcements/introducing-webmethods-hybrid-integration"
    ],
    "20": [
      "IBM webMethods Integration 12.1 lifecycle (IBM)",
      "https://www.ibm.com/support/pages/ibm-webmethods-integration121"
    ],
    "21": [
      "Using IBM webMethods BPM Business Rules in Processes (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=rules-using-webmethods-bpm-business-in-processes"
    ],
    "22": [
      "Configuring Rule Tasks (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=steps-configuring-rule-tasks"
    ],
    "23": [
      "Hot Deploying Rule Projects to Integration Server",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/10.7.0?topic=webmethods-hot-deploying-rule-projects-integration-server"
    ],
    "24": [
      "Configuring rule tasks: event rules need a JMS trigger (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=steps-configuring-rule-tasks"
    ],
    "25": [
      "About decision tables: process-aware for manual decisions (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=rules-about-decision-tables"
    ],
    "26": [
      "Hot deploying rule projects to Integration Server (WmBusinessRules) (Business Rules 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/12.1.0?topic=webmethods-hot-deploying-rule-projects-integration-server"
    ],
    "27": [
      "Configuring a remote Integration Server for business rules (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=rules-configuring-remote-integration-server"
    ],
    "28": [
      "Configuring an Integration Server connection for hot deployment (Business Rules 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/12.1.0?topic=server-configuring-integration-connection"
    ],
    "29": [
      "About rule actions: Minimum Logging Level 5 (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=rules-about-rule-actions"
    ],
    "30": [
      "Monitor: working with the Process Instances page (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=monitoring-working-process-instances-page"
    ],
    "31": [
      "About resubmitting process instances and steps (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=monitoring-about-resubmitting-process-instances-process-steps"
    ],
    "32": [
      "Resubmit Closest and Resubmit Earliest (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=monitoring-about-resubmitting-process-instances-process-steps"
    ],
    "33": [
      "Granting users the ability to perform Monitor actions (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=monitor-granting-users-ability-perform-actions"
    ],
    "34": [
      "KPIs in process models (Process Engine 10.15)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/10.15.0?topic=help-kpis"
    ],
    "35": [
      "Configuring KPIs (Optimize for Process 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wm-optimize/12.1.0?topic=administrators-configuring-kpis"
    ],
    "36": [
      "Overview of the Process Analytics page (Optimize for Process 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wm-optimize/12.1.0?topic=analytics-overview"
    ],
    "37": [
      "Upgrading with Installer, Update Manager, Database Component Configurator and migration utilities (Installer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=pu-using-webmethods-installer-webmethods-update-manager-database-component-configurator-migration-utilities-upgrade"
    ],
    "38": [
      "Migrate database components with Database Component Configurator (Installer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=components-migrate-database-using-database-component-configurator"
    ],
    "39": [
      "Complete the business process upgrade (Installer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=designer-complete-business-process-upgrade"
    ],
    "40": [
      "Upgrade using Command Central, deprecated in 12.1 (Installer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=upgrade-using-command-central-deprecated"
    ],
    "41": [
      "A single control plane for every runtime, everywhere (IBM)",
      "https://www.ibm.com/products/webmethods-hybrid-integration/webmethods-hybrid-control-plane"
    ],
    "42": [
      "IBM webMethods Hybrid Integration documentation: managing Integration Server runtimes (IBM Docs)",
      "https://www.ibm.com/docs/en/hybrid-integration/saas"
    ],
    "43": [
      "IBM Integration (formerly IBM webMethods Hybrid Integration and Cloud Pak for Integration), product page (IBM)",
      "https://www.ibm.com/products/webmethods-hybrid-integration"
    ],
    "44": [
      "IBM webMethods Hybrid Integration: from connectivity to control in the AI era (IBM, Jul 2026)",
      "https://www.ibm.com/new/announcements/ibm-webmethods-hybrid-integration-from-connectivity-to-control-in-the-ai-era"
    ],
    "45": [
      "Announcing IBM Integration Software Capacity 16.2.1 (IBM product manager blog, Aug 2026)",
      "https://leifdavidsen.wordpress.com/2026/08/25/announcing-ibm-integration-software-capacity-16-2-1-a-simple-and-non-disruptive-next-step-and-new-release-for-cloud-pak-for-integration-customers/"
    ],
    "46": [
      "Integration Server Pre-Upgrade Analyzer 12.1 (IBM community)",
      "https://community.ibm.com/community/user/question/integration-server-pre-upgrade-analyzer-121"
    ],
    "47": [
      "License files for IS, TN and Terracotta for 12.1 (IBM Support)",
      "https://www.ibm.com/support/pages/node/7284828"
    ],
    "48": [
      "Product offering details for existing webMethods customers (IBM community)",
      "https://community.ibm.com/community/user/blogs/marianne-fuller/2024/11/20/webmethods-product-offering-details"
    ],
    "49": [
      "What's new in IBM watsonx Orchestrate, March 2026 (IBM community)",
      "https://community.ibm.com/community/user/blogs/alan-francis-cheeramvelil/2026/04/12/orchestrate-more-worry-less-whats-new-in-ibm-watso"
    ],
    "50": [
      "Product release: IBM Business Automation Workflow 26.0.0.0 (IBM community)",
      "https://community.ibm.com/community/user/blogs/aliannah-muzaffar/2026/07/29/product-release-ibm-business-automation-workflow"
    ],
    "51": [
      "Cloud Pak for Business Automation 25.0.1 (IBM community)",
      "https://community.ibm.com/community/user/blogs/shipra-shaw/2025/12/11/cloud-pak-for-business-automation-2501"
    ],
    "52": [
      "webMethods Integration: what's new (IBM Docs)",
      "https://www.ibm.com/docs/en/SSGOVO/pembroke_cumulative_whats_new.html"
    ],
    "53": [
      "Using the Task Engine Web Service API (webMethods BPM 12.1, IBM Docs)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=reference-using-task-engine-web-service-api"
    ],
    "54": [
      "Overview: Decision Server Rules (ODM 8.11)",
      "https://www.ibm.com/docs/en/SSQP76_8.11.0/com.ibm.odm.dserver.rules.overview/topics/odm_dserver_rules_overview.html"
    ],
    "55": [
      "Overview: BOM and execution object model (ODM 8.8.1)",
      "https://www.ibm.com/support/knowledgecenter/SSQP76_8.8.1/com.ibm.odm.dserver.rules.designer.author/designing_bom_topics/con_bom_overview.html"
    ],
    "56": [
      "Decision tables (ODM 8.10)",
      "https://www.ibm.com/docs/SSQP76_8.10.x/com.ibm.odm.dserver.rules.designer.author/shared_dtables_topics/tpc_dtables_overview.html"
    ],
    "57": [
      "About rule set processing modes (Business Rules 11.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/11.1.0?topic=sets-about-rule-set-processing-modes"
    ],
    "58": [
      "Creating a rule set: Inferential is the default (Business Rules 11.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/11.1.0?topic=sets-creating-rule-set"
    ],
    "59": [
      "About decision table processing modes (Business Rules 11.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/11.1.0?topic=tables-about-decision-table-processing-modes"
    ],
    "60": [
      "Deciding on an execution mode (ODM 8.8.1)",
      "https://www.ibm.com/support/knowledgecenter/SSQP76_8.8.1/com.ibm.odm.dserver.rules.designer.run/optimizing_topics/tpc_opt_choose_execmode_criteria.html"
    ],
    "61": [
      "Fastpath mode (ODM on Cloud)",
      "https://www.ibm.com/docs/SS7J8H/com.ibm.odm.dserver.rules.designer.run/optimizing_topics/con_opt_execmodes_fastpath.html"
    ],
    "62": [
      "Execution properties for rule tasks: exit criteria (ODM 8.8)",
      "https://www.ibm.com/docs/en/SSQP76_8.8.0/com.ibm.odm.dserver.rules.designer.dev/orchestrating_topics/tpc_orch_rule_task_execprop.html"
    ],
    "63": [
      "Sequential algorithm (ODM 8.11.1)",
      "https://www.ibm.com/docs/en/SSQP76_8.11.1/com.ibm.odm.dserver.rules.designer.run/optimizing_topics/tpc_opt_sequentialalgo.html"
    ],
    "64": [
      "Business Rules REST services on My webMethods Server (Business Rules 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/12.1.0?topic=services-summary-rest-my-webmethods-server"
    ],
    "65": [
      "GET a decision table in JSON (Business Rules 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/12.1.0?topic=server-get-base-urlprojectsruleprojectnamedecision-tablesdecisiontablename"
    ],
    "66": [
      "Transferring decision table data to and from Excel (ODM 8.10)",
      "https://www.ibm.com/support/knowledgecenter/en/SSQP76_8.10.x/com.ibm.odm.dcenter.bu.bconsole/dtables/con_bc_dteditor_excel.dita"
    ],
    "67": [
      "Business Rules REST services on Integration Server (Business Rules 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/12.1.0?topic=services-summary-rest-integration-server"
    ],
    "68": [
      "Executing rules by using the REST service (ODM 9.0)",
      "https://www.ibm.com/docs/SSQP76_9.0.0/com.ibm.odm.dserver.rules.res.developing/topics/con_res_restapi_rlset_exec_intro.html"
    ],
    "69": [
      "Generating an OpenAPI representation of a ruleset (ODM 8.9.2)",
      "https://www.ibm.com/docs/SSQP76_8.9.2/com.ibm.odm.dserver.rules.res.developing/topics/tsk_res_restapi_rlset_exec_opnapi.html"
    ],
    "70": [
      "Working with REST API descriptors: Swagger 2.0 and OpenAPI 3.0.x (Designer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-designer/12.1.0?topic=help-working-rest-api-descriptors"
    ],
    "71": [
      "IBM webMethods BPM 12.1 lifecycle: GA 4 May 2026 (IBM Support)",
      "https://www.ibm.com/support/pages/ibm-webmethods-bpm121"
    ],
    "72": [
      "webMethods Product Suite 10.11 Release Notes (IBM)",
      "https://www.ibm.com/docs/en/SSE9VGQ_10.11.0/webmethods-release-notes.pdf"
    ],
    "73": [
      "webMethods Product Suite 10.15 Release Notes (IBM)",
      "https://www.ibm.com/docs/en/SSE9VGQ_10.15.0/webmethods_release_notes.pdf"
    ],
    "74": [
      "IBM webMethods Release Notes 11.1 (IBM)",
      "https://www.ibm.com/docs/en/SSE9VGQ_11.1.0/webmethods_release_notes.pdf"
    ],
    "75": [
      "Business Rules usage notes (Business Rules 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/12.1.0?topic=readme-usage-notes"
    ],
    "76": [
      "webMethods BPM Process Development 12.1: deprecation of webMethods Broker (IBM Docs)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=help-about-this-guide"
    ],
    "77": [
      "Changing webMethods subprocesses to BPMN subprocesses (Process Development 11.1, IBM Docs)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/11.1.0?topic=steps-about-changing-webmethods-subprocesses-bpmn-subprocesses"
    ],
    "78": [
      "Security bulletin: jackrabbit-spi-commons in IBM webMethods BPM, CVE-2025-53689 (IBM Support)",
      "https://www.ibm.com/support/pages/node/7250240"
    ],
    "79": [
      "About Document Correlation (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=processing-about-document-correlation"
    ],
    "80": [
      "About Correlation Fields (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=processing-about-correlation-fields"
    ],
    "81": [
      "About Correlation Services (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=processing-about-correlation-services"
    ],
    "82": [
      "pub.prt.correlate:establishCorrelation (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=pes-pubprtcorrelateestablishcorrelation"
    ],
    "83": [
      "Tracking correlation IDs with Volatile Tracking (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=processing-tracking-correlation-ids-volatile-tracking"
    ],
    "84": [
      "Tracking correlation IDs with the Process Engine database, Volatile Tracking disabled (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=pep-tracking-correlation-ids-process-engine-database-component-volatile-tracking-disabled"
    ],
    "85": [
      "Working with Process Versions (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=processes-working-process-versions"
    ],
    "86": [
      "Archiving or Deleting Data in an Archive Database: overview (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=database-overview-archiving-deleting-data-in-archive"
    ],
    "87": [
      "Audit Data Archiving and Deletion in Monitor (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=monitor-audit-data-archiving-deletion-in"
    ],
    "88": [
      "Archive database stored procedures (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=database-archiving-deleting-audit-data-using-stored-procedures"
    ],
    "89": [
      "Archiving or deleting data in My webMethods (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=addiad-archiving-deleting-audit-data-using-monitor-user-interface"
    ],
    "90": [
      "Archiving Data (Integration Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=management-archiving-data"
    ],
    "91": [
      "Upgrading Process Model Versions (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=items-upgrading-process-model-versions"
    ],
    "92": [
      "About Repository-Based Deployment (Deployer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-deployer/12.1.0?topic=repository-about-based-deployment"
    ],
    "93": [
      "About Runtime-Based Deployment: deprecated from 10.5 (Deployer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-deployer/12.1.0?topic=runtimes-about-runtime-based-deployment"
    ],
    "94": [
      "BPM Process Development assets (Deployer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-deployer/12.1.0?topic=deployment-bpm-process-development"
    ],
    "95": [
      "Adding assets to ProcessModel deployment sets (Deployer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-deployer/12.1.0?topic=dafswr-adding-assets-broker-processmodel-my-webmethods-server-optimize-deployment-sets"
    ],
    "96": [
      "About the Process Engine and Clustered Operation (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=items-about-process-engine-clustered-operation"
    ],
    "97": [
      "Operating Process Engine in an Integration Server cluster (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=items-operating-process-engine-in-integration-server-cluster"
    ],
    "98": [
      "Operating Process Engine in an external cluster (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=items-operating-process-engine-in-external-cluster"
    ],
    "99": [
      "Operating Process Engine in distributed cluster mode (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=items-operating-process-engine-in-distributed-cluster-mode"
    ],
    "100": [
      "Running Task Engine in a clustered environment (Task Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=environment-running-task-engine-in-clustered"
    ],
    "101": [
      "Task Assignments, Events, and Rules (Task Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=overview-task-assignments-events-rules"
    ],
    "102": [
      "Administering Task Types with Date/Time Events (Task Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=types-administering-task-datetime-events"
    ],
    "103": [
      "About Task Type Rules and Events (Task Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=types-about-task-type-rules-events"
    ],
    "104": [
      "Specifying Correlations (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=processing-specifying-correlations"
    ],
    "105": [
      "Working with Data Models and Parameters (Business Rules 11.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/11.1.0?topic=help-working-data-models-parameters"
    ],
    "106": [
      "Synchronizing a Data Model with the Underlying IS Document Type (Business Rules 11.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/11.1.0?topic=parameters-synchronizing-data-model-underlying-is-document-type"
    ],
    "107": [
      "Working with Event Rules (Business Rules 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/12.1.0?topic=webmethods-working-event-rules"
    ],
    "109": [
      "Local Rule Testing Overview (Business Rules 11.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/11.1.0?topic=help-local-rule-testing-overview"
    ],
    "110": [
      "Testing a Decision Table Locally (Business Rules 11.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/11.1.0?topic=overview-testing-decision-table-locally"
    ],
    "111": [
      "Creating a Launch Configuration for Local Testing (Business Rules 11.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/11.1.0?topic=overview-creating-launch-configuration-local-testing"
    ],
    "112": [
      "Technical Details for Preconfigured Data Provider Services (Business Rules 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/12.1.0?topic=reference-technical-details-preconfigured-data-provider-services"
    ],
    "113": [
      "Technical Details for Preconfigured Verification Services (Business Rules 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/12.1.0?topic=reference-technical-details-preconfigured-verification-services"
    ],
    "114": [
      "Using CSV Import (Business Rules 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/12.1.0?topic=webmethods-using-csv-import"
    ],
    "115": [
      "POST …/businessrules/projects/invoke (Business Rules 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/12.1.0?topic=server-post-hostportrestv2pubbusinessrulesrestapiapibusinessrulesprojectsinvoke"
    ],
    "116": [
      "pub.businessrules.client:invoke (Business Rules 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/12.1.0?topic=services-pubbusinessrulesclientinvoke"
    ],
    "117": [
      "Writing Business Rules Auditing Information to the Database (Business Rules 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/12.1.0?topic=auditing-writing-business-rules-information-database"
    ],
    "118": [
      "Summary of Business Rules Auditing Information (Business Rules 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wbr/12.1.0?topic=auditing-summary-business-rules-information"
    ],
    "119": [
      "Code Engine limits and quotas (IBM Cloud docs)",
      "https://cloud.ibm.com/docs/codeengine?topic=codeengine-limits"
    ],
    "120": [
      "Updating your app (Code Engine documentation source)",
      "https://github.com/ibm-cloud-docs/codeengine/blob/master/appdeploy-update.md"
    ],
    "121": [
      "IBM ODM containers: supported Kubernetes platforms (IBM support)",
      "https://www.ibm.com/support/pages/node/5691956"
    ],
    "122": [
      "Deploying a Decision Optimization model (watsonx.ai)",
      "https://dataplatform.cloud.ibm.com/docs/content/DO/WML_Deployment/ModelDeploymentTaskCloud.html?context=wx"
    ],
    "123": [
      "Managing hardware specifications for deployments (watsonx.ai)",
      "https://www.ibm.com/docs/en/DSXDOC/wsj/analyze-data/ml-hardware-configs.html"
    ],
    "124": [
      "Decision Optimization notebooks: Community Edition limits",
      "https://www.ibm.com/docs/en/DSXDOC/DO/DODS_Introduction/DONotebooks.html"
    ],
    "125": [
      "IBM ILOG CPLEX Optimization Studio editions",
      "https://www.ibm.com/products/ilog-cplex-optimization-studio"
    ],
    "126": [
      "Task Status and Life Cycle (Task Engine 10.15)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/10.15.0?topic=overview-task-status-life-cycle"
    ],
    "127": [
      "TaskInfo: priority and expireDate (Task Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=api-taskinfo"
    ],
    "128": [
      "About task voting (Task Engine 10.15)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/10.15.0?topic=overview-about-task-voting"
    ],
    "129": [
      "About Voting Strategies (Task Engine 10.15)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/10.15.0?topic=tasks-about-task-voting-strategies"
    ],
    "130": [
      "Configuring Task Assignment with a Decision Table (Task Engine 10.15)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/10.15.0?topic=assignment-configuring-task-decision-table"
    ],
    "131": [
      "About Joins (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=processing-about-joins"
    ],
    "132": [
      "How Incomplete Transitions Affect Join Steps and Gateways (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=processing-how-incomplete-transitions-affect-join-steps-gateways"
    ],
    "133": [
      "About Join Timeouts (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=processing-about-join-timeouts"
    ],
    "134": [
      "About Process and Step Timeouts (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=processing-about-process-step-timeouts"
    ],
    "135": [
      "About Transition Types (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=processing-about-transition-types"
    ],
    "136": [
      "About Interrupting Behavior for Boundary Intermediate Events (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=steps-about-interrupting-behavior-boundary-intermediate-events"
    ],
    "137": [
      "Call Activity Concepts (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=processing-call-activity-concepts"
    ],
    "138": [
      "About Subprocess Types (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=processing-about-subprocess-types"
    ],
    "139": [
      "Basic Event Properties (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=steps-basic-event-properties"
    ],
    "140": [
      "About process model logging levels (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=logging-about-process-model-levels"
    ],
    "141": [
      "System requirements for IBM webMethods products (Installer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=system-requirements-webmethods-products"
    ],
    "142": [
      "About IBM webMethods Update Manager (Installer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=help-about-webmethods-update-manager"
    ],
    "143": [
      "Update Manager requirements (Update Manager 12.0)",
      "https://www.ibm.com/docs/en/sum/12.0.0?topic=manager-requirements"
    ],
    "144": [
      "Connecting to Passport Advantage Online (Update Manager 12.0)",
      "https://www.ibm.com/docs/en/sum/12.0.0?topic=updates-connecting-passport-advantage-online"
    ],
    "145": [
      "How to download webMethods software (IBM Support)",
      "https://www.ibm.com/support/pages/how-download-webmethods-software"
    ],
    "146": [
      "Installing fixes from an image (Update Manager 12.0)",
      "https://www.ibm.com/docs/en/sum/12.0.0?topic=updates-installing-fixes-from-image"
    ],
    "147": [
      "Creating an inventory (Update Manager 12.0)",
      "https://www.ibm.com/docs/en/sum/12.0.0?topic=inventory-creating"
    ],
    "148": [
      "Before installing fixes (Update Manager 12.0)",
      "https://www.ibm.com/docs/en/sum/12.0.0?topic=updates-before-installing-fixes"
    ],
    "149": [
      "Installing fixes from Passport Advantage Online (Update Manager 12.0)",
      "https://www.ibm.com/docs/en/sum/12.0.0?topic=updates-installing-fixes-from-passport-advantage-online"
    ],
    "150": [
      "Deleting fix backups (Update Manager 12.0)",
      "https://www.ibm.com/docs/en/sum/12.0.0?topic=updates-deleting-fix-backups"
    ],
    "151": [
      "Installing fixes for webMethods and Software AG products (Update Manager 12.0)",
      "https://www.ibm.com/docs/en/sum/12.0.0?topic=manager-installing-fixes-webmethods-software-ag-products"
    ],
    "152": [
      "Security bulletin for Integration Server, with the note on affected versions (IBM Support)",
      "https://www.ibm.com/support/pages/node/7296466"
    ],
    "154": [
      "Managing directory services (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=configuration-managing-directory-services"
    ],
    "155": [
      "Configuring an external LDAP, ADSI or ADAM directory service (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=services-configuring-external-ldap-adsi-adam-directory-service"
    ],
    "156": [
      "Configuring an external database directory service (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=services-configuring-external-database-directory-service"
    ],
    "157": [
      "About roles in My webMethods Server (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=webmethods-about-roles-in-my-server"
    ],
    "158": [
      "Configuring My webMethods Server single sign-on (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=security-configuring-my-webmethods-server-single-sign"
    ],
    "159": [
      "Single sign-on with a third-party identity provider (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=cmwsss-configuring-single-sign-using-third-party-identity-provider"
    ],
    "160": [
      "Configuring Kerberos authentication (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=security-configuring-kerberos-authentication"
    ],
    "161": [
      "My webMethods Server and multi-factor authentication (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=configuration-my-webmethods-server-multi-factor-authentication"
    ],
    "162": [
      "Using password complexity policies (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=security-using-password-complexity-policies"
    ],
    "163": [
      "Managing access privileges and functional privileges (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=permissions-managing-access-privileges-functional-privileges"
    ],
    "164": [
      "Configuring access to Monitor pages, actions and data (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=monitor-configuring-access-pages-actions-data"
    ],
    "165": [
      "Adding My webMethods Users to the Monitor ACLs (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=management-adding-my-webmethods-users-monitor-acls"
    ],
    "166": [
      "Configuring task permissions (Task Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=tasks-configuring-task-permissions"
    ],
    "167": [
      "Configuring the WmTaskClient package (Task Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=environment-configuring-wmtaskclient-package"
    ],
    "168": [
      "Enabling FIPS 140-3 mode (Integration Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=server-enabling-fips-140-3-mode"
    ],
    "169": [
      "FIPS 140-3 compliance in Integration Server (Integration Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=guide-fips-140-3-compliance-in-integration-server"
    ],
    "170": [
      "Creating and customizing Docker images for My webMethods Server installations (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=umwsd-creating-customizing-docker-images-my-webmethods-server-installations"
    ],
    "171": [
      "Considerations when working with My webMethods Server containers (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=docker-considerations-when-working-my-webmethods-server-containers"
    ],
    "172": [
      "Running My webMethods Server in Docker containers (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=docker-running-my-webmethods-server-in-containers"
    ],
    "173": [
      "Considerations when building a Docker image for a My webMethods Server instance (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=ccdimwsi-considerations-when-building-docker-image-my-webmethods-server-instance"
    ],
    "174": [
      "Environment variables that My webMethods Server containers support (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=amwsev-environment-variables-that-my-webmethods-server-containers-support"
    ],
    "175": [
      "Managing assets and data in My webMethods Server containers (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=rcmwsc-managing-assets-data-in-my-webmethods-server-containers"
    ],
    "176": [
      "Monitoring My webMethods Server containers (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=docker-monitoring-my-webmethods-server-containers"
    ],
    "177": [
      "Running Task Engine with Docker (Task Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=environment-running-task-engine-docker"
    ],
    "178": [
      "Configuring Task Client in Integration Server or Microservices Runtime containers (Task Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=cwp-configuring-task-client-in-integration-server-microservices-runtime-containers"
    ],
    "179": [
      "Metadata deployment in a Docker environment (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=processes-metadata-deployment-in-docker-environment"
    ],
    "180": [
      "Metadata deployment and process activation (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=processes-metadata-deployment-process-activation"
    ],
    "181": [
      "Clustering My webMethods Server containers (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=docker-clustering-my-webmethods-server-containers"
    ],
    "182": [
      "Using Integration Server with Docker (Integration Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=guide-using-integration-server-docker"
    ],
    "183": [
      "Microservices Runtime vs Integration Server: no license keys in 12.1 (Integration Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=guide-microservices-runtime-vs-integration-server"
    ],
    "184": [
      "How a My webMethods Server cluster works (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=clustering-how-my-webmethods-server-cluster-works"
    ],
    "185": [
      "The Front End URL (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=works-front-end-url"
    ],
    "186": [
      "High availability in a My webMethods Server cluster (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=works-high-availability-in-my-webmethods-server-cluster"
    ],
    "187": [
      "Considerations when building a My webMethods Server cluster (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=clustering-considerations-when-building-my-webmethods-server-cluster"
    ],
    "188": [
      "Cluster roles (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=works-cluster-roles"
    ],
    "189": [
      "Component deployment in a My webMethods Server cluster (My webMethods Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=works-component-deployment-in-my-webmethods-server-cluster"
    ],
    "190": [
      "Configuring Process Engine settings (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=engine-configuring-process-settings"
    ],
    "191": [
      "Special considerations in clustered operation (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=concepts-special-considerations-in-clustered-operation"
    ],
    "192": [
      "About Process Engine and JMS connection aliases (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=items-about-process-engine-jms-connection-aliases"
    ],
    "193": [
      "Universal Messaging cluster overview (Universal Messaging 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-universal-messaging/12.1.0?topic=concepts-universal-messaging-cluster-overview"
    ],
    "194": [
      "My webMethods Server database components (Installer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=requirements-my-webmethods-server-database-components"
    ],
    "195": [
      "Prepare database components for migration (Installer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=components-prepare-database-migration"
    ],
    "197": [
      "Backup and recovery (Universal Messaging 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-universal-messaging/12.1.0?topic=guide-backup-recovery"
    ],
    "198": [
      "Same installation directory, hosts and ports; live database (Installer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=scenarios-same-installation-directory-hosts-ports-live-database"
    ],
    "199": [
      "Supported upgrade paths for IBM products on premises (Installer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=supported-upgrade-paths-products-premises"
    ],
    "200": [
      "About Process Instance Statuses (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=instance-about-process-statuses"
    ],
    "201": [
      "Updating a Process Instance to a New Model Version (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=monitoring-updating-process-instance-new-model-version"
    ],
    "202": [
      "About Process Instance Step Statuses (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=step-about-process-instance-statuses"
    ],
    "203": [
      "Enabling and Disabling Process Instance Diagnostic Logging (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=logging-enabling-disabling-process-instance-diagnostic"
    ],
    "204": [
      "Viewing a Process Instance Diagnostic Logging File (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=logging-viewing-process-instance-diagnostic-file"
    ],
    "205": [
      "Improving Process Logging Performance (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=logging-improving-process-performance"
    ],
    "206": [
      "Requirements for Submitting Process Instances (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=steps-requirements-submitting-process-instances"
    ],
    "207": [
      "Enabling Your System to Resubmit Processes (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=steps-enabling-your-system-resubmit-processes"
    ],
    "208": [
      "Enabling and Disabling a Step for Resubmission (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=models-enabling-disabling-step-resubmission"
    ],
    "209": [
      "Resubmittal Behavior in the Run Time (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=steps-resubmittal-behavior-in-run-time"
    ],
    "210": [
      "Unhandled Exception (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=cases-unhandled-exception"
    ],
    "211": [
      "Handled Exceptions (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=cases-handled-exceptions"
    ],
    "212": [
      "Steps Enabled for Resubmission (Monitor 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=cases-steps-enabled-resubmission"
    ],
    "213": [
      "Configure Products, Update Host Names, Adjust Assets for Release Changes, Re-enable Auto-Startup (Installer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=uwi-configure-products-update-host-names-adjust-assets-release-changes-re-enable-auto-startup"
    ],
    "214": [
      "Initialize an IBM My webMethods Server Instance (Installer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=upgrade-initialize-my-webmethods-server-instance"
    ],
    "215": [
      "Complete the Business Rules Upgrade (Installer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=server-complete-business-rules-upgrade"
    ],
    "216": [
      "Switch from Clone Migrated Database to Live Migrated Database (Installer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=cmwsu-switch-from-clone-migrated-database-live-migrated-database"
    ],
    "217": [
      "Check Java Service Wrapper #include Directives (Installer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=upgrade-check-java-service-wrapper-include-directives"
    ],
    "218": [
      "Limitations when Upgrading to My webMethods Server version 12.1 (Installer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=mmws-limitations-when-upgrading-my-webmethods-server-version-121"
    ],
    "219": [
      "Instances, Configurations, Data, and Assets that Can be Migrated (Installer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=mmws-instances-configurations-data-assets-that-can-be-migrated"
    ],
    "220": [
      "Cluster Upgrade Guidelines (Installer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=server-cluster-upgrade-guidelines"
    ],
    "221": [
      "About the Process Engine Storage Cleaner (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=concepts-about-process-engine-storage-cleaner"
    ],
    "222": [
      "Disabling/Enabling the Process Engine Storage Cleaner (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=engine-disablingenabling-process-storage-cleaner"
    ],
    "223": [
      "Viewing the Process Engine Dashboard (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=engine-viewing-process-dashboard"
    ],
    "224": [
      "Additional Information About Dashboard Status (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=engine-additional-information-about-dashboard-status"
    ],
    "225": [
      "Requirements for Using the Duplicate Event Detection Feature (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=engine-requirements-using-duplicate-event-detection-feature"
    ],
    "226": [
      "How Duplicate Detection Works (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=engine-how-duplicate-detection-works"
    ],
    "227": [
      "pub.prt.audit.truncateProcessAtRest (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=services-pubprtaudittruncateprocessatrest"
    ],
    "228": [
      "Building Java Services (Integration Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=guide-building-java-services"
    ],
    "229": [
      "Building Java Services in Your Own IDE (Integration Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=guide-building-java-services-in-your-own-ide"
    ],
    "230": [
      "Integration Server Java API Reference (12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=integration-server-java-api-reference"
    ],
    "231": [
      "Data Types (Integration Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=guide-data-types"
    ],
    "232": [
      "Advanced Service Task Properties (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=steps-advanced-service-task-properties"
    ],
    "233": [
      "About Inputs and Outputs (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=outputs-about-inputs"
    ],
    "234": [
      "Handling Process and Step Errors (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=processing-handling-process-step-errors"
    ],
    "235": [
      "Summary of Elements in the WmPRT pub Folder (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=services-summary-elements-in-wmprtpub-folder"
    ],
    "236": [
      "pub.prt.jms:send (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=pes-pubprtjmssend"
    ],
    "237": [
      "pub.prt.correlate:lookupCorrelation (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=pes-pubprtcorrelatelookupcorrelation"
    ],
    "238": [
      "pub.prt.log:logCustomID (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=pes-pubprtloglogcustomid"
    ],
    "239": [
      "pub.prt.admin:changeProcessStatus (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=pes-pubprtadminchangeprocessstatus"
    ],
    "240": [
      "Submitting and Receiving XML Documents (Designer 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-designer/12.1.0?topic=help-submitting-receiving-xml-documents"
    ],
    "242": [
      "Using the Task Engine RESTful Web Services in My webMethods Server (Task Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=wteasr-using-task-engine-restful-web-services-in-my-webmethods-server"
    ],
    "243": [
      "POST a New Task Instance (Task Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=server-post-new-task-instance"
    ],
    "244": [
      "GET Task Instance Information (Task Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=uterwsimws-get-task-instance-information"
    ],
    "245": [
      "pub.task.taskclient:queueTask (Task Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=services-pubtasktaskclientqueuetask"
    ],
    "246": [
      "pub.task.taskclient:searchTasks (Task Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=services-pubtasktaskclientsearchtasks"
    ],
    "247": [
      "pub.task.taskclient:updateTask (Task Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wte/12.1.0?topic=services-pubtasktaskclientupdatetask"
    ],
    "248": [
      "Types of Audit Logs (Integration Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=guide-types-audit-logs"
    ],
    "249": [
      "Working with JMS Connection Aliases (Integration Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=messaging-working-jms-connection-aliases"
    ],
    "250": [
      "JMS Client Development Guide (Integration Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=jms-client-development-guide"
    ],
    "251": [
      "Configuring a JMS-Triggered Process (Process Engine 12.1)",
      "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=processes-configuring-jms-triggered-process"
    ],
    "252": [
      "Added, Removed, Deprecated, or Changed Built-In Services (Integration Server 12.1)",
      "https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=readme-added-removed-deprecated-changed-built-in-services"
    ]
  }
};

// Resolve bilingual fields for the active language. Fact rows keep id, sources and reviewed.
(function () {
  const lang = window.LANG === "zh" ? "zh" : "en";
  const pick = (v) => (v && typeof v === "object" && ("en" in v || "zh" in v))
    ? (lang === "zh" && v.zh != null ? v.zh : v.en)
    : v;
  const K = window.KNOWLEDGE;
  K.family = K.family.map((row) => Array.isArray(row) ? row : [pick(row.name), pick(row.role)]);
  K.topics.forEach((t) => {
    if (typeof t.title === "string") return;
    t.title = pick(t.title);
    t.summary = pick(t.summary);
    t.practice = pick(t.practice);
    if (Array.isArray(t.examples)) {
      t.examples = t.examples.map((ex) => ({
        title: pick(ex.title),
        note: pick(ex.note),
        code: ex.code
      }));
    }
    t.facts = t.facts.map((f) => {
      if (typeof f === "string") return { id: t.id + ".?", text: f, sources: t.sources || [], reviewed: t.reviewed || "" };
      return {
        id: f.id,
        text: pick(f),
        sources: Array.isArray(f.sources) ? f.sources : (t.sources || []),
        reviewed: f.reviewed || t.reviewed || ""
      };
    });
  });
})();

// Merge new glossary terms and quiz questions into the main course so every view uses them.
(function () {
  const A = window.ACADEMY, K = window.KNOWLEDGE;
  if (!A || !K) return;
  const terms = new Set(A.glossary.map((g) => g[0].toLowerCase()));
  K.glossary.forEach((g) => { if (!terms.has(g[0].toLowerCase())) { A.glossary.push(g); terms.add(g[0].toLowerCase()); } });
  A.glossary.sort((a, b) => a[0].localeCompare(b[0]));
  A.quiz.push(...K.quiz);
  const have = new Set(A.sources.map((s) => s[1]));
  Object.values(K.sources).forEach((s) => { if (!have.has(s[1])) { A.sources.push(s); have.add(s[1]); } });
})();
