# 产品需求文档：v4.2.0，静水深流（Still Waters, Living Currents）

**作者：** Daniel Yuanpeng Xu · **日期：** 2026 年 12 月 27 日 · **状态：** 已随 v4.2.0 发布

[English](PRD-v4.2.0.md) · **中文** · 主产品文档：[PRD.zh-CN.md](PRD.zh-CN.md)

## 1. 概要

v4.1.0 让读者能跑一台教学 Process Engine、处理任务收件箱、注入故障并做迁移评估。模型仍以 JSON 或 BPMN 文件进来，AI 步骤没有教学护栏，Day-2 运维只写在文字里。

v4.2.0 **静水深流（Still Waters, Living Currents）** 在同一套同构内核上增加三块教学界面：带时间旅行回放的可视化 BPMN 2.0 建模器、智能体 × BPMS 合规实验室，以及带 Prometheus 与 OpenTelemetry 导出的 Day-2 运维实验室。每一页都是教学模拟，不是 IBM 软件。

## 2. 问题

- 读者可以导入 BPMN，却不能在手机上亲手画出开始事件、网关和用户任务。
- 实例跑完后，Monitor 只显示终点。没有人能顺着事件日志往回走，看清哪一个管道字段变了。
- 银行和保险会问：智能体怎样待在确定性流程里，而又不成为记录系统。
- 运维会问：v2 上线后在途实例怎么办，Storage Cleaner、服务质量和平静的值班台上的指标长什么样。

## 3. 给谁用

| 角色 | 在 v4.2.0 里做什么 |
| --- | --- |
| 流程开发 | 画模型、校验、部署并运行、分享链接 |
| 运维 | 回放实例，只在映射安全时迁移，看负载图 |
| 合规 / 业务分析 | 跑理赔、AML/KYC 和信贷模板；把低置信度升级给人 |
| 讲师 | 在手机上打开三个实验室，可离线，中英文均可 |
| 平台工程师 | 从 `examples/bpms-server` 抓取 `/metrics` 并下载 OTLP JSON |

## 4. 目标与非目标

**目标**

1. 读者能在浏览器里建模、运行、回放、给智能体步骤加护栏，并练习 Day-2 运维；可离线，中英文均可。
2. 内核保持同构：同一套模块在页面和 Node 里运行。
3. 护栏是确定性的：schema、预算、超时、重试、熔断、DMN 闸门、人工任务、不可变审计。
4. 版本共存和迁移保持诚实：除非显式映射安全，否则 v1 实例在 v1 上跑完。
5. 可观测性使用标准 Prometheus 文本和 OTLP JSON；教学服务器零 npm 运行时依赖。

**非目标**

- 这不是 IBM 软件，也不运行 IBM Process Engine、Task Engine 或 Monitor。
- 默认智能体是离线教学模拟器，不是生产大模型。
- 建模器不是 Designer 的像素复制。
- 指标和轨迹描述的是教学服务器，不是客户环境。

## 5. 功能需求

### 支柱 1 — 可视化建模器与时间旅行回放（`engine.html`）

- 面板：开始事件、服务任务、用户任务、规则任务（DMN）、排他网关、并行网关、定时事件、边界错误事件、结束事件。
- 拖动节点、点击连接顺序流（条件或 Default）、检查名称、类型、处理程序、SLA/定时、重试和错误边界目标。
- 实时校验：缺少开始/结束、孤儿节点、排他网关缺少 Default、重复 ID。诊断可点击。
- BPMN 2.0 XML 双向转换（`importBpmnXml` / `exportBpmnXml`），一键部署并运行到实时内核。
- 时间旅行：`replayAt(events, stepIndex)` 按有序审计日志重建状态。播放、暂停、后退、前进、滑块。高亮活动、完成和失败令牌。显示 `stepIndex - 1` 与 `stepIndex` 之间的管道差异。
- 分享：紧凑的 base64url `#model=` 哈希，带体积保护；复制分享链接；打开时自动加载。

### 支柱 2 — 智能体 × BPMS 护栏（`agent-bpm.html`）

- 同构的 `js/process-engine/agent-step.js`，浏览器和 Node 都能跑。
- 默认：确定性离线模拟器，输出结构化 JSON、置信度、工具轨迹、模拟延迟和令牌数，并可注入低置信度、违反策略、幻觉工具调用和超时。
- 可选自带 OpenAI 兼容 `/v1/chat/completions` 地址、模型和密钥，只留在内存，不写入 localStorage。
- 护栏：JSON schema 校验、令牌/成本预算、超时、重试、熔断、不可变审计记录。
- DMN 闸门检查置信度、金额和合规标记 → 自动批准、自动拒绝，或升级到 Mini Task Engine 用户任务（认领 / 批准 / 拒绝 / 改判）。
- Monitor：查看审计轨迹，修改护栏或载荷，重新提交。
- 模板：保险理赔分流；反洗钱 / KYC 警报调查；对公信贷审批。

### 支柱 3 — Day-2 运维（`ops-lab.html`、`examples/bpms-server`）

- 部署 v1，生成 N 个停在用户任务、等待或定时器上的在途实例。
- 部署 v2（新增步骤、改变网关阈值、更新 SLA）。共存：已有 v1 实例在 v1 上跑完；新实例从 v2 启动。
- 受控迁移：步骤映射表、阻止不安全迁移（例如去掉仍在等待的步骤）的兼容性校验、预演、带审计日志的安全批量迁移。
- 负载发生器：并发、故障率、服务质量（易失 对 持久化 / 审计记录）、Storage Cleaner 保留与批次。纯 SVG 图显示吞吐、P50/P95 延迟、队列深度、死信和审计行增长与回收。
- `GET /metrics` Prometheus 文本：`bpms_instances_started_total`、`bpms_instances_completed_total`、`bpms_instances_failed_total`、`bpms_step_duration_ms_bucket`、`bpms_dlq_depth`、`bpms_active_instances`。
- `GET /telemetry/otlp` OTLP JSON（`resourceSpans` → `scopeSpans` → `spans`，含 `traceId`、`spanId`、`parentSpanId`）。
- `examples/bpms-server/observability/`：`docker-compose.yml`、`prometheus.yml`、`grafana-dashboard.json`、README。

## 6. 非功能需求

- 浏览器页面零外部运行时依赖。
- 手机优先；英文和中文（`I18N`）；离线 `sw.js`。
- 作者署名 Daniel Yuanpeng Xu；每个实验室都写明“教学模拟，不是 IBM 软件”。
- 每个函数的 McCabe 圈复杂度 ≤ 15。
- 已核实的 IBM 事实只引用现有 `js/knowledge.js` 编号（`engine.01`、`engine.07`、`engine-ops.01`、`engine-ops.03`、`diagnose.03`、`diagnose.04`、`diagnose.05`、`diagnose.06`、`repair.06`）。不新增 IBM 主张。

## 7. 架构

```
engine.html ── studio-ui.js ── modeler.js / replay.js / share.js
                 │
                 └── 内核审计日志（每条事件带管道快照）
agent-bpm.html ── agent-step.js ── dmn.js ── Mini Task Engine
ops-lab.html ── ops.js ── 浏览器内核
examples/bpms-server ── metrics.js / otlp.js ── GET /metrics、GET /telemetry/otlp
```

内核仍是令牌的事实来源。回放是对审计日志的纯折叠。智能体适配器是服务形态的函数，不是第二套引擎。版本化定义使用不同 ID（`OpsClaim:v1`、`OpsClaim:v2`），共存时不会覆盖正在运行的模型。

## 8. 安全与免责边界

- 教学模拟，不是 IBM 软件。与 IBM 无关。
- 自带 API 密钥只留在页面内存，不写入 localStorage、Cookie 或教学服务器。
- 离线模拟器只用合成数据。
- 分享链接把模型 JSON 放在 URL 哈希里；体积保护会拒绝过大的模型。
- Prometheus 和 OTLP 接口暴露的是教学服务器计数，不是客户数据。

## 9. 验收

| # | 标准 | 检查 |
| --- | --- | --- |
| 1 | 建模器校验、BPMN 往返、分享哈希、回放和管道差异 | `tests/modeler_replay.test.mjs` |
| 2 | 智能体 schema、边缘情况、预算、熔断、DMN 闸门 | `tests/agent_step.test.mjs` |
| 3 | 版本共存、不安全迁移拦截、负载一轮、Prometheus 与 OTLP 形状 | `tests/ops_lab.test.mjs` |
| 4 | 教学服务器上的 `/metrics` 和 `/telemetry/otlp` | `examples/bpms-server/e2e.js` |
| 5 | 建模器与时间旅行、agent-bpm、ops-lab，中英文，桌面和手机 | `tests/v42_play.py` |
| 6 | 页面字符串双语 | `tests/check_bilingual_labs.mjs` |
| 7 | 事实目录和来源清单保持绿色 | `tests/check_bilingual_kb.mjs`、`tests/check_sources.mjs`、`tests/check_fact_age.mjs`、`tools/verify_fact_claims.py` |

## 10. 仍由作者完成的事

发布 v4.2.0 的 GitHub Release，以及之后对三个新实验室的用户测试。
