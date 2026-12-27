# IBM webMethods BPMS 学院 4.1.0：同构 Process Engine、迷你 Task Engine、故障注入实验室与迁移评估

**2026 年 12 月 27 日 · Daniel Yuanpeng Xu**

[English](RELEASE-NOTES-v4.1.0.md) · **中文**

4.1.0 让你可以在浏览器里跑一台教学用的 Process Engine、处理 Task Engine 收件箱、注入故障，并做一次 10.15 → 12.1 迁移评估。用手机或电脑打开 [Process Engine 工作室](https://xudaniel.github.io/webmethods-bpms-academy/engine.html?lang=zh) 就行。不用安装，不用账号，离线也能用。每个实验室都是教学模拟，不是 IBM 软件。

最近一次已发布的 GitHub Release 是 [v3.4.0](https://github.com/xudaniel/webmethods-bpms-academy/releases/tag/v3.4.0)。因此本标签也包含 [v4.0.0](RELEASE-NOTES-v4.0.0.zh.md) 的 BPM 沙盒（PR [#154](https://github.com/xudaniel/webmethods-bpms-academy/pull/154)）和 v3.5.0 的「报告一条事实」（PR [#138](https://github.com/xudaniel/webmethods-bpms-academy/pull/138)）。完整对比：[v3.4.0...v4.1.0](https://github.com/xudaniel/webmethods-bpms-academy/compare/v3.4.0...v4.1.0)。自 v4.0.0 以来的改动：[v4.0.0...v4.1.0](https://github.com/xudaniel/webmethods-bpms-academy/compare/v4.0.0...v4.1.0)。

## 你能做什么

| 页面 | 你可以 |
| --- | --- |
| **[Process Engine 工作室](https://xudaniel.github.io/webmethods-bpms-academy/engine.html?lang=zh)** | 部署模型、看令牌移动、完成用户任务、关联一条消息、导入或导出 BPMN 2.0，再从 Monitor 做 Suspend、Resume 或 Resubmit。同一套内核可在浏览器里跑，也可连到 8790 端口上的 `examples/bpms-server` |
| **[Task Engine 收件箱](https://xudaniel.github.io/webmethods-bpms-academy/tasks.html?lang=zh)** | 领取、释放、转派并完成任务；看 SLA 升级和过期；看流程停在用户任务上 |
| **[故障注入实验室](https://xudaniel.github.io/webmethods-bpms-academy/chaos.html?lang=zh)** | 注入关联键不匹配、重复投递、人工任务 SLA 过期或 UM/JMS 重试耗尽；查看 Monitor；诊断、修复并 Resubmit |
| **[迁移评估](https://xudaniel.github.io/webmethods-bpms-academy/assessor.html?lang=zh)** | 填写环境概况，按已核实事实看风险和工期，得到分阶段路线图，下载或复制 Markdown |

### 同构 Process Engine 工作室

PR [#164](https://github.com/xudaniel/webmethods-bpms-academy/pull/164) 新增 `engine.html` 和 `js/process-engine/`。同一套多令牌内核可在浏览器里跑（IndexedDB 或内存），也可连到 `examples/bpms-server` 的 Node 服务。用户任务走迷你 Task Engine。工作室可以导入和导出 BPMN 2.0、关联消息、触发 SLA 计时，并从 Monitor 重新提交。教学模拟，不是 IBM 软件。

### 迷你 Task Engine 与审批收件箱

PR [#163](https://github.com/xudaniel/webmethods-bpms-academy/pull/163) 新增 `tasks.html`、`js/task-engine/` 和 `examples/task-engine-server/`。你可以领取、释放、转派并完成任务。SLA 可以升级或过期。流程停在用户任务上，任务完成后继续。本地 `/rest/pub/opentask` 服务由端到端脚本驱动，脚本也会跑 `TaskEngineRestClient`。

### 故障注入实验室

同一 PR 新增 `chaos.html`。可注入关联键不匹配、重复投递、人工任务 SLA 过期（接到迷你 Task Engine）以及 UM/JMS 重试耗尽。查看 Monitor，诊断、修复并 Resubmit。出处指向已核实的知识库事实。

### 10.15 → 12.1 升级与 Post-MWS 迁移评估

同一 PR 新增 `assessor.html`。填写环境概况。风险和工期来自已核实事实。你会得到分阶段路线图，并可下载或复制 Markdown。分数标明为作者观点。

## 这个版本还有

- **webMethods BPMS 里的实用 Java**（PR [#161](https://github.com/xudaniel/webmethods-bpms-academy/pull/161)）：四个双语知识库主题（`java-services`、`java-process-engine`、`java-task-engine`、`java-patterns`），完整源码在 `examples/java-bpms/`，另有 8 道测验题和 6 个术语。主机名、凭据、包名和队列名都是占位符。
- **JavaScript Process Engine 后端示例**（PR [#162](https://github.com/xudaniel/webmethods-bpms-academy/pull/162)）：`examples/js-process-engine/` 部署并启用采购模型，启动实例，等待经理审批和一条关联的发货消息，让服务步骤失败后再重新提交。英文和中文 README。
- **Basics 101 再加五课**（PR [#160](https://github.com/xudaniel/webmethods-bpms-academy/pull/160)）：从 7 课到 12 课，英文和中文。消息靠关联键找到正在等待的实例；失败的步骤会停住实例，直到有人修好原因并重新提交；服务质量是把状态写下来还是留在内存里的选择；新版本不会改写已经在跑的实例；审计历史需要按计划清理。Basics 完成徽章现在要求十二课全部通过。
- **四个仅使用 IBM 官方来源的知识库主题**（PR [#155](https://github.com/xudaniel/webmethods-bpms-academy/pull/155)）：`diagnose`、`repair`、`post-upgrade` 和 `engine-ops`，另有 16 道与事实编号挂钩的测验题。`tests/check_fact_age.mjs` 会在事实或主题超过 90 天未复核时发出警告。
- **面向加拿大和美国读者的更完整免责条款**（PR [#156](https://github.com/xudaniel/webmethods-bpms-academy/pull/156)）：`DISCLAIMER.md` 中英文写明独立性、不作产品承诺、不是专业意见、示例和模拟器、隐私、许可、保证和责任。
- 版本号为 **v4.1.0**。手动 GitHub Actions 工作流（`.github/workflows/release.yml`）可以用标签、标题和说明文件发布 GitHub Release。

## 自上次 GitHub Release（v3.4.0）以来

v3.5.0 和 v4.0.0 写进了更新日志和网站，但没有发布成 GitHub Release。因此本次 GitHub Release 也包含：

- **BPM 沙盒**（`v4.0.0`，PR [#154](https://github.com/xudaniel/webmethods-bpms-academy/pull/154)）：浏览器里一套能用的 BPM。见 [RELEASE-NOTES-v4.0.0.zh.md](RELEASE-NOTES-v4.0.0.zh.md)。
- **报告一条事实**（`v3.5.0`，PR [#138](https://github.com/xudaniel/webmethods-bpms-academy/pull/138)）：知识库每条事实的编号都能打开预先填好的 GitHub 表单。

完整列表：[CHANGELOG.md](../CHANGELOG.md)。对比：[v3.4.0...v4.1.0](https://github.com/xudaniel/webmethods-bpms-academy/compare/v3.4.0...v4.1.0)。

## 试一试

```bash
git clone https://github.com/Xudaniel/webmethods-bpms-academy.git
cd webmethods-bpms-academy
python3 -m http.server 8000   # 然后打开 http://localhost:8000/engine.html?lang=zh
```

*Daniel Yuanpeng Xu 的个人项目。与 IBM、Software AG 或任何 IBM 竞争对手无关，也未获其赞助或认可。只使用公开的 IBM 官方来源；不含客户数据。教学模拟，不是 IBM 软件。*
