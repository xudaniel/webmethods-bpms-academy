// Scenario track data (scenarios.html): "Solve real problems".
// Bilingual { en, zh } fields; product names and menu paths stay English.
// Every cited claim points at a public IBM page in `sources`, or is listed under unverified.
// Scenarios reuse knowledge-base topics and the upgrade planner instead of copying long fact lists.
(function () {
  const M = "https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=";
  const PE = "https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=";
  const IS = "https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=";
  const INST = "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=";
  const MWS = "https://www.ibm.com/docs/en/webmethods-integration/wm-my-webmethods-server/12.1.0?topic=";

  window.SCENARIOS = {
    checked: "2026-11-30",
    sources: {
      life: ["webMethods support lifecycle (IBM Support)", "https://www.ibm.com/support/pages/node/7180543"],
      paths: ["Supported Upgrade Paths for IBM Products On Premises (Installer 12.1)", INST + "supported-upgrade-paths-products-premises"],
      covered: ["Upgrades Covered in This Guide (Installer 12.1)", INST + "upgrade-upgrades-covered-in-this-guide"],
      general: ["General Upgrade Procedure Requirements (Installer 12.1)", INST + "upgrade-general-procedure-requirements"],
      qos: ["Quality of service settings (Process Engine 12.1)", PE + "service-setting-quality-process"],
      tune: ["Tuning Process Engine performance and quality of service (Process Engine 12.1)", PE + "concepts-tuning-process-engine-performance-quality-service"],
      loglvl: ["About process model logging levels (Monitor 12.1)", M + "logging-about-process-model-levels"],
      statuses: ["About Process Instance Statuses (Monitor 12.1)", M + "instance-about-process-statuses"],
      resub: ["About Resubmitting Process Instances and Process Steps (Monitor 12.1)", M + "monitoring-about-resubmitting-process-instances-process-steps"],
      priv: ["Granting users the ability to perform Monitor actions (Monitor 12.1)", M + "monitor-granting-users-ability-perform-actions"],
      instances: ["Working with the Process Instances page (Monitor 12.1)", M + "monitoring-working-process-instances-page"],
      cluster: ["About the Process Engine and Clustered Operation (Process Engine 12.1)", PE + "items-about-process-engine-clustered-operation"],
      iscluster: ["Operating Process Engine in an Integration Server cluster (Process Engine 12.1)", PE + "items-operating-process-engine-in-integration-server-cluster"],
      extcluster: ["Operating Process Engine in an external cluster (Process Engine 12.1)", PE + "items-operating-process-engine-in-external-cluster"],
      docker: ["Using Integration Server with Docker (Integration Server 12.1)", IS + "guide-using-integration-server-docker"],
      mwsdocker: ["Creating and customizing Docker images for My webMethods Server installations (12.1)", MWS + "umwsd-creating-customizing-docker-images-my-webmethods-server-installations"],
      enable: ["pub.monitor.process.modelControl:changeModelEnabled (Monitor 12.1)", M + "folder-pubmonitorprocessmodelcontrolchangemodelenabled"],
      helm: ["Process Engine example (IBM webMethods Helm charts)", "https://github.com/IBM/webmethods-helm-charts/blob/main/microservicesruntime/examples/process-engine/README.md"]
    },

    scenarios: [
      {
        id: "upgrade-1015",
        audience: ["ops", "dev"],
        title: { en: "Upgrade from 10.15 to 12.1", zh: "从 10.15 升级到 12.1" },
        symptom: {
          en: "Support for webMethods 10.15 ends on 31 Oct 2027. You need a plan that follows IBM's supported paths, not a guess.",
          zh: "webMethods 10.15 的支持在 2027 年 10 月 31 日结束。你需要一份跟 IBM 支持路径一致的计划，而不是猜测。"
        },
        goal: {
          en: "Know which releases can go directly to 12.1, what the upgrade guide covers, and where this academy already has a planner and cited facts.",
          zh: "弄清哪些版本可以直接升到 12.1、升级指南覆盖什么，以及本学院里规划器和带出处的事实已经写在哪里。"
        },
        steps: [
          {
            title: { en: "Read the clock", zh: "先看截止日" },
            body: {
              en: "IBM's lifecycle page lists 10.15 end of support on 31 Oct 2027, with paid extended support after that. BPM 12.1 uses Support Cycle-5 (5+1+3).",
              zh: "IBM 的生命周期页面写明 10.15 在 2027 年 10 月 31 日支持结束，之后是付费延长支持。BPM 12.1 使用 Support Cycle-5（5+1+3）。"
            },
            src: ["life"]
          },
          {
            title: { en: "Check the supported path table", zh: "核对支持的升级路径表" },
            body: {
              en: "Installer 12.1 gives 10.1 to 11.1 (including 10.15) a direct upgrade to 12.1. Releases 9.9, 9.10 and 9.12 go directly only to 10.15. IBM does not test or support a path the table does not mark Yes.",
              zh: "Installer 12.1 写明：10.1 到 11.1（含 10.15）可以直接升到 12.1。9.9、9.10、9.12 只能直接升到 10.15。表里没有标 Yes 的路径，IBM 不测试也不支持。"
            },
            src: ["paths"]
          },
          {
            title: { en: "Follow the guide order", zh: "按指南顺序做" },
            body: {
              en: "The 12.1 upgrade guide covers upgrades from 9.9 or later to 12.1. It says to perform the tasks in the exact order presented, or you risk corrupting the installation and data.",
              zh: "12.1 升级指南覆盖从 9.9 或更高版本升到 12.1。它要求严格按给出的顺序执行，否则有损坏安装和数据的风险。"
            },
            src: ["covered", "general"]
          },
          {
            title: { en: "Use the academy planner, do not copy it by hand", zh: "用学院的升级规划，不要手抄" },
            body: {
              en: "Open the Upgrade planner for the countdown, readiness ticks and the 15 steps from the official guide. Then read the knowledge topics Upgrading from 10.15 and What changes for BPM from 10.15 to 12.1.",
              zh: "打开「升级规划」看倒计时、就绪勾选和官方指南里的 15 步。然后再读知识库主题「从 10.15 升级」和「从 10.15 到 12.1，BPM 改了什么」。"
            },
            src: ["paths"],
            links: [
              { href: "upgrade.html", en: "Upgrade planner", zh: "升级规划" },
              { href: "index.html#kb-upgrade", en: "KB: Upgrading from 10.15", zh: "知识库：从 10.15 升级" },
              { href: "index.html#kb-bpm-1015-to-121", en: "KB: What changes for BPM", zh: "知识库：BPM 改了什么" }
            ]
          }
        ],
        decisions: [
          {
            q: { en: "Same machine or new machines?", zh: "同一台机器还是新机器？" },
            a: {
              en: "The planner's readiness check cites Installer pages for both cases (WM_HOME, Manual services, ZIP-mws, Resubmit to local IS). Tick the matching item there.",
              zh: "规划器的就绪检查对两种情况都引用了 Installer 页面（WM_HOME、Manual 服务、ZIP-mws、Resubmit to local IS）。在那里勾对应项。"
            },
            src: ["general"]
          },
          {
            q: { en: "Must in-flight instances finish on 10.15?", zh: "进行中的实例必须在 10.15 上跑完吗？" },
            a: {
              en: "If you want to finish or resubmit instances in the new install, migrate ProcessEngine and ProcessAudit. Details and caveats are in the knowledge topic, not reinvented here.",
              zh: "若要在新安装里跑完或重新提交实例，需迁移 ProcessEngine 和 ProcessAudit。细节与注意点在知识库主题里，这里不另编。"
            },
            src: ["covered"]
          }
        ],
        mistakes: [
          {
            en: "Jumping from 9.x straight to 12.1 when the table only allows 10.15.",
            zh: "在路径表只允许升到 10.15 时，从 9.x 直跳 12.1。"
          },
          {
            en: "Starting new products before the guide says so on a shared machine (database corruption risk).",
            zh: "在共享机器上、指南未允许时就启动新产品（有数据库损坏风险）。"
          }
        ],
        check: [
          {
            q: { en: "Which releases can upgrade directly to 12.1 according to the Installer 12.1 path table?", zh: "按 Installer 12.1 路径表，哪些版本可以直接升到 12.1？" },
            a: [
              { en: "Only 12.0", zh: "只有 12.0" },
              { en: "10.1 to 11.1, including 10.15", zh: "10.1 到 11.1，包括 10.15" },
              { en: "Any 9.x release", zh: "任意 9.x" },
              { en: "Only SaaS tenants", zh: "只有 SaaS 租户" }
            ],
            c: 1,
            e: {
              en: "The table gives 10.1–11.1 (10.15 included) a direct path to 12.1; 9.9/9.10/9.12 go only to 10.15.",
              zh: "表里 10.1–11.1（含 10.15）可直达 12.1；9.9/9.10/9.12 只能到 10.15。"
            }
          }
        ],
        stack: {
          en: "The Run it for real stack is a greenfield 12.1 laptop engine, not an in-place upgrade. Use it to practise a clean 12.1 Process Engine after you have planned the upgrade. It does not migrate a 10.15 estate.",
          zh: "「在真引擎上跑」是全新的 12.1 笔记本引擎，不是原地升级。规划好升级后，可用它练习干净的 12.1 Process Engine。它不会迁移 10.15 环境。",
          href: "run.html",
          needs: {
            en: "Not in that stack: migrating live 10.15 databases, My webMethods Server, Task Engine, Business Rules or Command Central.",
            zh: "那套栈里没有：迁移线上 10.15 数据库、My webMethods Server、Task Engine、Business Rules 或 Command Central。"
          }
        },
        kb: ["upgrade", "bpm-1015-to-121"]
      },

      {
        id: "without-mws",
        audience: ["dev", "ops"],
        title: { en: "Living without My webMethods Server (what docs confirm)", zh: "没有 My webMethods Server 时（文档确认的部分）" },
        symptom: {
          en: "You want a smaller 12.x footprint, or the helm Process Engine example marks My webMethods Server as optional, and you need to know what that actually removes.",
          zh: "你想缩小 12.x 足迹，或 helm 的 Process Engine 示例把 My webMethods Server 标为可选，需要弄清那到底拿掉了什么。"
        },
        goal: {
          en: "Separate what public pages confirm you can run without MWS from what still needs MWS or is not verified on the academy stack.",
          zh: "分清公开页面确认可以不靠 MWS 跑的部分，以及仍然需要 MWS、或在本学院栈上未核实的部分。"
        },
        steps: [
          {
            title: { en: "What the helm example says", zh: "helm 示例怎么说" },
            body: {
              en: "IBM's published Process Engine helm example treats My webMethods Server as optional. The academy Run it for real track follows that minimal MSR + WmPRT + Universal Messaging + PostgreSQL shape.",
              zh: "IBM 公开的 Process Engine helm 示例把 My webMethods Server 标为可选。学院「在真引擎上跑」跟的就是最小的 MSR + WmPRT + Universal Messaging + PostgreSQL 形态。"
            },
            src: ["helm"],
            links: [{ href: "run.html", en: "Run it for real", zh: "在真引擎上跑" }]
          },
          {
            title: { en: "What you still need MWS for", zh: "哪些事仍然需要 MWS" },
            body: {
              en: "Monitor's Process Instances UI is reached in My webMethods (Navigate > Applications > Monitoring). Human tasks use the Task Engine on My webMethods Server. There is no pulled MWS image in the 12.1 Docker pages; you build one from your own installation with mws-docker.sh.",
              zh: "Monitor 的流程实例界面在 My webMethods 里打开（Navigate > Applications > Monitoring）。人工任务用的是 My webMethods Server 上的 Task Engine。12.1 Docker 页面没有可直接拉取的 MWS 镜像；要用 mws-docker.sh 从自己的安装构建。"
            },
            src: ["instances", "mwsdocker", "priv"]
          },
          {
            title: { en: "Enabling a model without the MWS page", zh: "不靠 MWS 页面启用模型" },
            body: {
              en: "IBM documents enabling a version during Designer build and upload, and the Monitor service pub.monitor.process.modelControl:changeModelEnabled. The academy has not run either route on the laptop stack without MWS — marked not verified below.",
              zh: "IBM 文档写了在 Designer 构建上传时启用版本，以及 Monitor 服务 pub.monitor.process.modelControl:changeModelEnabled。学院未在无 MWS 的笔记本栈上跑过这两条——见下方「未核实」。"
            },
            src: ["enable", "helm"]
          },
          {
            title: { en: "Containers for MWS when you do need it", zh: "真需要 MWS 时的容器做法" },
            body: {
              en: "Certified images exist for Integration Server, Microservices Runtime and Universal Messaging. For MWS (and Task Engine on it), IBM's pages say you build the image yourself from a fully configured single-instance installation.",
              zh: "Integration Server、Microservices Runtime 和 Universal Messaging 有认证镜像。对 MWS（及其上的 Task Engine），IBM 页面要求你从配置完整的单实例安装自己构建镜像。"
            },
            src: ["docker", "mwsdocker"],
            links: [{ href: "index.html#kb-containers", en: "KB: Containers", zh: "知识库：容器" }]
          }
        ],
        decisions: [
          {
            q: { en: "Do your processes have user tasks?", zh: "流程里有人工任务吗？" },
            a: {
              en: "If yes, you need a Task Engine on My webMethods Server (or the Integration Server Task Engine pattern with a separate MWS/Business Console node — see the cluster knowledge topic). The minimal Run it for real stack does not include that.",
              zh: "若有，需要 My webMethods Server 上的 Task Engine（或 Integration Server 上的 Task Engine 模式并另配 MWS/Business Console——见集群知识主题）。最小的「在真引擎上跑」栈不包含这些。"
            },
            src: ["cluster"]
          },
          {
            q: { en: "Do operators use the Monitor UI?", zh: "运维用 Monitor 界面吗？" },
            a: {
              en: "The documented Process Instances path is in My webMethods. Without MWS you lose that UI unless you use other documented APIs/services — which this academy has not verified on the laptop stack.",
              zh: "文档里的 Process Instances 路径在 My webMethods。没有 MWS 就没有该界面，除非使用其他有文档的 API/服务——学院未在笔记本栈上核实。"
            },
            src: ["instances"]
          }
        ],
        mistakes: [
          {
            en: "Assuming the certified 12.1 MSR image already includes WmPRT and MWS — the Process Engine image is one you build; MWS is separate.",
            zh: "以为认证的 12.1 MSR 镜像已含 WmPRT 和 MWS——Process Engine 镜像要自建；MWS 是另一回事。"
          },
          {
            en: "Inventing a “replacement product” for My Inbox. Public pages used here do not name one for the academy stack.",
            zh: "给 My Inbox「发明」替代产品。这里用到的公开页面没有为学院这套栈点名替代品。"
          }
        ],
        check: [
          {
            q: { en: "According to IBM's 12.1 MWS Docker pages, how do you get a My webMethods Server container image?", zh: "按 IBM 12.1 MWS Docker 页面，怎样得到 My webMethods Server 容器镜像？" },
            a: [
              { en: "Pull ibm-webmethods-mws:12.1 from cp.icr.io", zh: "从 cp.icr.io 拉取 ibm-webmethods-mws:12.1" },
              { en: "Build it yourself with mws-docker.sh from a configured installation", zh: "用 mws-docker.sh 从配置好的安装自己构建" },
              { en: "It is included inside the MSR certified image", zh: "已包含在 MSR 认证镜像里" },
              { en: "Only Helm can create it", zh: "只有 Helm 能创建" }
            ],
            c: 1,
            e: {
              en: "The pages describe mws-docker.sh generating Dockerfiles/images from your installation; they do not publish a pulled MWS tag in those topics.",
              zh: "页面描述用 mws-docker.sh 从安装生成 Dockerfile/镜像；那些主题没有发布可拉取的 MWS 标签。"
            }
          }
        ],
        stack: {
          en: "Run it for real matches the optional-MWS helm shape: you can start PE + UM + PostgreSQL. You cannot practise My Inbox, Monitor UI or Task Engine there.",
          zh: "「在真引擎上跑」符合 helm 可选 MWS 的形态：可以启动 PE + UM + PostgreSQL。不能在那里练 My Inbox、Monitor 界面或 Task Engine。",
          href: "run.html",
          needs: {
            en: "Needs components not in that stack: My webMethods Server, Task Engine, Monitor UI privileges, Business Rules analyst UI.",
            zh: "需要不在该栈中的组件：My webMethods Server、Task Engine、Monitor 界面权限、Business Rules 分析师界面。"
          }
        },
        unverified: [
          {
            en: "Whether changeModelEnabled works with no My webMethods Server configured.",
            zh: "未配置 My webMethods Server 时，changeModelEnabled 是否可用。"
          },
          {
            en: "A complete command-line-only operations path that replaces every Monitor UI action.",
            zh: "能否用纯命令行完整替代 Monitor 界面上的每一个操作。"
          }
        ],
        kb: ["containers", "cluster", "monitor"]
      },

      {
        id: "stuck-resubmit",
        audience: ["ops", "dev"],
        title: { en: "A process instance is stuck or failed", zh: "流程实例卡住或失败" },
        symptom: {
          en: "An instance shows Failed, Failed (Escalated), Suspended or seems stuck; you need a documented path to diagnose and, when allowed, resubmit.",
          zh: "实例显示 Failed、Failed (Escalated)、Suspended 或看起来卡住；需要有文档依据的诊断路径，并在允许时重新提交。"
        },
        goal: {
          en: "Use Monitor statuses and Resubmit Closest / Earliest as IBM documents them, and know which privileges and stack pieces you need.",
          zh: "按 IBM 文档使用 Monitor 状态与 Resubmit Closest / Earliest，并知道需要哪些权限和栈组件。"
        },
        steps: [
          {
            title: { en: "Find the instance", zh: "找到实例" },
            body: {
              en: "In My webMethods: Navigate > Applications > Monitoring > Business > Process Instances. Use search for status and time window. Resubmit controls appear when an Integration Server is available.",
              zh: "在 My webMethods：Navigate > Applications > Monitoring > Business > Process Instances。按状态和时间窗搜索。有可用的 Integration Server 时才会出现重新提交控件。"
            },
            src: ["instances", "resub"]
          },
          {
            title: { en: "Read the status", zh: "读状态" },
            body: {
              en: "Failed: stopped with errors or missing tracking information. Failed (Escalated): the parent took control — you cannot resubmit because the parent is no longer waiting. Suspended: can be resumed; resubmitting a step resumes then resubmits.",
              zh: "Failed：因错误停止或缺少跟踪信息。Failed (Escalated)：父流程已接管——不能重新提交，因为父流程不再等待。Suspended：可恢复；对步骤重新提交会先恢复再提交。"
            },
            src: ["statuses", "resub"]
          },
          {
            title: { en: "Choose Closest or Earliest", zh: "选择 Closest 或 Earliest" },
            body: {
              en: "Only webMethods-executed processes can be resubmitted. Failed steps are automatically resubmit-enabled with the failure-time pipeline. Closest: failed step if enabled, else nearest previously executed resubmit-enabled step. Earliest: from the first resubmit-enabled step. You may edit pipeline data before resubmit.",
              zh: "只有 webMethods 执行的流程可重新提交。失败步骤自动可重新提交，并带有失败时的 pipeline。Closest：失败步可提交则从它开始，否则从之前最近且已执行过的可提交步。Earliest：从第一个可提交步开始。提交前可改 pipeline 数据。"
            },
            src: ["resub"]
          },
          {
            title: { en: "Check privileges and logging", zh: "核对权限与日志级别" },
            body: {
              en: "Resubmit needs functional privileges (for example Business Monitoring > Resubmit, or Modify and Resubmit). What Monitor shows also depends on the process logging level — at 1 - None there is no process status.",
              zh: "重新提交需要功能权限（例如 Business Monitoring > Resubmit，或 Modify and Resubmit）。Monitor 能显示什么还取决于流程日志级别——设为 1 - None 时没有流程状态。"
            },
            src: ["priv", "loglvl"],
            links: [
              { href: "index.html#kb-monitor", en: "KB: Monitor, resubmit and Optimize", zh: "知识库：Monitor、重新提交和 Optimize" },
              { href: "index.html#howto", en: "How-to: Watch, fix and resubmit", zh: "使用指南：监控、修复、重新提交" }
            ]
          }
        ],
        decisions: [
          {
            q: { en: "Failed vs Failed (Escalated)?", zh: "Failed 还是 Failed (Escalated)？" },
            a: {
              en: "Escalated means the parent continued; resubmit of the child will not rejoin. Fix the design (EscalateFailure / error handling) before the next failure.",
              zh: "Escalated 表示父流程已继续；子流程重新提交无法再汇合。下次失败前先改设计（EscalateFailure / 错误处理）。"
            },
            src: ["statuses"]
          },
          {
            q: { en: "Completed instance — can I resubmit?", zh: "已完成的实例——能重新提交吗？" },
            a: {
              en: "Only if a step was enabled for resubmission before the instance started, and that step actually ran. Otherwise the buttons have no effect.",
              zh: "仅当实例开始前已有步骤设为可重新提交，且该步确实跑过。否则按钮无效。"
            },
            src: ["resub"]
          }
        ],
        mistakes: [
          {
            en: "Trying to resubmit Failed (Escalated) as if it were a normal Failed instance.",
            zh: "把 Failed (Escalated) 当成普通 Failed 去重新提交。"
          },
          {
            en: "Expecting resubmit UI on the academy Run it for real stack — that stack has no My webMethods Server / Monitor UI.",
            zh: "指望在学院「在真引擎上跑」栈上看见重新提交界面——该栈没有 My webMethods Server / Monitor 界面。"
          }
        ],
        check: [
          {
            q: { en: "For a Failed instance, what does Resubmit Closest do if the failed step is resubmit-enabled?", zh: "对 Failed 实例，若失败步骤可重新提交，Resubmit Closest 做什么？" },
            a: [
              { en: "Always restarts from the first step of the model", zh: "总是从模型第一步重来" },
              { en: "Resumes executing at the failed step", zh: "从失败步骤继续执行" },
              { en: "Deletes the instance", zh: "删除实例" },
              { en: "Only works for Failed (Escalated)", zh: "只对 Failed (Escalated) 有效" }
            ],
            c: 1,
            e: {
              en: "Monitor docs: Closest resumes at the failed step when that step is resubmit-enabled.",
              zh: "Monitor 文档：失败步可提交时，Closest 从该步继续。"
            }
          }
        ],
        stack: {
          en: "You can run Integration Server service steps on Run it for real once a model is uploaded. Practising Monitor search, privileges and Resubmit buttons needs My webMethods Server and Monitor — not in that stack.",
          zh: "模型上传后，可在「在真引擎上跑」上跑 Integration Server 服务步骤。练习 Monitor 搜索、权限和重新提交按钮需要 My webMethods Server 与 Monitor——不在该栈中。",
          href: "run.html",
          needs: {
            en: "Needs My webMethods Server, Monitor UI, and resubmit privileges. Failed (Escalated) behaviour also needs a parent/child process design.",
            zh: "需要 My webMethods Server、Monitor 界面和重新提交权限。Failed (Escalated) 行为还需要父子流程设计。"
          }
        },
        kb: ["monitor", "history", "engine"]
      },

      {
        id: "pe-performance",
        audience: ["dev", "ops"],
        title: { en: "Process Engine performance and scaling basics", zh: "Process Engine 性能与扩展基础" },
        symptom: {
          en: "Instances are slow, invisible in Monitor, or you are planning more than one Integration Server and need the documented trade-offs.",
          zh: "实例很慢、在 Monitor 里看不见，或你在规划多台 Integration Server，需要文档里的取舍。"
        },
        goal: {
          en: "Choose quality-of-service settings per model, understand cluster layouts at a high level, and know what the laptop stack can demonstrate.",
          zh: "按模型选择服务质量设置，从高层面理解集群布局，并知道笔记本栈能演示什么。"
        },
        steps: [
          {
            title: { en: "Quality of service is a trade-off", zh: "服务质量是一种取舍" },
            body: {
              en: "Persisting data as a process runs gives reliability, visibility and control; volatile in-memory storage gives speed. Settings are per process model. At maximum performance, processes may not recover after a server failure and are not visible or controllable in Monitor.",
              zh: "运行中持久化数据换来可靠性、可见性和可控性；内存易失存储换来速度。设置按流程模型。性能开到最高时，服务器故障后可能无法恢复，且在 Monitor 里看不见、不可控。"
            },
            src: ["qos", "tune"],
            links: [{ href: "index.html#kb-engine", en: "KB: Process Engine and QoS", zh: "知识库：Process Engine 与服务质量" }]
          },
          {
            title: { en: "Key switches", zh: "关键开关" },
            body: {
              en: "Optimize Locally (default on), Volatile Transition Documents (default on), Volatile Tracking (default off; ignored in a cluster). Logging level also decides what Monitor shows — at 1 - None, no process status.",
              zh: "Optimize Locally（默认开）、Volatile Transition Documents（默认开）、Volatile Tracking（默认关；集群中忽略）。日志级别也决定 Monitor 显示什么——1 - None 时没有流程状态。"
            },
            src: ["qos", "loglvl"]
          },
          {
            title: { en: "More than one server", zh: "不止一台服务器" },
            body: {
              en: "Public guides describe single-server, Integration Server cluster (shared Process Engine database), external cluster, and distributed mode. Clustered engines share one external PE database; IBM does not support one engine using more than one PE database. Confirm Universal Messaging behaviour against your release — some 12.1 pages still mention deprecated Broker in distributed mode.",
              zh: "公开指南描述单机、Integration Server 集群（共享 Process Engine 库）、外部集群和分布式模式。集群引擎共用一个外部 PE 库；IBM 不支持一个引擎使用多个 PE 库。Universal Messaging 行为请对照你的版本核实——部分 12.1 页面在分布式模式仍提到已弃用的 Broker。"
            },
            src: ["cluster", "iscluster", "extcluster"],
            links: [
              { href: "index.html#kb-cluster", en: "KB: Several servers", zh: "知识库：多台服务器" },
              { href: "index.html#kb-ha-backup", en: "KB: High availability and backup", zh: "知识库：高可用和备份" }
            ]
          }
        ],
        decisions: [
          {
            q: { en: "Long-running approvals vs high-volume short flows?", zh: "长时间审批 vs 短平快大批量？" },
            a: {
              en: "Use guaranteed settings for auditable long-running work; reserve volatile settings for short, replayable flows. Do not flip Volatile Tracking on in production clusters expecting it to apply — it is ignored in a cluster.",
              zh: "可审计的长流程用有保证的设置；易失设置留给可重放的短流程。不要在生产集群里指望打开 Volatile Tracking——集群中会忽略。"
            },
            src: ["qos"]
          },
          {
            q: { en: "External cluster or IS cluster?", zh: "外部集群还是 IS 集群？" },
            a: {
              en: "Choose before modelling: distributed mode splits the model across servers; the other layouts keep every step on every node. Enable External Cluster on each PE node if you use that layout.",
              zh: "建模前先选：分布式模式把模型拆到各服务器；其他布局每个节点都有全部步骤。用外部集群时每个 PE 节点都要打开 External Cluster。"
            },
            src: ["extcluster", "cluster"]
          }
        ],
        mistakes: [
          {
            en: "Turning on maximum performance and then wondering why Monitor shows nothing useful.",
            zh: "打开最高性能后，奇怪为什么 Monitor 没什么可用信息。"
          },
          {
            en: "Assuming a laptop single-node Run it for real stack proves cluster failover — it does not.",
            zh: "以为单节点「在真引擎上跑」能证明集群故障切换——不能。"
          }
        ],
        check: [
          {
            q: { en: "Where are Process Engine quality-of-service settings made?", zh: "Process Engine 的服务质量设置在哪里做？" },
            a: [
              { en: "Only in docker-compose.yml", zh: "只在 docker-compose.yml 里" },
              { en: "Per process model", zh: "按每个流程模型" },
              { en: "Only globally on the database", zh: "只在数据库全局设置" },
              { en: "Only in Universal Messaging", zh: "只在 Universal Messaging 里" }
            ],
            c: 1,
            e: {
              en: "IBM's QoS pages: settings are made per process model.",
              zh: "IBM 服务质量页面：按流程模型设置。"
            }
          }
        ],
        stack: {
          en: "On Run it for real you can inspect peproperty.watt.prt.* template keys and a single-node PE. QoS flags themselves are set on the model in Designer. Multi-node failover is outside that stack.",
          zh: "在「在真引擎上跑」上可查看 peproperty.watt.prt.* 模板键和单节点 PE。服务质量开关本身在 Designer 的模型上设置。多节点故障切换不在该栈范围。",
          href: "run.html",
          needs: {
            en: "Needs Designer to set QoS on a model; needs multiple Integration Servers / UM realms to practise cluster layouts.",
            zh: "需要 Designer 在模型上设置服务质量；练习集群布局需要多台 Integration Server / 多个 UM realm。"
          }
        },
        unverified: [
          {
            en: "Exact Universal Messaging delivery semantics replacing Broker wording on every 12.1 cluster page.",
            zh: "12.1 各集群页面上，Universal Messaging 如何精确替换 Broker 表述的投递语义。"
          }
        ],
        kb: ["engine", "cluster", "ha-backup"]
      }
    ]
  };
})();
