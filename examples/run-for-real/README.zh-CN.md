# 在真引擎上跑

[English](README.md) | **中文**

贷款模拟器、30 分钟实验和 BPMS 闯关都在浏览器里。这个目录是下一步：一套**最小的 IBM webMethods BPM 12.1**，包含真正的 Process Engine（包 `WmPRT`）、Microservices Runtime、Universal Messaging 和 PostgreSQL。

课程页是 [run.html](../../run.html)。

> **Daniel Yuanpeng Xu 的独立学习资源。** 不是 IBM 官方网站，未获 IBM 或 Software AG 背书。只用公开资料。某一条对不上公开文档时，这里会写明。本仓库没有 IBM 授权，没有对着真实镜像仓库把这套环境拉起来过。

命令和英文版相同。下面只解释要做什么、依据是哪一页文档、以及哪些没有核实。

## 核实状态

**最后核对：2026 年 11 月 29 日**，没有 IBM 授权。本目录里的每一条说法都属于下面三种之一：

| 标记 | 含义 |
| --- | --- |
| ✅ 跑过 | 在一台 Mac 上（colima 上的 Docker 29）实际运行，结果记在下面 |
| 📄 和出处一致 | 当天读过所引用的公开页面，内容和本目录的说法一致 |
| ❓ 没有核实 | 需要授权镜像仓库、许可证或正在运行的服务器，列在「没有核实的事」里 |

✅ **跑过**

- `postgres:16` 加 `db/init.sql`：约 3 秒就绪，`wmpe`、`wmpa`、`wmarchive` 三个库都在，编码 UTF8（[12.1 字符集页](https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=rdbmss-character-set-sort-order) 写明 PostgreSQL 默认就是 UTF-8）。那台 Mac 没有装 Compose 插件，所以用同样的镜像、变量、挂载和端口，以等价的 `docker run` 跑了 `db` 服务。
- 不先 `docker login` 就拉取 Universal Messaging 12.1 镜像：被拒绝，`Authorization required`，和 12.1 Docker 指南说的一样。
- UM 拉取被拒时的 `scripts/up.sh`：先把 PostgreSQL 启动起来，然后停下并说明下一步（用一个替身 `docker` 命令模拟）。
- 没有设 `DCC_BIN` 的 `scripts/dcc.sh`：打印三条命令，以 2 退出。
- `scripts/render-config.sh`：生成 `config/application.properties`，没有残留占位符。
- 每个脚本都通过 `sh -n`。`docker-compose.yml` 和 `helm/values-sketch.yaml` 能被解析为 YAML。sketch 里折叠写法的建主题脚本，展开后是两条独立的 `runUMTool.sh` 命令。
- CI 每次 PR 跑 `python3 tests/run_for_real_verify.py`：不需要 IBM 授权，交叉核对产品代码、镜像名、库名、主题和「没有核实的事」是否仍对齐。

📄 **和出处一致**（2026 年 11 月 29 日读过）：镜像名、端口、授权登录和 4 GB 内存（IS 12.1 Docker 指南、UM 12.1 容器页）；`SAG_IS_LICENSE_FILE`、`SAG_IS_CONFIG_PROPERTIES`、`SAG_IS_ADMIN_PASSWORD`（12.1 环境变量页）；组件名和 Archive 的规则（Installer 12.1）；`-d pgsql`、`-v latest`、`-pc`（DCC 命令，11.1）；`WmPRT` 是安装的，不是部署的（Deployer 12.1）；Shared Durable 连接工厂 `local_um` 和主题 ACL（[Process Engine 12.1](https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=engine-configuring-process-universal-messaging)）；`peproperty.watt.prt.externalcluster`、`optimizeBrokerURL`、`uploadMetadata`（[Process Engine 12.1 模板表](https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=cmpe-configuring-process-engine-properties-using-msr-configuration-variables-template)）；产品代码、DCC 命令、主题和 CSQ 规则（helm 示例）。

## 你会启动什么

| 部分 | 在这里的作用 | 出处 |
| --- | --- | --- |
| 你自己构建的 Microservices Runtime 镜像，产品代码 `MSC,wmprt,PIEContainerExternalRDBMS,Monitor` | 运行 Process Engine（`WmPRT`）和 Monitor（`WmMonitor`），并带外部数据库驱动 | [Process Engine 示例](https://github.com/IBM/webmethods-helm-charts/blob/main/microservicesruntime/examples/process-engine/README.md) |
| Universal Messaging 12.1 | Process Engine 使用的 JMS | [UM 12.1 容器页](https://www.ibm.com/docs/en/webmethods-integration/wm-universal-messaging/12.1.0?topic=containers-running-in-fips-140-3-mode) 写出镜像名 `cp.icr.io/cp/webmethods/universalmessaging/universalmessaging-server:12.1`，端口 9000 和 9200 |
| PostgreSQL | Process Engine 库、Process Audit 库、Archive 库 | [Installer 12.1，Process Engine 数据库组件](https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=requirements-process-engine-database-components)。PostgreSQL 是受支持的数据库，默认 UTF-8（[字符集，12.1](https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=rdbmss-character-set-sort-order)） |
| Database Component Configurator | 在 MSR 启动前创建这些组件 | 上面的 Process Engine 示例写明：先用 DCC 填好库，再启动 MSR |

My webMethods Server、Task Engine 和 Business Rules **不在**这套里。该示例把 My webMethods Server 标为可选；只有部署它时才需要 Central Users 库。课程实验里的人工任务需要 Task Engine。文末有对照表。`docker compose` 成功不等于一套完整的 BPMS。

## 两个镜像仓库，不要混用

1. **12.1 认证镜像，IBM entitled registry。** [Integration Server 12.1 Docker 指南](https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=guide-using-integration-server-docker) 的登录和拉取是：

   ```bash
   docker login cp.icr.io -u cp -p <entitlement key>
   docker pull cp.icr.io/cp/webmethods/integration/ibm-webmethods-integration-microservicesruntime:12.1
   ```

   同一页写明：标签 `12.1` 指向最新修复包，具体修复包形如 `12.1.0.X`（例子是 `12.1.0.1`）；Docker 主机至少 4 GB 内存；没有授权时拉取会被拒绝。授权密钥在 [myibm.ibm.com](https://myibm.ibm.com/dashboard/) → Container Software & Entitlement Keys → View library → Add new key。

   Universal Messaging 12.1 用同一仓库。镜像名见上面的 12.1 页面。一份 [11.1 下载页](https://www.ibm.com/docs/en/webmethods-integration/wm-universal-messaging/11.1.0?topic=uumc-downloading-universal-messaging-container-images-from-entitled-registry) 把登录主机写成 `cp.icr.io/cp`，标签是 11.1。本教程采用 12.1 Integration Server 指南里的 `docker login cp.icr.io`，以及 12.1 UM 镜像名。

2. **Helm chart 所说的 IBM webMethods Containers Registry。** [Microservices Runtime chart README](https://github.com/IBM/webmethods-helm-charts/blob/main/microservicesruntime/helm/README.md) 写的是 [containers.webmethods.io](https://containers.webmethods.io)，docker 服务器 `sagcr.azurecr.io`，默认镜像 `sagcr.azurecr.io/webmethods-microservicesruntime`，标签 **`10.15`**，不是 12.1。

   Process Engine 示例要求你**自己构建**已经包含 MSR、外部数据库驱动、Process Engine 和 Monitor 的镜像，产品代码是 `MSC,wmprt,PIEContainerExternalRDBMS,Monitor`。Chart README 里「只要 MSR 加外部数据库驱动」的最低代码是 `MSC,PIEContainerExternalRDBMS`，那一份**不含** Process Engine。

12.1 Docker 指南写明：Microservices Runtime 镜像不带外部数据库驱动。[Deployer 12.1](https://www.ibm.com/docs/en/webmethods-integration/webmethods-deployer/12.1.0?topic=runtimes-about-runtime-based-deployment) 写明 `WmPRT` 是安装器装上的系统包，不能事后部署上去。只拉取 `ibm-webmethods-integration-microservicesruntime:12.1`，并不等于拿到 Process Engine。

构建方式以 chart 链接的 `image-creator-using-azure-devops` 和 `image-builder-dcc` 为准。本目录不重写那些流水线。构建完成后把镜像名写进 `WM_MSR_IMAGE`。

## 前提

- 能拉取 Universal Messaging 12.1 的 IBM 授权，以及按上面的产品代码构建 MSR 镜像的办法。
- Microservices Runtime 许可证文件。Chart README 要求提供许可证，除非镜像是试用版或已经内置许可证（`microservicesruntime.licenseKeyProvided=false`）。Docker 上由 [12.1 指南](https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/12.1.0?topic=guide-using-integration-server-docker) 挂载文件并设置 `SAG_IS_LICENSE_FILE`。
- 带 Compose 的 Docker，主机至少 4 GB 内存。
- 本机上的 `dbConfigurator.sh`，或你自己构建的 DCC 镜像。公开的 MSR 镜像里有没有这个程序，本教程没有核实。Chart 的示例镜像叫 `wm-dcc:10.15`。
- 不要用生产数据。用户 `wm`、口令 `manage` 来自公开示例，只适合这台笔记本。

## 步骤

```bash
cd examples/run-for-real
cp .env.example .env
# 编辑 .env：WM_MSR_IMAGE、WM_LICENSE_FILE、能找到的话还有 DCC_BIN
chmod +x scripts/*.sh
./scripts/up.sh
```

`up.sh` 按这个顺序做。你也可以分开跑：

```bash
docker compose up -d db um
./scripts/dcc.sh
./scripts/create-um-topics.sh
./scripts/render-config.sh
docker compose --profile engine up -d
```

1. **库存储。** `db/init.sql` 在 `wmpe` 之外再建 `wmpa` 和 `wmarchive`。安装指南要求先有存储，再创建组件；Archive 必须和 Process Audit 在同一台数据库服务器上，但是不同的库。
2. **组件。** `scripts/dcc.sh` 对每个库执行（没有 `DCC_BIN` 时只打印命令，退出码 2）：

   - `wmpe`：`ISCoreAudit,ISInternal,DistributedLocking,CrossReference,DocumentHistory,ProcessEngine`
   - `wmpa`：`ProcessAudit`
   - `wmarchive`：`Archive`

   参数 `-a create -d pgsql -c … -v latest -l … -u -p` 来自 [11.1 命令页](https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/11.1.0?topic=configurator-database-component-command)。`ProcessEngine`、`ProcessAudit`、`Archive` 是 [12.1 数据库页](https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/12.1.0?topic=requirements-process-engine-database-components) 上的组件名。IS 那几个名字来自 [10.15 准备章节](https://www.ibm.com/docs/en/webmethods-integration/webmethods-installer/10.15.0?topic=premises-preparing-database-component-creation) 的 “Using the External RDBMS”，本教程没有在 12.1 页面上再核对一遍。名字被拒绝时，用同一页的 `-pc` 列出真实组件名。

   Helm 示例自己的命令是 `-a CREATE --dbms postgresql -pr IS,PRE`，**不是**这个脚本在跑的命令。`--dbms postgresql` 不在 11.1 那份列表里（列表里是 `pgsql`）。12.1 是否同时接受 `-d pgsql` 和 `jdbc:wm:postgresql://` 这种 URL，本教程没有跑过。三个库共用一个数据库用户，是笔记本上的简化；安装指南的做法是每个组件自己的数据库用户。

3. **主题。** [values.yaml](https://github.com/IBM/webmethods-helm-charts/blob/main/microservicesruntime/examples/process-engine/values.yaml) 本意是创建 `PEBroadcastTopic` 和 `PERestartTopic`。但公开文件里两条命令放在同一个 YAML 折叠块（`>-`）里，换行会变成空格，传给 `bash -c` 时成了一行，只有一次 `runUMTool.sh` 调用，`PERestartTopic` 建不出来（[IBM/webmethods-helm-charts#115](https://github.com/IBM/webmethods-helm-charts/issues/115)，2026 年 11 月 29 日仍未关闭）。本目录的脚本把两条命令分开执行，`helm/values-sketch.yaml` 也在第一条命令后面加了 `;`。脚本在 UM 容器里执行同样的 `runUMTool.sh CreateJMSTopic … -synceachwrite=true`。Chart 里的镜像是 `sagcr.azurecr.io/universalmessaging-tools:10.15`。12.1 服务器镜像文档里的工具是 `runUMTool.sh ImportRealmYAML`，不是 `CreateJMSTopic`。命令不存在时，到 Enterprise Manager 里建这两个主题。

   **连接工厂要手工做。** [Process Engine 12.1 步骤](https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=engine-configuring-process-universal-messaging)：Enterprise Manager → Realms → umserver → JNDI 标签 → 右键 Connection Factories → **New Connection Factory (Shared Durable)**，名字 `local_um`，再检查 `PEBroadcastTopic` 和 `PERestartTopic` 的 ACL。单台 Integration Server 和集群都用 Shared Durable。[12.1 概述](https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=engine-overview) 另外要求先装好并启动 UM。没有找到 12.1 镜像上对应的命令行，因此这里也不附带一份猜出来的 `realm.yaml`。

4. **MSR。** `render-config.sh` 生成 `config/application.properties`。Compose 把它挂进容器，并设置 `SAG_IS_CONFIG_PROPERTIES` 和 `SAG_IS_LICENSE_FILE`（12.1 环境变量页）。`/config` 和 `/license` 是这个 compose 文件自己选的路径，不是 IBM 的安装目录。`peproperty.watt.prt.externalcluster`、`uploadMetadata`、`optimizeBrokerURL` 以及关闭 CSQ，都来自 helm 示例。这三个键也在 [Process Engine 12.1 模板表](https://www.ibm.com/docs/en/webmethods-bpm/wmpe/12.1.0?topic=cmpe-configuring-process-engine-properties-using-msr-configuration-variables-template) 里（External Cluster、Upload Model、JMS Server URL）。没有 My webMethods Server，所以没有 `monproperty.wm.monitor.*`，也没有 Central Users 连接池。

## 怎样确认它在工作

- `docker compose ps` 里 `db`、`um` 在跑；加上 engine profile 之后 `msr` 也在跑。
- 打开 `http://localhost:5555`。12.1 Docker 指南写的主端口是 5555，**没有**写 Administrator 口令。Helm 示例里的 `manage` 是**数据库**口令，不要当成服务器口令。`SAG_IS_ADMIN_PASSWORD` 可以另设口令，本示例没有设。
- 在 Integration Server Administrator 打开 **Settings → JDBC Pools**，确认 `pe`、`pa`、`archive` 能连上，功能别名 `Archiving` 指向 `archive`（模板里的 `jdbcfunc.Archiving` 那一行）。这个菜单路径出自 [IBM Integration Server 10.11 的一页](https://www.ibm.com/docs/en/webmethods-integration/wm-integration-server/10.11.0?topic=support-configuring-webmethods-mobile)，没有在 12.1 上复核。[Monitor 12.1 归档页](https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=settings-configuring-archive-database) 只写了把 Archive 库连到 Integration Server，并指向 Integration Server 管理员指南。
- 确认装有 `WmPRT`。安装指南用这个包名称呼 Process Engine。12.1 里打开包列表的具体菜单位置，本教程没有再核对。
- 日志里如果出现找不到 JNDI 名 `PEBroadcastTopic`，就是主题或 `local_um` 工厂还没有。这个报错见 [IBM 社区讨论](https://community.ibm.com/community/user/discussion/jms-exception)。

通过的标准是：服务器起来了，`WmPRT` 在，三个池能连，两个主题在。这还不是一条正在跑的业务流程。

## 拆掉

```bash
./scripts/down.sh
```

即 `docker compose --profile engine down -v`。`-v` 会删掉 PostgreSQL 卷，下次要重新跑 DCC。

## 课程里的流程，在 Designer 里怎么对上

本目录**不附带**流程项目。没有在 Designer 12.1 里打开过的项目文件，不能当作是对的，所以这里不放。

按课程 [30 分钟实验](../../index.html#lab) 在你刚启动的服务器上建采购审批流程：

| 实验步骤 | 真实组件 | 这套最小环境里有没有 |
| --- | --- | --- |
| Designer 里的流程项目和 BPMN | Designer 连接这台 MSR | Designer 在你的电脑上，不是这里的容器 |
| 消息开始事件，发布文档 | 构建时生成的订阅触发器 | 有 `WmPRT` 并且模型已上传之后，可以 |
| 人工任务、My Inbox、Accept、Complete | My webMethods Server 上的 Task Engine | **没有。** 示例把 MWS 标为可选 |
| 按决定走的排他网关 | 任务返回之后由 Process Engine 继续 | 没有任务引擎就走不完实验里的这条路径 |
| 构建并上传 | Designer 传到这台服务器。`uploadMetadata=true` 是示例里的「把模型推到数据库」 | 可以指向这台 MSR。新版本默认是禁用的，但 Designer 可以在构建上传时直接启用（[Monitor 12.1](https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=models-enabling-disabling-process-model-versions)） |
| Execution Enabled | Monitor：My webMethods 里的 Business Processes 页面，或服务 [`pub.monitor.process.modelControl:changeModelEnabled`](https://www.ibm.com/docs/en/webmethods-bpm/webmethods-monitor/12.1.0?topic=folder-pubmonitorprocessmodelcontrolchangemodelenabled) | 页面需要 MWS，这里没有。有两条有文档的路不经过这个页面：在 Designer 构建上传时启用，或调用 `changeModelEnabled`（在 `WmMonitor` 包里，产品代码 `Monitor` 会装上它）。❓ 两条都没有跑过；没有配置 My webMethods Server 时 Monitor 的服务能不能用，也没有核实 |
| 在 Monitor 里看实例 | Monitor 读 Process Audit 库 | `ProcessAudit` 组件会建出来。读它的界面在 My webMethods。Installer 12.1 写明 Monitor 读的是 ProcessAudit |

课程网站上的贷款模拟器是同一形状（开始、一次判断、一个人、结束），画在浏览器里。在真服务器上，判断是规则任务或服务步骤，人是人工任务。产品代码 `MSC,wmprt,PIEContainerExternalRDBMS,Monitor` **不包括** webMethods Business Rules（`WmBusinessRules`）。决策实验室里的 Hot Deploy 是 Business Rules 的能力。Process Engine 示例没有写这个产品代码，本教程不去编一个。

这套最小引擎上可以诚实跑起来的，是步骤都为 Integration Server 服务的流程，而且模型已经构建、上传并启用。启用有两条不经过 My webMethods 页面的有文档的路（见上表），所以可能不需要 My webMethods Server，这一点没有核实。人工任务一定需要它，因为 Task Engine 跑在那里。服务质量（Optimize Locally、Volatile Transition Documents、Volatile Tracking）是在 Designer 的模型上设置的，不在 `docker-compose.yml` 里。

## Kubernetes

`helm/values-sketch.yaml` 把公开的 process-engine values 填上了这里的三个库名，并修了一处：第一条建主题命令后面加了 `;`，两个主题都能建出来（见上面「主题」里的 #115）。它不是一份 chart。不改 `image.repository` 的话，chart README 的默认镜像是 `sagcr.azurecr.io/webmethods-microservicesruntime:10.15`，那不是 Process Engine 镜像。示例里的 post-install 任务仍使用 `universalmessaging-tools:10.15`。没有把标签改成 `12.1`，因为这个镜像名上没有看到过 `12.1`。

## 没有核实的事

- 没有登录 `cp.icr.io` 或 `containers.webmethods.io`，没有拉取 IBM 镜像，也没有运行 Universal Messaging 或 Microservices Runtime。PostgreSQL 和各个脚本跑过，见「核实状态」。
- 在这套环境里不经过 My webMethods 启用模型版本：Designer 的上传时启用，或 `changeModelEnabled`。
- 两个 JMS 别名能不能共用 client ID `run-for-real`。这是照抄 helm 示例，示例里两处都用 release 名。
- 12.1 上的 **Settings → JDBC Pools** 菜单路径（是在 10.11 页面上看到的）。
- 12.1 的 `universalmessaging-server` 镜像上有没有 `CreateJMSTopic`（命令来自 10.15 的 tools 镜像）。
- 12.1 上用命令行或 YAML 创建 `local_um` 连接工厂的写法。
- 12.1 的 `dbConfigurator.sh` 是否接受 `-d pgsql` 加上 `jdbc:wm:postgresql://`，以及 10.15 页面上的组件名在 12.1 是否一字不差。用 `-pc` 列出实际名字。
- 产品代码 `MSC,wmprt,PIEContainerExternalRDBMS,Monitor` 在 12.1 安装器里是否没变。它们出现在公开的 helm 示例里，旁边是 10.15 的 DCC 标签。
- 你的镜像里 Administrator 的口令。
- 任何一个 PostgreSQL 大版本。`postgres:16` 不是 IBM 的标签。
- `containers.webmethods.io`（`sagcr.azurecr.io`）和 `cp.icr.io` 是不是同一份目录。

出处列表与英文版 README 相同。
