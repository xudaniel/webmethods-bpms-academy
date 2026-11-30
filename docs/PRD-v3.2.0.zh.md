# 产品需求：实战场景（v3.2.0）

**中文** · [English](PRD-v3.2.0.md)

> **作者与产品负责人：** Daniel Yuanpeng Xu  
> 独立学习资源，不是 IBM 官方站点。

**状态：** 已随 [v3.2.0](https://github.com/Xudaniel/webmethods-bpms-academy/releases/tag/v3.2.0) 发布 · **线上页面：** [scenarios.html](../scenarios.html) · **总 PRD：** [PRD.zh-CN.md](PRD.zh-CN.md)

本文只描述 v3.2.0（PR [#132](https://github.com/xudaniel/webmethods-bpms-academy/pull/132)）交付的**实战场景**轨。内容以实际建成、已引用出处为准；不编造产品行为，也不编造尚未测量的结果。

## 1. 问题

学院已按组件讲解（Process Engine、Monitor、Designer、升级规划、「在真引擎上跑」）。运维和开发人员仍需要按**现场真实任务**组织的路径：

1. 在支持截止（2027 年 10 月 31 日）前，按 IBM 支持的路径规划 **10.15 → 12.1**，而不是猜测。
2. 弄清公开文档对 12.x **没有 My webMethods Server** 时确认了什么，以及哪些仍需要 MWS / Task Engine / Monitor 界面。
3. 诊断**卡住或失败的流程实例**，并知道 Closest / Earliest 重新提交何时适用。
4. 掌握 **Process Engine 服务质量与扩展基础**，且不把笔记本最小栈当成集群证明。

功能课把答案散在各处。场景轨把它们收拢，复用知识库主题和升级规划，并把缺口标成**未核实**。

## 2. 目标

| ID | 目标 |
| --- | --- |
| G1 | 四个场景覆盖升级、没有 MWS、卡住/重新提交、PE 性能；各含症状/目标、步骤、决策点、常见错误和短自测。 |
| G2 | 每条事实引用公开的 IBM Documentation / Support（或 IBM 公开的 helm Process Engine 示例）；未核实项单独列出。 |
| G3 | 中英文在同一数据文件（`js/scenarios-data.js`）用 `{ en, zh }`，与 PR #125 的双语模式一致。 |
| G4 | 正门「其他入口」、手机栏目菜单，以及至少流程开发人员、运维两条身份路线可到达。 |
| G5 | CI 检查双语对等与出处 URL；冒烟覆盖中英文渲染、四张卡片、自测与仅限 IBM 的外链；Service Worker 缓存新页。 |
| G6 | 每个场景说明「在真引擎上跑」能演示什么、不能演示什么（例如该栈无 MWS / Monitor 界面 / Task Engine）。 |

## 3. 目标用户 / 画像

| 画像 | 主要需求 |
| --- | --- |
| 运维 | 卡住/失败的实例、权限、何时可重新提交（例如 Failed Escalated 不可当普通 Failed）。 |
| 流程开发人员 | 服务质量取舍、不靠 MWS 启用（文档路径 + 笔记本栈上未核实）、升级路径事实。 |
| 客户 / 架构（次要） | 按公开页面，最小 12.x 无 MWS 足迹实际少了什么。 |
| 培训讲师（次要） | 与功能课互补的、按问题组织的路径。 |

## 4. 范围（已交付）

### 4.1 四个场景

1. **从 10.15 升级到 12.1** — 生命周期日期、Installer 支持路径表、指南顺序；深链到 `upgrade.html` 与知识库 `upgrade` / `bpm-1015-to-121`。
2. **没有 My webMethods Server 时（文档确认的部分）** — helm PE 示例中 MWS 可选；Monitor 界面与 Task Engine 仍在 MWS；用 `mws-docker.sh` 自建镜像；学院栈上无 MWS 启用标为未核实。
3. **流程实例卡住或失败** — Process Instances 页面、状态、Resubmit Closest / Earliest、权限与日志级别；注明 Monitor 界面不在「在真引擎上跑」。
4. **Process Engine 性能与扩展基础** — 按模型的服务质量（Optimize Locally、Volatile Transition Documents、Volatile Tracking）、日志级别、集群布局概览；多节点故障切换不在笔记本栈。

### 4.2 交付物

- `scenarios.html`、`js/scenarios-data.js`、`js/scenarios.js`、`js/zh/scenarios.js`
- 正门磁贴、`js/path.js` / `js/zh/core.js` 中 **dev** 与 **ops** 步骤、手机 `branches`
- `tests/check_bilingual_scenarios.mjs`、冒烟、`sw.js` 缓存 `wm-academy-v3.2.0`
- `tools/verify_official.py` 增补本轨用到的 Monitor 重新提交/状态与 PE 服务质量/集群句子
- CHANGELOG **3.2.0**（作者 Daniel Yuanpeng Xu）

### 4.3 非目标

- 不替代 IBM 升级或运维操作手册。
- 不在「在真引擎上跑」中附带 MWS、Task Engine、Business Rules 或 Designer 工程。
- 不声称可用纯命令行替代 Monitor 界面的每一个操作（已列入未核实）。
- 不给 My Inbox「发明」替代产品。
- 不把仍打开的 PR #130（事实目录 / 正门分层）算进 v3.2.0。
- 不宣称学习完成率、NPS 等未采集指标。

## 5. 需求

| ID | 需求 | 验收（已建成） |
| --- | --- | --- |
| R1 | 场景数据单文件双语 | `node tests/check_bilingual_scenarios.mjs` 通过（4 场景、18 出处）。 |
| R2 | 出处为 IBM docs/support 或 IBM GitHub | 门禁拒绝其他外链主机；冒烟拒绝页面上非 IBM 的 `http` 链接（`github.com/IBM/` 除外）。 |
| R3 | 复用、不另抄长事实列表 | 步骤链到升级规划与 `#kb-*` 主题。 |
| R4 | 每场景自测 | 至少一道双语选择题与反馈；冒烟点击选项。 |
| R5 | 栈诚实 | 每场景含双语 `stack` + `needs`；适用处有未核实列表。 |
| R6 | 可发现 | 入口磁贴 + ops/dev 路线 + 手机菜单；冒烟断言。 |
| R7 | 版本 | 页脚 / SW / CITATION / 徽章为 **v3.2.0**。 |

## 6. 成功度量

以下是**完成定义检查**，不是线上 KPI（产品无分析埋点）：

| 度量 | v3.2.0 采用的目标 |
| --- | --- |
| 场景数 | 交付 4 个 |
| 双语 CI | `check_bilingual_scenarios.mjs` 绿色 |
| 冒烟 | PR 上 Playwright 冒烟绿色（本地亦有记录） |
| 引用策略 | 不编造设置/版本；缺口标 **not verified** / **未核实** |
| 身份覆盖 | 运维与流程开发人员路线包含本轨 |

不宣称学员完成率、NPS 或工单下降。

## 7. 引用策略

- 优先 `www.ibm.com/docs` 与 `www.ibm.com/support`。
- IBM helm Process Engine README 可用于学院栈「MWS 可选」形态的出处。
- 日期用绝对写法（如 2027 年 10 月 31 日）。
- 产品名与菜单路径在中英文中均保留英文。
- 公开页面未确认学院笔记本栈上的行为时，写明**未核实**。

## 8. 风险

| 风险 | v3.2.0 中的缓解 |
| --- | --- |
| IBM 主题 URL 或原文漂移 | 扩展了 `verify_official.py`；后续发版前重跑。 |
| 学员以为「在真引擎上跑」有 Monitor 界面 | 每场景明确「该栈没有」。 |
| 「没有 MWS」说得过满 | 只写文档确认的损失；启用 API 列入未核实。 |
| 与升级规划内容分叉 | 升级场景指向规划器，不抄 15 步。 |

## 9. 未决问题

1. 在出处深度够时，是否增加第五场景（例如不重建流程就 Hot Deploy 规则）？
2. 若 PR #130 合并，场景事实是否改用目录形态 `{ id, sources[], reviewed }`？
3. 能否在学院维护的、有文档的栈上把某条「无 MWS 启用」标成 ✅ 已跑通？
4. 运维/开发路线对回头学员是否应以场景选择开头，还是继续把场景放在末步？

## 10. 参考

- 页面：[scenarios.html](../scenarios.html) · 数据：[js/scenarios-data.js](../js/scenarios-data.js)
- PR：[#132](https://github.com/xudaniel/webmethods-bpms-academy/pull/132)
- 相关：双语知识库（#125 / v3.1.1）、升级规划（v3.1.0）、「在真引擎上跑」（v3.0.0）
- 发布说明：[RELEASE-NOTES-v3.2.0.zh.md](RELEASE-NOTES-v3.2.0.zh.md)
