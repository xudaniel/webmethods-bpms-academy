# IBM webMethods BPMS Academy 3.0.0

**29 November 2026 · Daniel Yuanpeng Xu**

**English** · [中文摘要](#中文摘要)

3.0.0 is the release where the course stops at the edge of a real Process Engine, and where a new visitor can see where to start.

## Run it for real

Until now, finishing the loan simulator, the 30-minute lab or BPMS Quest meant you had never touched a Process Engine. 3.0.0 adds that next step.

[Run it for real](../run.html) walks from the browser to a minimal **IBM webMethods BPM 12.1** runtime:

- Microservices Runtime with the Process Engine package `WmPRT` and Monitor
- Universal Messaging
- PostgreSQL, with a Process Engine database, a Process Audit database and an Archive database

The files are in [`examples/run-for-real/`](../examples/run-for-real/README.md): Docker Compose, a configuration-variables template, scripts for Database Component Configurator and the two Process Engine topics (`PEBroadcastTopic`, `PERestartTopic`), and a Helm values sketch copied from IBM's published [process-engine example](https://github.com/IBM/webmethods-helm-charts/blob/main/microservicesruntime/examples/process-engine/README.md).

The image is one you build. The product codes in that example are `MSC,wmprt,PIEContainerExternalRDBMS,Monitor`. The certified 12.1 Microservices Runtime image on `cp.icr.io` is not that image: IBM's Docker guide says it does not include external database drivers, and Deployer 12.1 says `WmPRT` is installed by the installer, not deployed afterwards. Universal Messaging 12.1 is pulled as `cp.icr.io/cp/webmethods/universalmessaging/universalmessaging-server:12.1`. The helm chart's own registry, containers.webmethods.io (`sagcr.azurecr.io`), is documented with a default tag of 10.15. The guide names both and does not treat them as the same catalog.

You need an entitlement, a license file, and Database Component Configurator. Login, the DCC commands, how to tell that the server is up, and `./scripts/down.sh` are in the guide. My webMethods Server, the Task Engine and Business Rules are not in this stack. The purchase-approval lab's inbox and the decision lab's Hot Deploy need those products. The page says so, and it does not ship a Designer project that has not been opened in Designer.

Where a public page did not confirm a command, a tag or a component name, the guide says "not verified" instead of filling the gap. This repository did not pull the images.

The track is linked from the developer role path, the lab, the simulator, the BPMS Quest certificate, the sections menu and both READMEs. English and 中文.

## A front door

The README was 778 lines and listed 20 features. It is now about one screen: what the course is, **pick your role** as the only primary action, three screenshots, six ways in, the same disclaimer, the author and the citation.

The long feature list, the course detail, the contributor guide and the source list are in [docs/FEATURES.md](FEATURES.md), [docs/CONTRIBUTING.md](CONTRIBUTING.md) and [docs/SOURCES.md](SOURCES.md), with Chinese twins. Nothing was deleted. Old README headings still resolve, and point at the new page.

On the site, Start here opens on the role picker. The reading version, BPMS Quest, Run it for real, the classroom kit, the executive briefs and the optimization primer sit under **Other ways in**. No page was removed. Every existing section URL still works.

## Install

The live site updates when this release is published from `main`. To read it locally:

```bash
git clone https://github.com/Xudaniel/webmethods-bpms-academy.git
cd webmethods-bpms-academy
python3 -m http.server 8000
```

Open <http://localhost:8000/#start>. The real-engine files are under `examples/run-for-real/` and do not start without an IBM entitlement.

**Cite as:** Xu, Daniel Yuanpeng (2026). *IBM webMethods BPMS Academy* (Version 3.0.0). https://github.com/xudaniel/webmethods-bpms-academy

## 中文摘要

**2026 年 11 月 29 日 · Daniel Yuanpeng Xu**

3.0.0 做了两件事。

**在真引擎上跑。** 贷款模拟器、30 分钟实验和 BPMS 闯关都在浏览器里。这一版加上下一步：一台最小的 IBM webMethods BPM 12.1，包含带 Process Engine（`WmPRT`）的 Microservices Runtime、Universal Messaging 和 PostgreSQL（Process Engine 库、Process Audit 库、Archive 库）。文件在 `examples/run-for-real/`：Docker Compose、配置变量模板、Database Component Configurator 和两个主题（`PEBroadcastTopic`、`PERestartTopic`）的脚本，以及从 IBM 公开的 process-engine 示例抄来的 Helm values 草稿。镜像要你自己按产品代码 `MSC,wmprt,PIEContainerExternalRDBMS,Monitor` 构建。`cp.icr.io` 上的 12.1 认证 MSR 镜像不是这一个。My webMethods Server、Task Engine 和 Business Rules 不在这套里，实验里的收件箱和 Hot Deploy 因此也不在。对不上公开文档的地方写明「没有核实」，不拿猜测填空。中英文都有，从开发人员路线、动手实验、模拟器、闯关证书和 README 链出去。

**正门。** README 从大约 778 行收成一屏：一句话定位、主按钮是「先选身份」、三张截图、六个入口、原来的免责声明、作者和引用。长功能列表、课程详情、参与开发和资料来源挪到 `docs/`，内容没有删。课程打开时先是身份选择；阅读版、闯关、真引擎、课堂套件、高管简报和优化入门是支线。原有页面和栏目链接都还在。
