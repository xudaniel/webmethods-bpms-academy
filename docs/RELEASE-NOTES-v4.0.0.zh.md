# IBM webMethods BPMS 学院 4.0.0：BPM 沙盒

**2026 年 12 月 10 日 · Daniel Yuanpeng Xu**

[English](RELEASE-NOTES-v4.0.0.md) · **中文**

4.0.0 是第一个能让你在学院里真正"用"一套 BPM 的版本，而不只是读。用手机或电脑打开 [BPM 沙盒](https://xudaniel.github.io/webmethods-bpms-academy/sandbox.html?lang=zh) 就行。不用安装，不用账号，离线也能用。

## 你能做什么

真实的 IBM webMethods BPM 安装里有的应用，沙盒里都有，还有六个可以切换登录的人。

| 标签页 | 你可以 |
| --- | --- |
| **Request** | 提交采购申请，也就是发布启动流程的那份文档 |
| **Designer** | 在流程图上修改流程模型，看 Problems，**Build and upload for execution**，启用新版本，设置 Minimum Logging Level 和服务质量 |
| **My Inbox** | 以经理或总监身份对任务做 Accept、Release、Delegate、Submit、Complete |
| **Monitor** | 找到实例，看它的流程图、Step Summary 和 pipeline；Suspend、Resume、Stop；从某一步 Resubmit；启用或停用模型版本；修改日志级别 |
| **Rules** | 编辑决策表、测试、Hot Deploy |
| **Server** | 让某个服务出错，重启服务器，读服务器日志 |
| **任务** | 八个小任务，你边做它边自动打勾 |

### 八个任务

1. **跑通第一个流程。** 小额申请不需要人参与就走完。
2. **以真人身份审批。** 大一点的申请会停在经理的收件箱里。
3. **为什么没有启动？** 没有启用任何版本；表单说不出原因，服务器日志可以。
4. **不找开发也能改政策。** 改规则、Hot Deploy，不用重新生成。
5. **修复失败的实例。** 一个服务挂了；修好它，再重新提交失败的那一步。
6. **没人处理。** 任务过期，决定权交给总监。
7. **重启服务器。** 哪些实例能活下来，取决于 Volatile Tracking。
8. **Monitor 能记住多少？** 日志级别决定你事后能看到什么。

## 和产品一样的逻辑

引擎遵循 IBM 公开文档里 webMethods BPM 12.1 的行为。你会遇到的几条规则：

- 生成的版本**不会自动启用**，而且同一时间只有一个版本启用。
- 排他网关没有条件成立、又没有 **Default** 连线时，会出现运行时异常。
- 一个步骤失败后，其他分支仍然走到各自的终点。还在等的那个 join 显示 **Unsatisfied Join**。
- 失败的步骤总是可以重新提交。Completed 实例的某一步，只有在实例启动**之前**就允许了重新提交，才能重新提交。
- 被 Accept 的任务仍然留在其他被分配者的收件箱里，并标明已被谁接受。
- Monitor 不能把日志级别设得低于 Designer 里的 **Minimum Logging Level**。

每个标签页都有一个**"真实产品是怎么做的"**折叠框：共 33 条，每条都写明出自哪个 IBM 页面（共 43 个页面）。

有一个发现，就算你从不打开沙盒也值得知道：在 IBM 的"支持的边界事件"表格里，**用户任务不支持计时器边界事件**。所以沙盒按文档支持的方式来做：任务过期，它的状态交给流程，由网关来判断。

## 名称一样，设计是自己的

沙盒使用产品自己的名称、菜单路径、状态和操作，所以学到的东西能直接用。它**没有**复制 IBM 的界面、图标或标志：布局和颜色是学院自己的，每个标签页都写明这是教学模拟、不是 IBM 软件。原因见 [PRD-v4.0.0.zh.md](PRD-v4.0.0.zh.md) 第 6 节。

**"这个沙盒做了哪些简化"**就列在页面上：一个模型、一张决策表，没有子流程、关联和边界事件，还有几处 IBM 页面没有说明、沙盒用了自己约定的地方。

## 如何保持正确

- 引擎规则所依据的 **55 句原文（分布在 27 个 IBM 页面上）**都在每周的 IBM 检查里（其中 45 句、23 个页面是这次新加的）。检查现在共覆盖 **120 个 IBM 官方页面上的 213 句原文**；2026 年 12 月 10 日全部找到。
- **32 个引擎测试**（`tests/sandbox_engine.test.mjs`），每个都以它保护的那条文档行为命名。
- **完整通关测试**（`tests/sandbox_play.py`）：每个 pull request 都会在 360 像素宽度下用中英文把八个任务走一遍。

## 这个版本还有

- 首页的第二档产品现在是**沙盒、闯关和实验**，手机菜单里也有沙盒入口。
- `tests/check_sources.mjs` 已包含沙盒：它的 43 个 IBM 页面都取自 `js/ibm-sources.js` 这份共享清单，清单现有 81 个页面。
- 版本号为 **v4.0.0**。

产品需求文档：[PRD-v4.0.0.zh.md](PRD-v4.0.0.zh.md) · [English](PRD-v4.0.0.md)。工作项：epic [#153](https://github.com/xudaniel/webmethods-bpms-academy/issues/153) 和 stories #139 到 #148。完整列表：[CHANGELOG.md](../CHANGELOG.md)。

## 试一试

```bash
git clone https://github.com/Xudaniel/webmethods-bpms-academy.git
cd webmethods-bpms-academy
python3 -m http.server 8000   # 然后打开 http://localhost:8000/sandbox.html?lang=zh
```

*Daniel Yuanpeng Xu 的个人项目。与 IBM、Software AG 或任何 IBM 竞争对手无关，也未获其赞助或认可。只使用公开的 IBM 官方来源；不含客户数据。*
