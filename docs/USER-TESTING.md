# 20-minute user test

A short session to watch one real person use the academy and learn where they get stuck. Run it with three people from different roles before using the site with customers. Author: **Daniel Yuanpeng Xu**.

[中文版](#中文15-分钟用户测试)

## Who to invite

Three people, one from each group. The fourth task suits the customer-facing and operations testers best, but give it to everyone:

| Role | Why |
| --- | --- |
| Someone new to BPMS (a new PM, analyst or intern) | Tests the beginner path |
| Someone who builds or runs processes (developer, admin, support) | Tests the how-to guides and troubleshooting |
| Someone who talks to customers (customer success, sales engineer, PM) | Tests whether the material answers customer questions |

## Ground rules

- Use only the public site. Do not show or discuss customer names, data or internal plans.
- Ask before recording anything. Notes are enough.
- Say: "We are testing the site, not you. Please think aloud."
- Do not help unless they are stuck for more than two minutes. Note where it happened.

## Script (20 minutes)

1. **Set up (1 min).** Open <https://xudaniel.github.io/webmethods-bpms-academy/> on their phone or laptop, in the language they prefer.
2. **Task 1, beginner (4 min).** "You have never used a BPMS. Find out what it does." Success: they finish the 10-minute course and pass its three checks.
3. **Task 2, practitioner (4 min).** "You uploaded a process and it does not start. Find the fix." Success: they reach the answer about enabling the process for execution, by search, troubleshooting or the guides.
4. **Task 3, customer question (3 min).** "A customer asks: where does AI fit without losing control? Find a page you would show them." Success: they reach the agent pattern, the controls for regulated industries or the demo script.
5. **Task 4, upgrade (4 min).** "A customer runs webMethods BPM 10.15 and is still running process instances. Find out when support ends and what they must do about the running instances, then give them something they can take to their team." Success: they reach the upgrade planner, read the 10.15 end-of-support date (31 Oct 2027), tick *Process instances will still be running*, and open the readiness report (printing or downloading it is a bonus).
6. **Fact check (1 min).** "If you thought a fact here was wrong, how would you tell the author?" Success: they find the ⚑ next to a fact's id in the knowledge base, or the *report a problem* link in a page footer. Do not let them submit a test report.
7. **Five questions (4 min).**
   1. Where were you confused or slowed down?
   2. What would you use in your own work?
   3. Did anything look wrong or out of date?
   4. What is missing?
   5. From 0 to 10, how likely are you to share it with a colleague? Who?

## Add-on: the BPM Sandbox (10 minutes, since v4.0)

Run it after the script above or as its own session. Open the [BPM Sandbox](https://xudaniel.github.io/webmethods-bpms-academy/sandbox.html) and say only: "This is a practice BPM system. Do mission 1, then mission 5." Do not explain the tabs.

- **Mission 1** (run your first process). Success: they submit a request and open the Completed instance in Monitor without help.
- **Mission 5** (repair a failed instance). Success: they find the failed step, make the service work again and resubmit. Note whether they notice the *Switch to …* button when a person lacks the privilege.
- Then ask: "Is this IBM's software?" Success: they say no, it is a simulation. If they are unsure, the notice at the top is not doing its job.

Record the minutes per mission, where they got stuck and one quote, in the same feedback form.

## What to record

For each task: time taken, whether they succeeded, where they got stuck and one short quote. Then file the session with the [feedback form](https://github.com/Xudaniel/webmethods-bpms-academy/issues/new?template=feedback.yml), without names, and add one row to the [results log](user-tests/RESULTS.md).

## After three sessions

Fix anything that stopped two or more people. Fix wrong facts at once and cite the source. Note the rest for the roadmap. Write the three findings that matter most at the bottom of the [results log](user-tests/RESULTS.md), with the issue or pull request that fixed each one.

---

## 中文：20 分钟用户测试

观察一个真实的人使用学院网站，找出他们卡在哪里。拿去给客户用之前，先找三个不同角色的人各测一次。

**请谁来测：** 一位刚接触 BPMS 的人（新 PM、分析师或实习生），一位做流程开发或运维的人，一位面对客户的人（客户成功、售前或 PM）。

**规则：** 只用公开网站，不展示、不讨论客户名称、数据和内部计划；录音录屏要先征得同意，记笔记就够；开场说"我们测的是网站，不是你，请边做边说"；卡住超过两分钟再帮忙，并记下卡在哪里。

**流程（20 分钟）：**

1. **准备（1 分钟）：** 用对方的手机或电脑打开网站，选对方习惯的语言。
2. **任务 1，零基础（4 分钟）：** "你从没用过 BPMS，弄清楚它是做什么的。" 完成标准：做完 10 分钟速成并答对三道自测题。
3. **任务 2，实操（4 分钟）：** "你上传了一个流程，但它启动不了，找到解决办法。" 完成标准：通过搜索、故障排查或操作指南找到"启用执行"的答案。
4. **任务 3，客户问题（3 分钟）：** "客户问：AI 放在哪里才不会失控？找一页你会拿给客户看的内容。" 完成标准：找到 agent 模式、受监管行业的合规控制或客户演示脚本。
5. **任务 4，升级（4 分钟）：** "客户在用 webMethods BPM 10.15，而且还有正在运行的流程实例。查出支持什么时候结束、运行中的实例要怎么处理，再给他一份可以带回团队的材料。" 完成标准：找到升级规划，读出 10.15 支持结束日期（2027 年 10 月 31 日），勾选「升级时仍有流程实例在运行」，并打开准备度报告（打印或下载算加分）。这一项最适合面对客户和做运维的测试者，但每个人都做。
6. **核对事实（1 分钟）：** "如果你觉得这里某条事实不对，你会怎么告诉作者？" 完成标准：找到知识库里事实编号旁边的 ⚑，或页面底部的 *report a problem* 链接。不要让对方真的提交测试报告。
7. **五个问题（4 分钟）：** 哪里让你困惑或变慢？哪些内容你工作中会用？有没有看起来错误或过时的地方？缺什么？0 到 10 分，你多愿意推荐给同事？推荐给谁？

**加测：BPM 沙盒（10 分钟，v4.0 起）：** 可以接在上面的流程之后，也可以单独做一次。打开 [BPM 沙盒](https://xudaniel.github.io/webmethods-bpms-academy/sandbox.html?lang=zh)，只说一句："这是一套用来练习的 BPM 系统。先做任务 1，再做任务 5。"不要解释各个标签页。任务 1 的完成标准：不用帮忙就提交申请，并在 Monitor 里打开 Completed 的实例。任务 5 的完成标准：找到失败的步骤，让服务恢复，再重新提交；留意对方有没有注意到权限不够时出现的"切换到…"按钮。最后问一句："这是 IBM 的软件吗？"完成标准：对方回答不是，是模拟。如果对方不确定，说明页面顶部的提示没起作用。每个任务的用时、卡在哪里、一句原话，记在同一张反馈表里。

**记录：** 每个任务的用时、是否完成、卡在哪里、一句原话。之后用[反馈表](https://github.com/Xudaniel/webmethods-bpms-academy/issues/new?template=feedback.yml)提交，不写姓名，并在[结果记录](user-tests/RESULTS.md)里加一行。

**三次之后：** 两个人以上都卡住的地方先改；错误事实立即更正并标出处；其余记入路线图。把最重要的三条发现写在[结果记录](user-tests/RESULTS.md)最下面，并注明修复它的 issue 或 pull request。
