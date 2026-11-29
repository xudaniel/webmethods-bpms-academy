// Upgrade planner data (upgrade.html). OFFICIAL SOURCES ONLY: every item below was read on an IBM page
// (www.ibm.com/docs or www.ibm.com/support) and tools/verify_official.py re-checks the supporting sentence
// on each page. English and 中文 sit side by side; product names, menu paths and commands stay in English.
(function () {
  const I = "https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=";
  window.UPGRADE = {
    checked: "2026-11-29",

    // Numbered in this order on the page
    sources: {
      life: ["webMethods support lifecycle (IBM Support)", "https://www.ibm.com/support/pages/node/7180543"],
      bpm121: ["IBM webMethods BPM 12.1 product lifecycle (IBM Support)", "https://www.ibm.com/support/pages/ibm-webmethods-bpm121"],
      paths: ["Supported Upgrade Paths for IBM Products On Premises (Installer 12.1)", I + "supported-upgrade-paths-products-premises"],
      covered: ["Upgrades Covered in This Guide (Installer 12.1)", I + "upgrade-upgrades-covered-in-this-guide"],
      general: ["General Upgrade Procedure Requirements (Installer 12.1)", I + "upgrade-general-procedure-requirements"],
      prep: ["Preparing, Planning, and Testing (Installer 12.1)", I + "upgrade-preparing-planning-testing"],
      os: ["Support for Upgrade Across Operating Systems (Installer 12.1)", I + "upgrade-support-across-operating-systems"],
      dbreq: ["Requirements and Cautions: database components (Installer 12.1)", I + "components-requirements-cautions"],
      dbprep: ["Prepare Database Components for Migration (Installer 12.1)", I + "components-prepare-database-migration"],
      dcc: ["Migrate Database Components Using Database Component Configurator (Installer 12.1)", I + "components-migrate-database-using-database-component-configurator"],
      mwsup: ["Upgrade IBM My webMethods Server (Installer 12.1)", I + "premises-upgrade-my-webmethods-server"],
      mwsinst: ["Install the New IBM My webMethods Server (Installer 12.1)", I + "server-install-new-my-webmethods"],
      mwsold: ["Prepare the Old IBM My webMethods Server Installation (Installer 12.1)", I + "server-prepare-old-my-webmethods-installation"],
      mwslim: ["Limitations when Upgrading to My webMethods Server version 12.1 (Installer 12.1)", I + "mmws-limitations-when-upgrading-my-webmethods-server-version-121"],
      mwscustom: ["Migrating Custom Applications (Installer 12.1)", I + "server-migrating-custom-applications"],
      mwsmig: ["Perform a Custom Migration: My webMethods Server (Installer 12.1)", I + "utility-perform-custom-migration"],
      mwsrun: ["Run the Migration Utility: My webMethods Server (Installer 12.1)", I + "server-run-migration-utility"],
      mwswhat: ["Instances, Configurations, Data, and Assets that Can be Migrated (Installer 12.1)", I + "mmws-instances-configurations-data-assets-that-can-be-migrated"],
      mwsinit: ["Initialize an IBM My webMethods Server Instance (Installer 12.1)", I + "upgrade-initialize-my-webmethods-server-instance"],
      mwsclone: ["Switch from Clone Migrated Database to Live Migrated Database (Installer 12.1)", I + "cmwsu-switch-from-clone-migrated-database-live-migrated-database"],
      mwscluster: ["Cluster Upgrade Guidelines: My webMethods Server (Installer 12.1)", I + "server-cluster-upgrade-guidelines"],
      rulesmws: ["Complete the Business Rules Upgrade (Installer 12.1)", I + "server-complete-business-rules-upgrade"],
      rulescli: ["Upgrade webMethods Business Rules Projects (Installer 12.1)", I + "designer-upgrade-webmethods-business-rules-projects"],
      projects: ["Migrate Business Process and Business Rule Projects (Installer 12.1)", I + "designer-migrate-business-process-business-rule-projects"],
      taskapps: ["Migrate Task Application Projects (Installer 12.1)", I + "designer-migrate-task-application-projects"],
      designer: ["Before Migrating IBM webMethods Designer (Installer 12.1)", I + "designer-before-migrating-webmethods"],
      bpdone: ["Complete the Business Process Upgrade (Installer 12.1)", I + "designer-complete-business-process-upgrade"],
      finish: ["Configure Products, Update Host Names, Adjust Assets for Release Changes, Re-enable Auto-Startup (Installer 12.1)", I + "uwi-configure-products-update-host-names-adjust-assets-release-changes-re-enable-auto-startup"],
      optold: ["Prepare the Old Optimize Installation (Installer 12.1)", I + "optimize-prepare-old-installation"],
      optpw: ["Migrate Password Encryption During Upgrade to Version 12.1: Optimize (Installer 12.1)", I + "optimize-migrate-password-encryption-during-upgrade-version-121"]
    },

    // ---------- the clock ----------
    countdown: [
      { date: "2027-10-31", label: { en: "days until 10.15 end of support", zh: "天后 10.15 支持结束" } },
      { date: "2028-10-31", label: { en: "days until initial extended support ends", zh: "天后首期延长支持结束" } },
      { date: "2030-10-31", label: { en: "days until ongoing extended support ends", zh: "天后持续延长支持结束" } }
    ],
    timeline: [
      { date: "2022-10-18", text: { en: "webMethods 10.15 generally available.", zh: "webMethods 10.15 正式发布。" } },
      { date: "2026-05-04", text: { en: "IBM webMethods BPM 12.1 generally available. Its lifecycle policy is Support Cycle-5: 5 years of support, a 1-year critical fix extension, then usage and existing fixes for 3 years (5+1+3).", zh: "IBM webMethods BPM 12.1 正式发布。它的生命周期政策是 Support Cycle-5：5 年支持，1 年关键修复延长，再加 3 年使用咨询和已有修复（5+1+3）。" } },
      { date: "2027-10-31", text: { en: "10.15 end of support (EOS). Web-based and telephone assistance on 10.15 continues until 31 Oct 2028.", zh: "10.15 支持结束（EOS）。10.15 的网上和电话协助持续到 2028 年 10 月 31 日。" } },
      { date: "2028-10-31", text: { en: "10.15 initial extended support ends.", zh: "10.15 首期延长支持结束。" } },
      { date: "2030-10-31", text: { en: "10.15 ongoing extended support ends (usage and known defects only).", zh: "10.15 持续延长支持结束（只限使用咨询和已知缺陷）。" } }
    ],
    clockSources: ["life", "bpm121"],

    // ---------- readiness check: each tick adds a cited item to the plan ----------
    checks: [
      { id: "old9x", q: { en: "Some servers are still on 9.9, 9.10 or 9.12.", zh: "还有服务器停在 9.9、9.10 或 9.12。" },
        title: { en: "Go through 10.15 first", zh: "先升到 10.15" },
        todo: [
          { en: "IBM's table of supported paths gives 9.9, 9.10 and 9.12 a direct upgrade only to 10.15. Releases 10.1 to 11.1, 10.15 included, upgrade directly to 12.1.", zh: "IBM 的升级路径表里，9.9、9.10 和 9.12 只能直接升级到 10.15。10.1 到 11.1（包括 10.15）可以直接升级到 12.1。" },
          { en: "IBM does not test or support a path that the table does not mark with Yes.", zh: "表里没有标 Yes 的路径，IBM 不测试也不支持。" }
        ], src: ["paths"] },
      { id: "same", q: { en: "12.1 will be installed on the same machine as 10.15.", zh: "12.1 会和 10.15 装在同一台机器上。" },
        title: { en: "Keep the two installations apart", zh: "让新旧两套安装互不干扰" },
        todo: [
          { en: "Remove the WM_HOME environment variable from the global path before you install the new My webMethods Server on the same machine.", zh: "在同一台机器上安装新的 My webMethods Server 之前，把 WM_HOME 环境变量从全局路径里去掉。" },
          { en: "Set each new Windows service to Manual, or disable the UNIX auto-start scripts. Do not start any new product before the guide tells you to, or your database components could become corrupted.", zh: "把每个新的 Windows 服务设成 Manual（手动），或者停用 UNIX 自动启动脚本。指南没让你启动之前，不要启动任何新产品，否则数据库组件可能损坏。" }
        ], src: ["mwsinst"] },
      { id: "apart", q: { en: "12.1 will run on different machines from 10.15.", zh: "12.1 会跑在和 10.15 不同的机器上。" },
        title: { en: "Move the old My webMethods Server as a ZIP, and set up resubmission", zh: "把旧的 My webMethods Server 打成 ZIP 搬过去，并设置好重新提交" },
        todo: [
          { en: "On the old machine, run ZIP-mws to create mws.zip in MWS/bin/migrate as the migration source. If you copy it by FTP, use binary mode.", zh: "在旧机器上运行 ZIP-mws，在 MWS/bin/migrate 里生成 mws.zip，作为迁移的来源。如果用 FTP 复制，要用二进制模式。" },
          { en: "To resubmit processes and steps that ran before the upgrade, set Resubmit to local IS on the WmMonitor package: tick it if the new Integration Server that hosts Monitor is connected to a messaging product and has process model fragments, clear it if it has neither. Then reload the package.", zh: "要重新提交升级前跑过的流程和步骤，在 WmMonitor 包上设置 Resubmit to local IS：如果托管 Monitor 的新 Integration Server 连着消息产品、而且有流程模型片段，就勾上；两者都没有就取消勾选。然后重新加载这个包。" }
        ], src: ["mwsold", "bpdone"] },
      { id: "os", q: { en: "You also want to change operating system (for example Windows to Linux).", zh: "你还想顺便换操作系统（比如从 Windows 换到 Linux）。" },
        title: { en: "My webMethods Server and Optimize cannot change operating system in the upgrade", zh: "My webMethods Server 和 Optimize 不能在升级时换操作系统" },
        todo: [
          { en: "IBM lists only Integration Server, Microservices Runtime and Universal Messaging as supporting migration from one operating system to another. My webMethods Server and Optimize do not.", zh: "IBM 只列出 Integration Server、Microservices Runtime 和 Universal Messaging 支持跨操作系统迁移。My webMethods Server 和 Optimize 不支持。" }
        ], src: ["os"] },
      { id: "rdbms", q: { en: "You want to move to a different database product (for example Oracle to PostgreSQL).", zh: "你想换一种数据库产品（比如从 Oracle 换到 PostgreSQL）。" },
        title: { en: "Keep the same database product", zh: "数据库产品保持不变" },
        todo: [
          { en: "Using a different RDBMS in the new environment is not supported, so cross-RDBMS migrations are not supported either.", zh: "新环境换用另一种 RDBMS 不受支持，所以跨 RDBMS 的迁移也不受支持。" },
          { en: "The new release can add tables, columns, keys or indexes, which might increase the size of your database. Plan the space.", zh: "新版本可能新增表、列、键或索引，数据库可能因此变大。要预留空间。" }
        ], src: ["dbreq"] },
      { id: "custom", q: { en: "You have custom My webMethods Server applications or CAF task applications.", zh: "你们有自定义的 My webMethods Server 应用或 CAF 任务应用。" },
        title: { en: "Transform custom applications to Jakarta EE 10 and JSF 4", zh: "把自定义应用转换到 Jakarta EE 10 和 JSF 4" },
        todo: [
          { en: "Deploying legacy custom applications to My webMethods Server 12.1 without transforming and validating them is not supported, and user-defined assets are not migrated by the migration utility.", zh: "不经转换和验证，就把旧的自定义应用部署到 My webMethods Server 12.1，是不受支持的；用户自定义的资产也不会被迁移工具迁移。" },
          { en: "My webMethods Server 12.1 supports Jakarta EE 10. Estimate the impact with the optional report tool (migration-reporter.jar), then run the JSF4 transformer from Designer (CAF Tools > Migrate to JSF 4.x, which makes more fine-grained changes) or from a terminal (ant ee10transform).", zh: "My webMethods Server 12.1 支持 Jakarta EE 10。先用可选的报告工具（migration-reporter.jar）估算影响，再运行 JSF4 转换器：在 Designer 里（CAF Tools > Migrate to JSF 4.x，改得更细），或者在终端里（ant ee10transform）。" },
          { en: "Jetty 12 keeps @SessionScoped bean values between requests. If an application relied on them being reset, switch to @ViewScoped or reinitialize the state yourself.", zh: "Jetty 12 会在请求之间保留 @SessionScoped bean 的值。如果应用依赖它们被重置，改用 @ViewScoped，或者自己重新初始化状态。" },
          { en: "Deploy the transformed applications by copying them to the new MWS deploy directory, or by running migrate with -migratedComponentsLocation. Task application projects are imported into the new Designer, repaired with CAF Tools > Repair CAF Project, and published to a 12.1 My webMethods Server.", zh: "部署转换后的应用：复制到新 MWS 的 deploy 目录，或者带 -migratedComponentsLocation 参数运行 migrate。任务应用项目要导入新版 Designer，用 CAF Tools > Repair CAF Project 修复，再发布到 12.1 的 My webMethods Server。" }
        ], src: ["mwslim", "mwscustom", "mwsmig", "taskapps"] },
      { id: "cluster", q: { en: "My webMethods Server runs as a cluster.", zh: "My webMethods Server 以集群方式运行。" },
        title: { en: "Upgrade the whole cluster together", zh: "整个集群一起升级" },
        todo: [
          { en: "Shut down all cluster nodes when you shut down the old products. Migrating and initializing the server instances can run in parallel.", zh: "停旧产品时，要停掉所有集群节点。迁移和初始化服务器实例可以并行。" },
          { en: "The first cluster node to start migrates all rule projects deployed on My webMethods Server. Until it finishes, those rule projects are unavailable.", zh: "第一个启动的集群节点会迁移部署在 My webMethods Server 上的全部规则项目。迁移完成之前，这些规则项目不可用。" }
        ], src: ["mwscluster", "rulesmws"] },
      { id: "rules", q: { en: "You have many Business Rules projects.", zh: "你们有很多 Business Rules 项目。" },
        title: { en: "Upgrade rule projects in bulk, and check for removed actions", zh: "批量升级规则项目，并检查已移除的动作" },
        todo: [
          { en: "A command-line tool, upgrade-rules-projects in common/migrate/rules-upgrade/bin, upgrades rule projects in bulk. If one or more projects fail, it returns error code 1.", zh: "命令行工具 upgrade-rules-projects（在 common/migrate/rules-upgrade/bin 里）可以批量升级规则项目。只要有项目升级失败，它就返回错误码 1。" },
          { en: "All support for Predictive Analytics Actions is removed from Business Rules. Remove such an action from the rule project by hand to clear the validation error.", zh: "Business Rules 已经移除了对 Predictive Analytics Actions 的全部支持。要手工把这类动作从规则项目里删掉，才能消除验证错误。" }
        ], src: ["rulescli", "projects"] },
      { id: "optimize", q: { en: "You run Optimize (for example Analytic Engines).", zh: "你们在用 Optimize（比如 Analytic Engine）。" },
        title: { en: "Stop Optimize first, and keep the source installation", zh: "先停 Optimize，并保留旧安装" },
        todo: [
          { en: "Shut down all old Optimize instances, for example Analytic Engines, that connect to the database components you are going to migrate.", zh: "把连着待迁移数据库组件的所有旧 Optimize 实例（比如 Analytic Engine）都停掉。" },
          { en: "From 12.1, Optimize replaces Entrust encryption of passwords with AES256. Back up the destination installation, and do not delete or modify the source installation.", zh: "从 12.1 起，Optimize 的口令加密从 Entrust 换成 AES256。要备份目标安装，并且不要删除或修改源安装。" }
        ], src: ["optold", "optpw"] },
      { id: "embedded", q: { en: "A My webMethods Server instance still uses an embedded database.", zh: "还有 My webMethods Server 实例在用内嵌数据库。" },
        title: { en: "Embedded-database instances are not migrated", zh: "用内嵌数据库的实例不会被迁移" },
        todo: [
          { en: "My webMethods Server has offered no embedded database since 10.3, so the migration utility does not migrate instances that used one.", zh: "My webMethods Server 从 10.3 起就不再提供内嵌数据库，所以迁移工具不会迁移用过内嵌数据库的实例。" }
        ], src: ["mwswhat"] },
      { id: "bigdb", q: { en: "Your Process Engine and Process Audit databases are large.", zh: "你们的 Process Engine 和 Process Audit 数据库很大。" },
        title: { en: "Archive or purge before you migrate", zh: "迁移之前先归档或清理" },
        todo: [
          { en: "IBM recommends archiving or purging Process Engine data, as described in the Monitor documentation, to shorten the database migration.", zh: "IBM 建议按 Monitor 文档的说明归档或清理 Process Engine 数据，以缩短数据库迁移的时间。" },
          { en: "IBM strongly recommends using cloned databases when you test the upgrade.", zh: "IBM 强烈建议测试升级时使用克隆的数据库。" }
        ], src: ["dbprep"] },
      { id: "inflight", q: { en: "Process instances will still be running when you upgrade.", zh: "升级时还会有流程实例在跑。" },
        title: { en: "Protect running instances", zh: "保护正在运行的实例" },
        todo: [
          { en: "Before you regenerate a process model with running instances in the new Designer, change its version number to the next sequence number; otherwise the instances will not behave as expected.", zh: "在新版 Designer 里重新生成一个还有实例在跑的流程模型之前，把它的版本号改成下一个序号；否则这些实例不会按预期运行。" },
          { en: "When you enable the new version for execution in My webMethods Server and are asked whether to upgrade running processes, respond No.", zh: "在 My webMethods Server 里启用新版本执行时，如果问你要不要升级正在运行的流程，回答 No。" }
        ], src: ["bpdone"] }
    ],

    // ---------- the upgrade, in the order of IBM's 12.1 guide ----------
    phases: [
      { id: "plan", title: { en: "1. Plan", zh: "1. 规划" }, steps: [
        { t: { en: "Confirm your path", zh: "确认升级路径" },
          d: [{ en: "10.15 upgrades directly to 12.1. The 12.1 guide covers upgrades from 9.9 or later, and can also move data from one 12.1 installation to another, for example for a data center move.", zh: "10.15 可以直接升级到 12.1。12.1 的指南涵盖从 9.9 或更高版本的升级，也可以把数据从一套 12.1 搬到另一套 12.1，比如搬迁数据中心。" }],
          src: ["paths", "covered"] },
        { t: { en: "Give planning and testing the most time", zh: "把最多的时间留给规划和测试" },
          d: [{ en: "IBM calls preparation, planning and testing the most critical and time-consuming parts of the upgrade, and points to its Upgrade Preparation and Planning Guide and Upgrade Testing Guidelines.", zh: "IBM 说，准备、规划和测试是升级里最关键、最耗时的部分，并指向它的《升级准备和规划指南》和《升级测试指南》。" }],
          src: ["prep"] },
        { t: { en: "Follow the guide in its exact order", zh: "严格按指南的顺序做" },
          d: [{ en: "Perform the tasks in the exact order the guide presents them. If you do not, IBM warns of unpredictable results, possibly including corruption of your installation and data.", zh: "严格按指南给出的顺序执行各项任务。否则 IBM 警告会出现不可预料的结果，可能包括安装和数据损坏。" },
              { en: "The upgrade might take days or weeks. Keep checking for and installing new fixes during it.", zh: "升级可能要几天甚至几周。期间要持续检查并安装新的补丁。" }],
          src: ["general"] },
        { t: { en: "Read the readmes for every release you skip", zh: "读完跳过的每个版本的说明" },
          d: [{ en: "Read each product's readme from the release after your old one through the new release.", zh: "从旧版本的下一个版本一直读到新版本，每个产品的 readme 都要读。" }],
          src: ["finish"] }
      ] },
      { id: "install", title: { en: "2. Install 12.1 beside 10.15", zh: "2. 在 10.15 旁边装上 12.1" }, steps: [
        { t: { en: "Install the new products and the migration fixes", zh: "安装新产品和迁移相关的补丁" },
          d: [{ en: "Install the latest migration framework fix (named MIG_release_MigrationFramework_Fixnumber) and the database migration script fixes on the new products.", zh: "在新产品上安装最新的迁移框架补丁（命名为 MIG_版本_MigrationFramework_Fix编号）和数据库迁移脚本补丁。" },
              { en: "Set new services to Manual and do not start any new product until the guide tells you to.", zh: "把新服务设成手动，指南没让你启动之前不要启动任何新产品。" }],
          src: ["mwsinst"] },
        { t: { en: "Set up the new Designer", zh: "准备新版 Designer" },
          d: [{ en: "The new Designer installs Eclipse 4.36. Make sure IBM Semeru Java 21 is selected as the default JRE.", zh: "新版 Designer 装的是 Eclipse 4.36。确认默认 JRE 选的是 IBM Semeru Java 21。" }],
          src: ["designer"] }
      ] },
      { id: "prepare", title: { en: "3. Prepare the old installation and back up", zh: "3. 准备旧安装并备份" }, steps: [
        { t: { en: "Prepare the old My webMethods Server", zh: "准备旧的 My webMethods Server" },
          d: [{ en: "Install its latest fixes. Delete any custom configuration files under MWS/server/instance_name/config that you do not want migrated, because local configuration files overwrite those stored in the database.", zh: "装上它的最新补丁。把 MWS/server/实例名/config 下不想迁移的自定义配置文件删掉，因为本地配置文件会覆盖存在数据库里的配置。" },
              { en: "Remove PermSize and MaxPermSize from custom_wrapper.conf: the current Java distribution no longer supports them.", zh: "把 custom_wrapper.conf 里的 PermSize 和 MaxPermSize 删掉：现在的 Java 发行版已经不支持它们。" }],
          src: ["mwsold"] },
        { t: { en: "Shut down, then back up databases and the MWS directory together", zh: "先停机，再同时备份数据库和 MWS 目录" },
          d: [{ en: "Shut down every Integration Server, Microservices Runtime, My webMethods Server and Optimize instance that connects to the database components before the backup. If you upgrade My webMethods Server, back up its installation directory at the same time as the database.", zh: "备份之前，停掉所有连着数据库组件的 Integration Server、Microservices Runtime、My webMethods Server 和 Optimize 实例。如果要升级 My webMethods Server，在备份数据库的同时备份它的安装目录。" }],
          src: ["dbprep"] }
      ] },
      { id: "migrate", title: { en: "4. Migrate", zh: "4. 迁移" }, steps: [
        { t: { en: "Migrate the database components", zh: "迁移数据库组件" },
          d: [{ en: "Use Database Component Configurator. Migrate the Integration Server or Microservices Runtime components before any others. If a migration fails, re-enter the command with --resume.", zh: "用 Database Component Configurator。先迁移 Integration Server 或 Microservices Runtime 的组件，再迁其他的。迁移失败时，在原命令后加 --resume 重新执行。" }],
          src: ["dcc"] },
        { t: { en: "Run the My webMethods Server migration utility", zh: "运行 My webMethods Server 迁移工具" },
          d: [{ en: "For each instance, choose the live database or a cloned one. You cannot use a new database that contains no data.", zh: "每个实例都要选：用线上数据库还是克隆库。不能用一个没有数据的新库。" },
              { en: "If you abort, the utility does not revert the new installation. Fix the issue and run it again.", zh: "如果中途放弃，工具不会回滚新安装。解决问题后再运行一次。" }],
          src: ["mwsmig", "mwsrun"] },
        { t: { en: "Initialize each My webMethods Server instance", zh: "初始化每个 My webMethods Server 实例" },
          d: [{ en: "Run mws -s instance_name init. The first start can take a while, in rare cases an hour or more; the instance then shuts down by itself, and you restart it.", zh: "运行 mws -s 实例名 init。第一次启动可能要一阵子，少数情况下要一小时以上；之后实例会自动关闭，你再重新启动它。" }],
          src: ["mwsinit"] },
        { t: { en: "Migrate process, rule and task application projects in Designer", zh: "在 Designer 里迁移流程、规则和任务应用项目" },
          d: [{ en: "Business Rules projects deployed on My webMethods Server are migrated when it first starts. Projects in Designer are migrated there; task application projects are repaired with CAF Tools and published to the new My webMethods Server.", zh: "部署在 My webMethods Server 上的 Business Rules 项目会在它第一次启动时迁移。Designer 里的项目在 Designer 里迁移；任务应用项目用 CAF Tools 修复后发布到新的 My webMethods Server。" }],
          src: ["rulesmws", "projects", "taskapps"] }
      ] },
      { id: "finish", title: { en: "5. Finish and go live", zh: "5. 收尾并上线" }, steps: [
        { t: { en: "Complete the business process upgrade", zh: "完成业务流程部分的升级" },
          d: [{ en: "In Integration Server Administrator, connect the ProcessEngine and ProcessAudit functions to their database components (Settings > JDBC Pools), reload the WmMonitor package, and make sure document retrieval is enabled for all webMethods Messaging triggers.", zh: "在 Integration Server Administrator 里，把 ProcessEngine 和 ProcessAudit 功能连到各自的数据库组件（Settings > JDBC Pools），重新加载 WmMonitor 包，并确认所有 webMethods Messaging 触发器都启用了文档获取。" }],
          src: ["bpdone"] },
        { t: { en: "Switch from the clone to the live database", zh: "从克隆库切换到线上库" },
          d: [{ en: "If you tested against a cloned database, run the My webMethods Server migration utility again, choose the live database, and choose to delete the migrated instances.", zh: "如果你是在克隆库上测试的，再运行一次 My webMethods Server 迁移工具，选择线上库，并选择删除已迁移的实例。" }],
          src: ["mwsclone"] },
        { t: { en: "Re-enable auto-startup, and keep the old installation until testing is done", zh: "重新打开自动启动，测试完之前保留旧安装" },
          d: [{ en: "Re-enable auto-startup for the new products only after the old ones are stopped. Reclaim disk space only after you have thoroughly tested the new environment, by uninstalling the old products with the Uninstaller of the old release.", zh: "只有在旧产品都停掉之后，才给新产品重新打开自动启动。只有在新环境彻底测试之后才回收磁盘空间，用旧版本的 Uninstaller 卸载旧产品。" }],
          src: ["finish"] }
      ] }
    ],

    // ---------- looked for, not found on a public IBM page ----------
    gaps: [
      { en: "A Task Engine chapter in the 12.1 upgrade guide. Task applications appear only under the Designer migration steps.", zh: "12.1 升级指南里的 Task Engine 专章。任务应用只出现在 Designer 迁移步骤里。" },
      { en: "A standalone Monitor upgrade chapter. Monitor appears only in Complete the Business Process Upgrade.", zh: "单独的 Monitor 升级章节。Monitor 只出现在「完成业务流程升级」那一页里。" },
      { en: "Cluster upgrade notes for the Process Engine. The guide has cluster guidelines for My webMethods Server, Integration Server, Microservices Runtime and Universal Messaging.", zh: "Process Engine 的集群升级说明。指南只给了 My webMethods Server、Integration Server、Microservices Runtime 和 Universal Messaging 的集群指引。" },
      { en: "A general rollback procedure for a BPM upgrade, or how long to keep the old installation. The guide says to keep the old installation until the new one is thoroughly tested.", zh: "BPM 升级的通用回滚步骤，或者旧安装要保留多久。指南只说在新环境彻底测试之前保留旧安装。" },
      { en: "What your contract or licence means after the move. Ask IBM.", zh: "升级之后你们的合同或许可证意味着什么。请问 IBM。" }
    ]
  };
})();
