# IBM webMethods BPMS 学院 4.2.0：静水深流（Still Waters, Living Currents）

**2026 年 12 月 27 日 · Daniel Yuanpeng Xu**

[English](RELEASE-NOTES-v4.2.0.md) · **中文**

静水保住河床的形状，流动的才是推船的那一股。v4.2.0 让教学内核保持安静，让你看见令牌、智能体和值班台如何移动。用手机或电脑打开 [Process Engine 工作室](https://xudaniel.github.io/webmethods-bpms-academy/engine.html?lang=zh) 就行。不用安装，不用账号，离线也能用。每个实验室都是教学模拟，不是 IBM 软件。

对比：[v4.1.0...v4.2.0](https://github.com/xudaniel/webmethods-bpms-academy/compare/v4.1.0...v4.2.0)。

## 你能做什么

| 页面 | 你可以 |
| --- | --- |
| **[Process Engine 工作室](https://xudaniel.github.io/webmethods-bpms-academy/engine.html?lang=zh)** | 画 BPMN 模型、校验、部署并运行、分享链接，再按事件回放实例并阅读管道差异 |
| **[智能体护栏实验室](https://xudaniel.github.io/webmethods-bpms-academy/agent-bpm.html?lang=zh)** | 为理赔、AML/KYC 或信贷运行离线教学智能体；把 JSON 交给 DMN 闸门；升级到人工任务；查看审计并重新提交 |
| **[Day-2 运维实验室](https://xudaniel.github.io/webmethods-bpms-academy/ops-lab.html?lang=zh)** | 让 v1 实例继续跑、部署 v2、预演迁移、产生负载、看 SVG 图、下载 OTLP JSON |

### 可视化 BPMN 2.0 建模器与时间旅行回放

`engine.html` 增加建模器页：面板、拖动、连线、检查器、结构校验、BPMN XML 导入/导出、部署并运行，以及复制分享链接（`#model=`）。Monitor 增加播放 / 暂停 / 后退 / 前进和滑块。`replayAt(events, stepIndex)` 按内核审计日志重建状态，并显示管道差异。

### 智能体 × BPMS 合规与护栏

`agent-bpm.html` 和 `js/process-engine/agent-step.js` 可在浏览器和 Node 中运行。默认智能体是确定性离线模拟器。可选的 OpenAI 兼容接口只留在内存里。每次调用都包着 schema、预算、超时、重试和熔断。三个受监管模板把例外交给 Mini Task Engine。

### Day-2 运维、Prometheus 与 OTLP

`ops-lab.html` 展示共存与受控迁移、负载发生器、Storage Cleaner 回收和纯 SVG 图。`examples/bpms-server` 增加 `GET /metrics` 和 `GET /telemetry/otlp`。Prometheus 与 Grafana 起步文件在 `examples/bpms-server/observability/`。

## 试一下

```bash
git clone https://github.com/Xudaniel/webmethods-bpms-academy.git
cd webmethods-bpms-academy
python3 -m http.server 8000   # 然后打开 http://localhost:8000/engine.html?lang=zh
node examples/bpms-server/server.js   # GET /metrics 与 GET /telemetry/otlp
```

*Daniel Yuanpeng Xu 的个人项目。与 IBM、Software AG 或任何 IBM 竞争对手均无关联，也未获其赞助或认可。只使用公开的 IBM 官方来源；不含客户数据。教学模拟，不是 IBM 软件。*
