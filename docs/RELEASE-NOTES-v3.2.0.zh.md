# IBM webMethods BPMS 学院 3.2.0

**2026 年 11 月 30 日 · Daniel Yuanpeng Xu**

**中文** · [English](RELEASE-NOTES-v3.2.0.md)

3.2.0 增加「实战场景」轨，让课程能按运维和开发人员真正会问的问题来用。它也收束了 3.0.0 之后开始的双语「内容即数据」工作。

## 实战场景

[实战场景](../scenarios.html) / Solve real problems 是功能课、升级规划和「在真引擎上跑」之外的第四条入口。交付四个场景：

1. **从 10.15 升级到 12.1** — 支持截止日、Installer 路径表、指南顺序；链到现有[升级规划](../upgrade.html)和知识库主题，不另抄。
2. **没有 My webMethods Server 时** — 只写公开页面确认的部分（IBM helm Process Engine 示例里 MWS 可选；Monitor 界面与 Task Engine 仍需 MWS；用 `mws-docker.sh` 构建镜像）。缺口标为**未核实**。
3. **流程实例卡住或失败** — Monitor 状态、Resubmit Closest / Earliest、权限与日志级别，出处为 Monitor 12.1。
4. **Process Engine 性能与扩展基础** — 按模型的服务质量，以及 Process Engine 12.1 文档中的集群布局概览。

每个场景含症状/目标、步骤、决策点、常见错误、短自测、「在真引擎上跑」说明，以及该栈没有的组件（My webMethods Server、Task Engine、Monitor 界面、多节点故障切换等）。中英文共用 `js/scenarios-data.js`。从「其他入口」、手机菜单，以及流程开发人员与运维路线链出。CI：`tests/check_bilingual_scenarios.mjs`；冒烟覆盖两种语言；Service Worker 缓存为 `wm-academy-v3.2.0`。

本轨产品需求：[PRD-v3.2.0.zh.md](PRD-v3.2.0.zh.md) · [PRD-v3.2.0.md](PRD-v3.2.0.md)。随 PR [#132](https://github.com/xudaniel/webmethods-bpms-academy/pull/132) 交付。

## 自 v3.0.0 以来

### 内容即数据与 CI（PR #125 → v3.1.1）

3.0.0 的「在真引擎上跑」和收窄正门之后，PR [#125](https://github.com/xudaniel/webmethods-bpms-academy/pull/125)（发布为 **v3.1.1**）把知识库家族行与主题的标题/摘要/事实/练习放进同一个双语文件（`js/knowledge.js`，`{ en, zh }`）。`node tests/check_bilingual_kb.mjs` 检查语言成对与条数（25 主题、199 事实）。CI 还增加了 `tests/run_for_real_verify.py`：没有 IBM 授权时交叉检查 compose、env、配置、脚本和 README，有 Docker 时跑 `docker compose config`。

### 中间版本（已打过标签）

3.0.0 与本版之间还发布过：

- **v3.0.1 / v3.0.2** — 英文默认，以及文档链接全面改到现行 IBM 页面。
- **v3.1.0** — 升级规划（`upgrade.html`）与四个仅官方出处的知识主题，以及 `tools/verify_official.py`。

完整列表见 [CHANGELOG.md](../CHANGELOG.md)。

### 事实目录与正门分层（PR #130）— 不在本版

PR [#130](https://github.com/xudaniel/webmethods-bpms-academy/pull/130)（事实目录 + 正门四层）在切 v3.2.0 时**仍打开**，**未**纳入本标签。就绪后再单独合并。

## 安装

GitHub Pages 从 `main` 构建后更新线上站点。本地阅读：

```bash
git clone https://github.com/Xudaniel/webmethods-bpms-academy.git
cd webmethods-bpms-academy
git checkout v3.2.0
python3 -m http.server 8000
```

打开 <http://localhost:8000/scenarios.html> 或 <http://localhost:8000/#start>。

**引用：** Xu, Daniel Yuanpeng (2026). *IBM webMethods BPMS Academy* (Version 3.2.0). https://github.com/xudaniel/webmethods-bpms-academy
