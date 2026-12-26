# 参与开发指南

从仓库 README 移到这里。简短的 [README](../README.zh-CN.md) 指向本页。

[English](CONTRIBUTING.md) | **中文**

## 参与开发

<details>
<summary><b>快速开始</b></summary>

**本地查看**

```bash
git clone https://github.com/Xudaniel/webmethods-bpms-academy.git
cd webmethods-bpms-academy
python3 -m http.server 8000
# 打开 http://localhost:8000
```

大多数浏览器也可以直接打开 `index.html`；用本地服务器可以避免加载 CSV 时的文件路径限制。

**通过 GitHub Pages 发布**

1. 进入仓库 **Settings → Pages**。
2. **Source** 选 Deploy from a branch → `main` / `(root)`。
3. 网站地址为 <https://xudaniel.github.io/webmethods-bpms-academy/>。

**浏览器支持：** 最新版 Chrome、Edge、Firefox、Safari，桌面和手机均可。不加载任何外部库或字体。

</details>

<details>
<summary><b>项目结构</b></summary>

根目录：`webmethods-bpms-academy/`

- `index.html` — 互动版
- `read.html` — 阅读版：一页读完，附图和带答案的测验
- `brief.html` — 银行与保险的一页式高管简报（可打印成 PDF）
- `kit.html` — 不插电课堂套件：棋盘、卡片、审计日志表和主持人说明（打印用）
- `play.html` — BPMS 闯关：独立的六关小游戏课程（单个文件，可离线，中英文）
- `run.html` — 在真引擎上跑：真正的 Process Engine 这条课程页（中英文）
- `upgrade.html` — 升级规划，10.15 → 12.1：倒计时、准备度自查和升级步骤，只用 IBM 官方页面（中英文）；数据在 `js/upgrade-data.js`，渲染在 `js/upgrade.js`，页面文字在 `js/zh/upgrade.js`
- `scenarios.html` — 实战场景 / Solve real problems：四条有出处的场景路径（中英文）；数据在 `js/scenarios-data.js`，渲染在 `js/scenarios.js`，页面文字在 `js/zh/scenarios.js`
- `js/ibm-sources.js` — 升级规划和实战场景引用的 IBM 页面统一清单；`js/upgrade-data.js` 和 `js/scenarios-data.js` 按键名从中挑选，自己不写网址
- `js/verified.js` — 「最近一次对照 IBM 官方页面核对」日期；由 `python3 tools/verify_fact_claims.py --stamp` 写入，不要手改
- `LICENSE`（MIT，代码）和 `LICENSE-CONTENT.md`（CC BY 4.0，内容）
- `README.md` — 英文说明
- `README.zh-CN.md` — 中文说明（本文件）
- `CHANGELOG.md` — 版本更新日志
- `manifest.webmanifest` — 存成 App（名称、图标、主题色）
- `sw.js` — 离线支持（优先联网，断网时用缓存）
- `assets/` — App 图标、二维码、示意图（SVG）、README 截图
- `docs/`
  - `PRD.md`、`PRD.zh-CN.md` — 产品需求文档（英文、中文）
  - `USER-TESTING.md` — 20 分钟用户测试脚本；结果记在 `user-tests/RESULTS.md`
- `css/`
  - `styles.css` — 布局、组件、手机适配
  - `read.css` — 阅读版：图示和打印样式
- `js/`
  - `content.js` — 课程内容和资料来源
  - `knowledge.js` — IBM webMethods 知识库：产品家族、附出处的主题、补充术语和测验
  - `howto.js` — 如何使用：角色教程、入门路线、客户演示脚本
  - `lab.js` — 动手实验：30 分钟做出第一个流程
  - `support.js` — 故障排查、角色速查卡与自测、讲课方案
  - `diagrams.js` — 原创 SVG 示意图（服务质量互动图、角色图、实验 BPMN、排查流程图、时间轴）
  - `path.js` — 角色选择与个人路线、可点击的全流程总图
  - `i18n.js` — 中文 / English 切换（?lang=zh），最先加载
  - `zh/` — 中文文本，按区域分文件： core.js、beginner.js、guides.js、 explore.js、labs.js、read.js、kit.js
  - `swipe.js` — 刷卡分类：规则、agent 还是人？（#53）
  - `timemachine.js` — 模拟器下的实例时光机（#51）
  - `drills.js` — 带时钟和出处复盘的值班演练（#50）
  - `review.js` — 复习本：答错的题按时回来（#76）
  - `search.js` — 全站搜索，在浏览器里完成，中英文（#77）
  - `words.js` — 点术语看大白话解释、新手模式
  - `basics.js` — 基础 101：十二节基础课和自测
  - `crash.js` — 10 分钟速成：五步和三道自测
  - `decision-lab.js` — 决策实验室：决策表、改规则与改流程对比、规则配置陷阱
  - `capstone.js` — 综合练习：女装店换季打折审批（agent、规则、经理、流程）
  - `controls.js` — 面向受监管行业的控制：控制项、监管框架、证据
  - `pro.js` — 专业模式（页头开关或 ?mode=pro）
  - `brief.js` — 根据控制对照表生成高管简报
  - `kit.js` — 生成课堂套件：棋盘、卡片、日志表和参考答案
  - `fun.js` — 阅读时间、学习进度、徽章、「你知道吗」
  - `mobile.js` — 手机指南、栏目菜单、上一页/下一页、回到顶部、离线支持
  - `explainer.js` — 「从这里开始」的内容（作者观点已标注）
  - `explainer-app.js` — 「从这里开始」的互动逻辑
  - `app.js` — 导航、模拟器、扫描实验室、术语搜索、测验
  - `read.js` — 用同一份内容生成阅读版
- `tools/`
  - `build_diagrams.js` — 由 js/diagrams.js 生成 assets/diagrams/*.svg
  - `agent_scan.py` — 扫描方法的 Python 版本
  - `verify_official.py` — 逐个打开 v3.1 内容所依据的 IBM 官方页面，确认支撑它的原文还在（`python3 tools/verify_official.py`）
  - `make_synthetic.py`
- `tests/`
  - `check_bilingual_kb.mjs` — 知识库中英字段成对、条数一致
  - `check_bilingual_scenarios.mjs` — 实战场景中英字段成对，出处为 IBM（或 IBM GitHub）
  - `check_sources.mjs` — 统一的 IBM 来源清单：同一网址不重复声明；升级规划和实战场景不在 `js/ibm-sources.js` 之外声明网址；知识库没有完全重复的来源
  - `run_for_real_verify.py` — 「在真引擎上跑」文件交叉核对（无需 IBM 授权）
  - `smoke_test.py` — 用无头浏览器检查每个栏目

</details>

<details>
<summary><b>如何修改内容</b></summary>

课程文字集中在 `js/content.js` 的 `window.ACADEMY` 对象里，「从这里开始」的文字在 `js/explainer.js` 的 `window.EXPLAINER` 里。改内容通常不需要动布局或逻辑。

- `architecture`\
  结构：`{ id, name, role, text, tip }[]`\
  显示位置：架构组件
- `auditTables`\
  结构：`[表名, 说明][]`\
  显示位置：架构 → Process Audit 表
- `lifecycle`\
  结构：`[阶段, 说明][]`\
  显示位置：生命周期
- `lifecycleDates`\
  结构：`[事件, 日期][]`\
  显示位置：生命周期 → 版本日期表
- `bpmn`\
  结构：`{ group, items: [名称, 说明][] }[]`\
  显示位置：BPMN
- `patterns`\
  结构：`{ name, tag, problem, solution, when }[]`\
  显示位置：设计模式
- `cases`\
  结构：`{ name, flow: string[], lesson }[]`\
  显示位置：实例
- `glossary`\
  结构：`[术语, 定义][]`\
  显示位置：术语表
- `market`\
  结构：`{ sizing, signals, takeaways }`\
  显示位置：市场
- `quiz`\
  结构：`{ q, a: string[], c: 正确选项序号, e: 解析 }[]`\
  显示位置：测验
- `sources`\
  结构：`[标题, 链接][]`\
  显示位置：市场 → 资料来源

知识库在 `js/knowledge.js` 的 `window.KNOWLEDGE` 里。**事实是一份目录：** 每条为 `{ id, en, zh, sources: 编号[], reviewed }`（如 `releases.01`）。主题为 `{ id, title/summary/practice: { en, zh }, facts[], sources, reviewed, image?, official? }`，产品家族为 `{ name: { en, zh }, role: { en, zh } }`。文件末尾按 `window.LANG` 解析，事实解析后是 `{ id, text, sources, reviewed }`。**不要再**把主题译文写进 `js/zh/guides.js`。

内容规则：每个事实都要附公开出处；日期一律写绝对日期；不得加入客户名称、收入数字或非公开资料；每条事实都要有稳定 `id`、`en`/`zh` 和 `reviewed`。改知识库前请运行 `node tests/check_bilingual_kb.mjs` 和 `python3 tools/verify_fact_claims.py`。

</details>

<details>
<summary><b>测试</b></summary>

```bash
pip install playwright
playwright install chromium
node tests/check_bilingual_kb.mjs
node tests/check_sources.mjs
python3 tools/verify_fact_claims.py
python3 tests/run_for_real_verify.py
python3 tests/smoke_test.py
```

GitHub Actions 会在每个 pull request 上自动运行同一个测试（`.github/workflows/smoke-test.yml`），每次推送到 `main` 也会运行。为 `main` 开启分支保护（要求 `smoke` 检查通过）后，测试失败的改动就无法合并。测试会在本地启动网站，以手机宽度（390 × 844）打开每个栏目，检查标题以 IBM webMethods 开头、知识计数器、产品家族表和附出处的知识主题、入门路线、每个角色教程、演示脚本，以及动手实验和进度记录、故障排查搜索与筛选、角色自测和讲课议程，操作「从这里开始」的各项互动，把模拟器跑完，并用模拟数据运行扫描实验室；同时检查 `read.html` 有五张图、测验与答案数量一致、各章节都有内容。还会检查手机指南、栏目菜单、每个栏目的上一页/下一页、回到顶部按钮、360 像素宽度下各栏目都没有横向溢出，以及 App 图标和离线脚本是否存在。出现任何 JavaScript 错误即判为失败。

</details>

<details>
<summary><b>设计原则</b></summary>

- **新手优先。** 先选角色、看一张图、动手做一件事，细节放在后面。
- **手机优先。** 单栏布局，有「☰ Sections」菜单和「上一页 / 下一页」；360 像素宽也不用左右滑动，还能存成 App。
- **零依赖。** 纯 HTML、CSS 和 JavaScript，无需安装，也不会因为第三方库升级而失效。
- **隐私优先。** 没有统计分析、账号和 cookie。学习进度、徽章和上传的 CSV 都只留在你的浏览器里。离线脚本只缓存本站自己的文件。
- **事实有出处。** 内容来自公开资料，日期写绝对日期，个人观点标注「作者观点」。
- **数字诚实。** 占位假设和模拟数据在出现的地方都有标注。

</details>

<details>
<summary><b>后续计划</b></summary>

**下一步**
- [ ] **练习沙盒：** 做几个简化的练习界面，并清楚标注「示意，非官方界面」，不需要安装环境就能练习接受任务、勾选 Execution Enabled 和热部署规则
- [x] **知识库：** 逐个版本说明从 10.15 到 12.1 有哪些变化
- [ ] **模拟器：** 增加计时升级和并行网关场景

**以后**
- [x] 网站界面中文版（#68）
- [x] 从 webMethods Business Rules 迁移到 IBM ODM 决策服务的模块（知识库主题）
- [ ] 扫描实验室：可调整门槛，可导出 CSV

**每次发布前：** 运行 `python3 tools/verify_fact_claims.py --stamp`。引用的 IBM 原文全部找到时，它会把当天日期和数量写进 `js/verified.js`，升级规划、实战场景和知识库会显示出来。两次发布之间，`.github/workflows/ibm-check.yml` 每周一自动复核一次；有原文找不到就开一个带 `ibm-docs-drift` 标签的 issue，复核重新通过后自动关闭。

**v4.0.0 已完成：** BPM 沙盒（`sandbox.html`）。引擎在 `js/sandbox/engine.js`（不依赖 DOM），数据和任务在 `js/sandbox/data.js`，界面在 `js/sandbox/app.js`。要修改某条行为：先找到 IBM 的原文句子，把它加到 `tools/verify_official.py` 的 `SANDBOX_CHECKS` 里，再改引擎，在 `tests/sandbox_engine.test.mjs` 里加一个以这条行为命名的测试，并在对应标签页的"真实产品是怎么做的"列表里标出页面（`data.js` 里的 `real`，键来自 `js/ibm-sources.js`）。IBM 页面没有说明的地方，要在"这个沙盒做了哪些简化"里写明。运行 `node tests/sandbox_engine.test.mjs` 和 `python3 tests/sandbox_play.py`。不要复制任何 IBM 的界面、图标或标志。

**v3.5.0 已完成：** 知识库每条事实的编号都能打开预先填好的「报告一条事实」issue 表单（`.github/ISSUE_TEMPLATE/fact-report.yml`）；用户测试改为 20 分钟，新增升级任务和核对事实任务；结果记在 `docs/user-tests/RESULTS.md`。

**v3.4.0 已完成：** 统一的 IBM 来源清单（`js/ibm-sources.js`、`tests/check_sources.mjs`）；每周 IBM 文档复核；「最近一次核对」日期；升级规划的准备度报告（打印、PDF、Markdown）；内容采用 CC BY 4.0、代码采用 MIT；实战场景的步骤按编号引用事实目录（#136）。

**v3.3.0 已完成：** 知识库事实改成目录（`id`、`en`、`zh`、`sources`、`reviewed`），由 `tools/verify_fact_claims.py` 复核；首页按四个产品排列，升级规划和场景合成「实战场景」一档。

**v3.2.0 已完成：** 实战场景 / Solve real problems（`scenarios.html`）、双语数据、CI 对等检查、正门与身份路线链接。

**v3.1.1 已完成：** 知识库的中英文放进 `js/knowledge.js` 同一个文件，并有 CI 检查；Run it for real 加了不需要 IBM 授权的校验（#125）。

**v3.1.0 已完成：** 升级规划（`upgrade.html`），以及补丁、用户和登录、容器、高可用和备份四个知识主题，全部来自 IBM 官方页面；`tools/verify_official.py` 可以复核。

**v3.0.2 已完成：** 所有文档链接都换成核对过的 IBM 页面，事实也按这些页面重新核对（#120；日志见 `docs/link-audit-2026-11-29.txt`）。

**v3.0.1 已完成：** 每个页面都以英文为正式默认语言，中文一键切换（#117）；11.1 的事实改为引用 IBM 官方生命周期页面。

**v3.0.0 已完成：** 「在真引擎上跑」（`run.html`、`examples/run-for-real/`）：从模拟器走到一台有出处的 BPM 12.1 Process Engine；README 收成一屏，长指南、参与开发和资料来源挪到 `docs/`。

**v2.7.0 已完成：** 新增游戏课程「BPMS Quest」（`play.html`），一个文件离线可玩，六关、星级和证书；十个知识库主题加了动手小工具（汇合实验、任务生命周期、投票计算器、Code Engine 选择器、CSV 导入实验、重提交实验、支持期时间线、发票匹配器、归档运行说明、哪个版本生效、任务规则小游戏）和「先猜再看」题；测验正确答案均匀分布到四个位置；调用活动和边界事件两条事实改按文档原话。

**v2.6.0 已完成：** 新增综合练习「女装店换季打折审批」（agent 提建议、三条规则判断、经理批或计时升级、每一步留审计记录；共 26 个栏目），以及三个新增或扩充的知识库主题：「在 IBM Cloud 上部署决策服务」「流程设计构件」和扩充后的「Task Engine 和人的工作」（21 个主题、165 条事实、50 个术语、41 道题）。

**v2.5.0 已完成：** 新增有出处的知识库主题「Business Rules 实战」（19 个主题、142 条事实）：数据模型和 Sync Data Model、事件规则要放进规则集、用 Run As 本地测试、数据提供服务和校验服务、CSV 导入、Integration Server 的 REST invoke 服务及其缺输入的默认处理、把审计写进数据库；术语表 46 个，测验 36 题（#104）。

**v2.4.0 已完成：** 不插电课堂套件（#54）；知识库扩展到 18 个有出处的主题、133 条事实，包括迁移到 IBM ODM、从 10.15 到 12.1 的变化；手机友好的 README；15 分钟用户测试套件；重写 PRD 并发布中文版。

**v2.3.0 已完成：** 全站中文版（#68）；全站搜索；复习本（间隔复习）；值班演练、实例时光机和刷卡分类；知识库扩展到 11 个有出处的主题、72 条事实；优化入门页（三个演示）。

**v2.2.0 已完成：** 给完全零基础的人的「10 分钟速成」：5 步、5 张图、3 道自测题；「新手」路线的第一步。

**v2.1.0 已完成：** 面向受监管行业的合规控制；专业模式；银行与保险的一页高管简报；知识主题标注复核日期。

**v2.0.0 已完成：** 修图闯关（五关拼图）；Mia 的申请单，一个贯穿整门课的故事；新增 11 张示意图；知识库新增 Monitor/Optimize 与「从 10.15 升级」两个主题；规则配置陷阱附上出处；每个 PR 自动跑冒烟测试。

**v1.3.0 已完成：** 基础 101、决策实验室。

**v1.2.0 已完成：** 点术语看大白话解释、新手模式。

**v1.1.0 已完成：** 角色路线、全流程总图、动手实验、故障排查、速查卡与自测、讲课方案、手机 App 与离线使用、阅读时间、14 张示意图、徽章，以及作者署名。详见[更新日志](../CHANGELOG.md)。

</details>

<details>
<summary><b>参与贡献</b></summary>

欢迎提交 issue 和 pull request。请保持改动小而聚焦，新增事实需附公开出处，提交前运行 `tests/smoke_test.py`，并且不要包含机密或客户数据。

**找真实用户试一试：**按[20 分钟用户测试](USER-TESTING.md#中文20-分钟用户测试)做一次，用[反馈表](https://github.com/Xudaniel/webmethods-bpms-academy/issues/new?template=feedback.yml)提交结果。

</details>
