# Changelog

All notable changes to the IBM webMethods BPMS Academy. Author: **Daniel Yuanpeng Xu**.
Versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- Process Engine modeler now draws inclusive gateways, subprocesses, call activities, loops with Maximum Iterations, and AND join timeouts. The kernel marks a dead or timed-out AND join as Unsatisfied Join and can send a loop overflow to a user task. Citations: process-design.01, process-design.02, process-design.06, process-design.08, process-design.09. Teaching simulation, not IBM software.

## [4.2.0] — 2026-12-27

Still Waters, Living Currents（静水深流）. A visual BPMN 2.0 modeler and time-travel replay on the Process Engine studio, an Agent × BPMS guardrails lab for banking and insurance teaching cases, and a Day-2 operations lab with version coexistence, load charts, Prometheus metrics and OTLP JSON. **Author: Daniel Yuanpeng Xu.**

### Added
- 🎨 **Visual BPMN 2.0 modeler** on `engine.html`: palette, drag, connect, inspector, structural validation, BPMN XML import/export, Deploy & Run, and a shareable `#model=` link.
- ⏪ **Time-travel event replay** in Monitor: Play / Pause / Step Back / Step Forward / slider, token highlighting and Pipeline Diff, rebuilt from the kernel audit log.
- 🛡️ **Agent × BPMS guardrails lab** (`agent-bpm.html`): offline teaching agent, optional in-memory BYO endpoint, DMN gate, Mini Task Engine human review, three regulated templates (claims, AML/KYC, credit).
- 📈 **Day-2 operations lab** (`ops-lab.html`): v1/v2 coexistence, safe migration with dry-run, load generator, Storage Cleaner simulator, SVG charts, OTLP download.
- 📡 **`examples/bpms-server`**: `GET /metrics` (Prometheus) and `GET /telemetry/otlp` (OTLP JSON), plus `observability/` compose files.
- 📄 Bilingual PRD and release notes: `docs/PRD-v4.2.0.md`, `docs/PRD-v4.2.0.zh.md`, `docs/RELEASE-NOTES-v4.2.0.md`, `docs/RELEASE-NOTES-v4.2.0.zh.md`.

### Changed
- Version strings that name the current release (footer, service-worker cache, `CITATION.cff`, badges) are **v4.2.0**. The service worker caches `agent-bpm.html`, `ops-lab.html` and the new Process Engine modules.

### Notes
- Teaching simulations on `engine.html`, `agent-bpm.html` and `ops-lab.html` are not IBM software. Compare: [v4.1.0...v4.2.0](https://github.com/xudaniel/webmethods-bpms-academy/compare/v4.1.0...v4.2.0).

## [4.1.0] — 2026-12-27

Isomorphic Process Engine studio, Mini Task Engine and Approval Inbox, Chaos Lab, 10.15 → 12.1 Migration Assessor, practical Java topics, a JavaScript Process Engine example, five more Basics 101 lessons, four official-IBM-sources-only knowledge topics, and fuller Canada/US disclaimer terms. Since the last published GitHub Release (`v3.4.0`) this also includes the BPM Sandbox (`v4.0.0`) and Report-a-fact (`v3.5.0`). **Author: Daniel Yuanpeng Xu.**

### Added
- ⚙️ **Isomorphic Process Engine studio** (`engine.html`, EN + 中文): the same multi-token kernel runs in the browser (IndexedDB/Memory) or against `examples/bpms-server` on port 8790. BPMN 2.0 import/export, correlation, SLA timers, Monitor resubmit. Teaching simulation, not IBM software.
- 📥 **Task Engine & Approval Inbox** (`tasks.html`, EN + 中文): a teaching Task Engine with claim, release, delegate, complete, SLA escalate/expire and a process that pauses on a user task. Local `/rest/pub/opentask` server in `examples/task-engine-server/`, with an end-to-end script that also runs `TaskEngineRestClient`.
- 🧪 **Chaos Lab** (`chaos.html`, EN + 中文): inject correlation mismatch, duplicate delivery, human-task SLA expiry and UM/JMS retry exhaustion; inspect Monitor views; diagnose, fix and Resubmit. Citations point at verified knowledge-base facts.
- 🧭 **Upgrade & Post-MWS Migration Assessor** (`assessor.html`, EN + 中文): environment profile, risk and effort from verified facts, phased roadmap, Markdown download and copy.

- ☕ **Four knowledge-base topics on practical Java in webMethods BPMS, EN + 中文** (33 topics, 276 facts):
  - **Java services for BPM steps** (`java-services`): IData, IDataCursor, IDataUtil, Service.doInvoke, ServiceException, mapping services, Retry Count and service audit logging.
  - **Calling Process Engine and Monitor from Java** (`java-process-engine`): WmPRT services, `pub.prt.jms:send`, correlation lookup, `logCustomID`, `changeProcessStatus` and an external `Context` client.
  - **Task Engine from Java, Task Client and REST** (`java-task-engine`): `pub.task.taskclient` from Integration Server, and `/rest/pub/opentask` for an outside client.
  - **Java patterns** (`java-patterns`): correlation IDs, idempotent step handlers, JMS producers and consumers, alias retry, and tests that do not need Integration Server.
  - Each topic shows Java examples on the knowledge base and in the reading version. Full sources are in `examples/java-bpms/`. Host names, credentials, package names and queue names are placeholders. `examples/java-bpms/run-tests.sh` compiles and runs the helper classes with a plain JDK.
- 🧠 **8 quiz questions** on those topics, each with a 中文 version (quiz 65 questions), and 6 glossary terms.
- ⚙️ **JavaScript Process Engine example** (`examples/js-process-engine/`): a Node.js backend that deploys and enables a purchase model, starts an instance, waits for a manager and a correlated shipment, fails a service step and resubmits it. Teaching simulation, not IBM software. English and 中文 README.
- 🧱 **Five more Basics 101 lessons** (7 → 12), English and 中文, each with a story, three points, a picture and one check: a message finds its waiting instance by a correlation key; a failed step stops the instance until someone fixes the cause and resubmits; quality of service is the choice between writing status down and keeping it in memory; a new version does not rewrite instances already running; the audit history has to be cleared on a schedule. Four new diagrams. The Basics done badge now asks for all twelve checks.
- 📚 **Four new knowledge-base topics, EN + 中文, each marked "Official IBM sources only"** (29 topics, 240 facts, 8 of them official):
  - **Read a failed or stuck instance** (`diagnose`, 10 facts): instance and step statuses, why Completed is not always clean, Revised, the logging levels and what each lets Monitor show and resubmit, diagnostic logging and its per-instance file, and how to keep logging fast.
  - **Repair and resubmit** (`repair`, 9 facts): what resubmit needs, resubmitting to a remote Integration Server, enabling steps and the performance cost, what resubmit does to iterations, unhandled and handled exceptions, suspended and completed instances.
  - **After the upgrade** (`post-upgrade`, 11 facts): readmes, host names, auto-start, initialising My webMethods Server, Business Rules migration at first start, switching from a clone to the live database, the wrapper `#include` directives, what is not migrated, cluster order.
  - **Running the Process Engine** (`engine-ops`, 11 facts): the Storage Cleaner and its three settings, IBM's two pages that disagree on the Failed Process Expiration default, the event cache, database retries, Dashboard lights, duplicate event detection, `truncateProcessAtRest`.
  - 119 exact sentences from 31 IBM pages are added to the weekly check in `tools/verify_official.py`, so IBM rewording any of them opens a drift issue.
- 🧠 **16 new quiz questions** on those topics, each with a 中文 version (quiz 57 questions). Every quiz question in the knowledge base now carries a `fact` id: after you answer, the explanation ends with "Fact diagnose.06" and links to its topic. `tests/check_bilingual_kb.mjs` fails if a question has no fact id, an unknown one or no 中文 text.
- ⏳ **Review-age warning** (`tests/check_fact_age.mjs`): lists every fact and topic whose `reviewed` date is older than 90 days (`--days N` to change, `--strict` to fail). It runs in the smoke-test workflow and the weekly IBM check and only warns, so a stale date nudges a person without blocking a merge.

### Changed
- Scenario *A process instance is stuck or failed* now takes its status and logging-level wording from the catalog facts (`diagnose.01`, `diagnose.05`, `diagnose.06`) instead of repeating it, and the upgrade, stuck-instance and performance scenarios list the new topics under "Related knowledge topics".
- 📜 **Disclaimer** (`DISCLAIMER.md`, EN + 中文): fuller terms for readers in Canada and the US, covering independence, no product commitments, not professional advice, examples and simulators, privacy, licences, warranty and liability (PR #156).
- Version strings that name the current release (footer, service-worker cache, `CITATION.cff`, badges) are **v4.1.0**. The service worker caches `engine.html`, `tasks.html`, `chaos.html`, `assessor.html` and the Process Engine files.
- 🚀 Manual GitHub Release workflow (`.github/workflows/release.yml`): `workflow_dispatch` with `tag`, `title`, `notes_file` and `prerelease`.

### Fixed
- Links of the form `index.html#kb-<topic>` (used by the scenarios page) landed on Start here. They now open the knowledge base and scroll to the topic.

### Notes
- The last published GitHub Release is `v3.4.0`. BPM Sandbox (`v4.0.0`, PR #154) and Report-a-fact (`v3.5.0`, PR #138) are included in this GitHub Release. Compare: [v3.4.0...v4.1.0](https://github.com/xudaniel/webmethods-bpms-academy/compare/v3.4.0...v4.1.0).
- Teaching simulations on `engine.html`, `tasks.html`, `chaos.html` and `assessor.html` are not IBM software.

## [4.0.0] — 2026-12-10

The BPM Sandbox: a working BPM in the browser. Build a process, approve tasks, change a rule, break a service and repair the instance in Monitor. **Author: Daniel Yuanpeng Xu.**

### Added
- 🧰 **BPM Sandbox** (`sandbox.html`, EN + 中文, phone-first, offline). Seven tabs named after the applications of a real IBM webMethods BPM installation, and six people to sign in as, each with their own roles and privileges:
  - **Request**: submit a purchase request, which publishes the start document.
  - **Designer**: select steps on the diagram; add, change and remove steps and transitions; If Condition and Default; task expiry; version, Minimum Logging Level and quality of service; Problems; **Build and upload for execution**; enable the new version.
  - **My Inbox**: Accept, Release, Delegate, Submit and Complete a task; Data View and Audit View.
  - **Monitor**: Process Instances with filters; Process Instance Detail with the diagram coloured by status, Step Summary, pipeline and Control Actions; Suspend, Resume, Stop; Resubmit from a step with or without an edited pipeline; Business Processes page to enable or disable a model version and change its logging level.
  - **Rules**: edit a decision table (conditions, results, In Effect, order), test it, Hot Deploy, discard changes.
  - **Server**: make a service fail or work again, restart the server, read the server log, reset the sandbox.
  - **Missions**: eight short jobs whose steps tick themselves from the sandbox state: first process, approve as a person, why did it not start, change the policy without a developer, repair a failed instance, nobody answered, restart the server, how much does Monitor remember.
- ⚙️ **A process engine that follows IBM's public 12.1 documentation** (`js/sandbox/engine.js`, no DOM, 32 tests in `tests/sandbox_engine.test.mjs`): builds are not enabled automatically and one version is enabled at a time; exclusive and parallel gateways with Default transitions, dead paths and AND joins; a failed step lets other tracks finish and leaves an *Unsatisfied Join*; statuses Started, Completed, Failed, Suspended, Resumed, Stopped; resubmission rules for failed and completed steps; logging levels 1 to 5 and the Minimum Logging Level; task acceptance, delegation, expiry and the task status as an output a transition can test; Hot Deploy without a rebuild; Volatile Tracking and a server restart.
- 📎 **How the real product does it**: 33 lines across the tabs, each with the IBM page it comes from (43 pages from the shared list) and the knowledge-base fact where one exists. **What this sandbox simplifies**: ten bullets on the page.
- 🔎 **The documented rules the engine rests on are in the weekly IBM check**: 55 sentences on 27 IBM pages in `tools/verify_official.py` (`--sandbox` checks only these; 45 sentences and 23 pages are new to the check). On 10 Dec 2026: **213 of 213 sentences found on 120 official IBM pages**, 199 facts.
- 🧪 **Playthrough test** (`tests/sandbox_play.py`): all eight missions in English and Chinese at 360 px, the refusals (missing privilege, logging below the minimum, draft rule not live), Designer changes through versions 2 and 3, reload and reset. Both sandbox tests run in CI.
- 📄 `docs/PRD-v4.0.0.md` and `docs/RELEASE-NOTES-v4.0.0.md`, each with a Chinese version.

### Changed
- 🚪 The front door's second product is **Sandbox, quest and lab**; the phone menu links to the sandbox.
- 📚 `js/ibm-sources.js` holds 81 IBM pages (37 new for the sandbox); `tests/check_sources.mjs` counts the sandbox's keys and forbids URLs in its data file.
- Version strings that name the current release (footer, service-worker cache, `CITATION.cff`, badges) are **v4.0.0**. The service worker caches the sandbox's files.

### Notes
- The sandbox uses the product's names, menu paths, statuses and actions from IBM's public documentation. Its visual design is the academy's own; it copies no IBM screen, icon or logo and connects to no server. See `docs/PRD-v4.0.0.md`, section 6.
- A user task takes no timer boundary event in IBM's table of supported boundary events, so the sandbox models a late approval the documented way: the task expires and a gateway tests the task status.

## [3.5.0] — 2026-12-06

Learn from real readers: a way to report a wrong fact, and a user test that covers the new work. **Author: Daniel Yuanpeng Xu.**

### Added
- ⚑ **Report a fact.** In the knowledge base each fact's id (for example `releases.02 ⚑`) is now a link. It opens a GitHub issue form (`.github/ISSUE_TEMPLATE/fact-report.yml`, EN + 中文) with the fact id, topic, the fact's text and the reader's language already filled in. The reader adds what looks wrong and, optionally, a public source. Nothing is sent until they submit on GitHub; the site still stores and sends nothing. A one-line hint above the topics explains it. The upgrade planner and scenario pages have a *report a problem* link in the footer, so their page bodies still link only to IBM.
- 📊 **User test results log** (`docs/user-tests/RESULTS.md`, EN + 中文): one row per session, a target table (two of three testers finish each task without help) and the three findings that matter most. Status: no sessions run yet.

### Changed
- 🧪 **The user test is now 20 minutes** (`docs/USER-TESTING.md`, EN + 中文). New *Task 4, upgrade*: a customer on 10.15 with running instances; find the end-of-support date and give them something to take to their team (success: the readiness report). New *fact check*: find how to report a wrong fact. The feedback form lists both tasks and asks for minutes per task.
- Version strings that name the current release (footer, service-worker cache, `CITATION.cff`, badges) are **v3.5.0**.

## [3.4.0] — 2026-12-06

Stays true, gets used: the official-sources promise is now checked every week, and the upgrade planner gives you something to take into a meeting. **Author: Daniel Yuanpeng Xu.**

### Added
- 📄 **Readiness report** in the upgrade planner (`upgrade.html`, EN + 中文). One document with your answers to the 12 readiness questions, the cited to-dos they create, progress on the 15 upgrade steps, the questions IBM's public pages do not answer, and every IBM source it cites, numbered. Print it, save it as a PDF (only the report prints), or download it as Markdown to email. An optional plan name (for example a team or system) and all ticks stay in the browser.
- 🔁 **Weekly IBM docs check** (`.github/workflows/ibm-check.yml`). Every Monday GitHub Actions runs `tools/verify_fact_claims.py`, which opens each official IBM page and looks for every quoted sentence. If one is missing it opens an issue labelled `ibm-docs-drift` (or comments on the open one) with the log, and it closes that issue when the check passes again.
- 🗓 **"Last checked against IBM's pages" stamp** on the upgrade planner, the scenarios and the knowledge base, in both languages, with the number of quoted sentences and IBM pages. `python3 tools/verify_fact_claims.py --stamp` writes it to `js/verified.js` after a full pass; run it before each release. On 6 Dec 2026: **168 of 168 sentences found on 97 official IBM pages**, 199 facts.
- 📚 **One list of IBM sources** (`js/ibm-sources.js`): the planner and the scenarios pick their 44 IBM pages from it by key instead of each keeping its own copy (3 pages were listed in both). `tests/check_sources.mjs`, now in CI, fails when a URL is declared twice, a data file declares its own URL, a key is unused, or the knowledge base lists the same page twice under the same title.
- ⚖️ **Open licence.** Content (text, facts, diagrams, quizzes, docs) is under **CC BY 4.0** (`LICENSE-CONTENT.md`, EN + 中文): reuse and adapt it for any purpose, including customer meetings and training, with credit to Daniel Yuanpeng Xu. Code is under the **MIT License** (`LICENSE`). IBM's quoted sentences and product names are not covered. Footers, both READMEs, `CITATION.cff` and the PRD say so; the PRD's open licence question is closed.

### Changed
- The planner's header line now says how many IBM pages it was written from; the new stamp gives the date of the last check.
- Version strings that name the current release (footer, service-worker cache, `CITATION.cff`, badges) are **v3.4.0**; the offline cache adds `js/ibm-sources.js` and `js/verified.js`.
- 📇 **Scenario steps cite catalog facts by id.** *Read the clock* (10.15 end of support) and *Key switches* (Optimize Locally, Volatile Transition Documents, Volatile Tracking) now take their wording from the fact catalog (`releases.02`, `engine.05`–`engine.07`) instead of restating it, so a correction in `js/knowledge.js` reaches the scenario page. Each catalog fact shows only its official IBM sources on that page.
- `tests/check_bilingual_scenarios.mjs` fails when a scenario references an unknown catalog id, or a catalog fact with no official IBM source.

### Fixed
- Knowledge base source 108 was an exact copy of source 107 (*Working with Event Rules*, Business Rules 12.1); the topic now cites 107 once. 192 sources.
- `tests/check_bilingual_scenarios.mjs` and `tools/upgrade_fact_catalog.mjs` looked for a resolve marker in `js/knowledge.js` that no longer exists, so the first stopped with an error and the second could not re-run. Both now use the current marker.

## [3.3.1] — 2026-11-30

Notices and small fixes. **Author: Daniel Yuanpeng Xu.**

### Changed
- 🏷️ **One notice everywhere** (#131): every page and print byline says "personal project" and that the site is not affiliated with or endorsed by IBM, Software AG or any IBM competitor, in English and 中文. This now also covers the *Solve real problems* page, which was added after #131 was opened.
- Version strings that name the current release (footer, service-worker cache, `CITATION.cff`, badges) are **v3.3.1**.

### Fixed
- 📝 `docs/link-audit-2026-11-29.txt`: entries [113] and [118] had notes cut off mid-sentence; they now carry the full notes from the link check (#126).
- 📱 The phone guide's QR image (`assets/qr-site.png`) is in the offline cache (#126).

## [3.3.0] — 2026-11-30

A fact catalog, and the academy as four products on the front door. **Author: Daniel Yuanpeng Xu.**

### Added
- 📇 **Fact catalog.** Every knowledge fact is `{ id, en, zh, sources[], reviewed }` (199 ids such as `releases.01`). The page shows the id on each bullet; `tools/verify_fact_claims.py` re-checks the catalog and the official IBM claim probes in CI. (Carried over from the unreleased v3.1.2 branch, #130.)
- 🪜 **Four products on the front door** (Start here and both READMEs), each with "you get / you need": Browser course → Quest and lab → **Solve real problems** (Upgrade planner and the four scenarios) → Run it for real. The Upgrade planner leads tier 3 because 10.15 support ends on 31 Oct 2027; classroom kit, briefs and the optimization primer stay under "Also".

### Fixed
- 🔗 Two cluster links on the *Solve real problems* page (Process Engine 12.1, *Operating Process Engine in an Integration Server cluster* and *in an external cluster*) pointed to topic names without "in-" and landed on IBM's not-found redirect; they now open the right pages.
- `tools/verify_official.py`: the cluster probes use the corrected URLs, and two probes now match IBM's actual wording ("executed processes can be resubmitted", "quality of service settings for a process"). This check runs in CI for the first time in this release, which is how these were found.

### Changed
- Version strings that name the current release (footer, service-worker cache, `CITATION.cff`, badges) are **v3.3.0**.

## [3.2.0] — 2026-11-30

Scenario track: solve real problems with cited public IBM docs. **Author: Daniel Yuanpeng Xu.**

### Added
- 🧭 **Solve real problems / 实战场景** (`scenarios.html`, EN + 中文): four scenario paths — upgrade 10.15 → 12.1, living without My webMethods Server (only what docs confirm), stuck or failed instances (diagnose and resubmit), and Process Engine performance and scaling basics. Each scenario has a symptom/goal, steps with links to the upgrade planner and knowledge topics, decision points, common mistakes, a short self-check, a Run it for real note (and what that stack does not include), and explicit **not verified** items. Data lives in one bilingual file (`js/scenarios-data.js`).
- 🧪 **`tests/check_bilingual_scenarios.mjs`**: CI gate for bilingual parity and IBM/GitHub-IBM source URLs on every scenario field.
- Links from the start-page *Other ways in*, the phone sections menu, and the Process developer and Operations role paths.

### Changed
- `tools/verify_official.py` covers Monitor resubmit/status pages and Process Engine QoS/cluster sentences used by the scenario track.
- Service-worker cache and version strings are **v3.2.0** (no git tag required to publish the changelog entry).

## [3.1.1] — 2026-11-29

One bilingual knowledge base and a check for Run it for real. **Author: Daniel Yuanpeng Xu.**

### Changed
- 📚 **Knowledge base is bilingual in one file.** Family rows and every topic's title, summary, facts and practice hold `{ en, zh }` in `js/knowledge.js`. The page still sees plain strings after a short resolve step. Topic overlays were removed from `js/zh/guides.js`. `node tests/check_bilingual_kb.mjs` guards matching counts and both languages (25 topics, 199 facts).
- ✅ **Run-for-real verify gate** (`tests/run_for_real_verify.py`): without an IBM entitlement, CI cross-checks compose, `.env.example`, config template, scripts, helm sketch and both READMEs (product codes, UM image, topics, databases, not-verified sections), runs `bash -n` on the scripts, and runs `docker compose --profile engine config` when Docker is present.
- Version strings that name the current release (footer, service-worker cache, `CITATION.cff`, badges) are **v3.1.1**.

## [3.1.0] — 2026-11-29

Adoption and migration, from official IBM sources only. **Author: Daniel Yuanpeng Xu.**

### Added
- ⏳ **Upgrade planner** (`upgrade.html`, EN + 中文): a countdown to the 10.15 end of support (31 Oct 2027) and its extended-support dates, a timeline with BPM 12.1's Support Cycle-5 (5+1+3), a 12-item **readiness check** that turns each tick into a cited to-do (same machine or new machines, a change of operating system or database, custom My webMethods Server and CAF applications, clusters, Business Rules, Optimize, embedded databases, large audit databases, in-flight instances, 9.x servers), **15 upgrade steps in the order of IBM's 12.1 guide** with ticks kept in the browser, a printable plan, and a list of what IBM's public pages do not say. Every line links to the IBM page it was read from, and every external link on the page goes to www.ibm.com.
- 📚 **Four knowledge topics, official IBM sources only** (badged ✅ on the page): *Keeping 12.1 patched* (Update Manager 12.0, fix images, fix backups, security bulletins), *Users, roles and sign-on for BPM* (directories, SAML and Kerberos, TOTP, privileges, Monitor data-level security, ACLs, FIPS 140-3), *Containers: what IBM documents for BPM 12.1* (certified images, building a My webMethods Server image, start-up checks, Upload Model, Kubernetes) and *High availability and backup* (My webMethods Server cluster, database failover, Process Engine per-node settings, Storage Cleaner, Universal Messaging quorum and backups). Knowledge base: **25 topics, 199 facts**.
- 🔎 **`tools/verify_official.py`**: opens each official IBM page behind the new content and confirms the supporting sentence is still there. On 29 Nov 2026: **152 of 152 sentences found on 87 IBM pages**. Run it before a release.
- Links to the planner from the start page's *Other ways in* and from the knowledge base.

### Changed
- ✏️ *Upgrading from 10.15* now states the supported paths exactly: 10.1 to 11.1, 10.15 included, upgrade directly to 12.1; 9.9, 9.10 and 9.12 go directly only to 10.15.
- ✏️ *Run it for real*: the license-file prerequisite now quotes IBM's 12.1 page, which says license keys do not apply to webMethods 12.1 products and may return in a later fix or release.
- Version strings are **v3.1.0**; the new service-worker cache also stores the planner for offline use.
- 📝 **Audit log, Section 3:** `docs/link-audit-2026-11-29.txt` adds 87 more old → IBM page pairs found while fixing the same dead links in the author's notes, the 4 sources with no IBM equivalent, and the upstream helm-charts report (IBM/webmethods-helm-charts#124).
- ✅ **Run it for real: verification status** (`run.html`, `examples/run-for-real/`, English and 中文). A "Last checked: 29 Nov 2026" card marks each claim as ✅ ran it, 📄 matches the cited page, or ❓ not verified. Ran without an IBM entitlement: PostgreSQL with `db/init.sql` (three databases, UTF8), the denied UM pull, `dcc.sh`, `render-config.sh`, `up.sh`'s failure path, and shell and YAML parsing. All 24 cited links were opened in a browser.
- **Enabling a process without My webMethods** is now described as IBM documents it: Designer can enable a version during build and upload, and Monitor has the service `pub.monitor.process.modelControl:changeModelEnabled` (Monitor 12.1). The page used to say enabling always needs My webMethods Server. Neither route was run.
- `local_um` and Shared Durable are now cited to the Process Engine 12.1 procedure, and the three `peproperty.watt.prt.*` keys to the Process Engine 12.1 template table.
- The track explains why its topic script runs the two `CreateJMSTopic` commands separately: in the helm example they share one folded YAML line and only the first runs (IBM/webmethods-helm-charts#115).

### Fixed
- `scripts/up.sh` starts PostgreSQL before Universal Messaging. When the UM pull is denied it now says why and what to do next, instead of stopping on a bare registry error.
- Two dead links in the track (docs.webmethods.io, a documentation.softwareag.com Monitor page) replaced with IBM 12.1 pages. The **Settings → JDBC Pools** path is no longer attributed to the Monitor archive page, which does not contain it.
- The smoke test checks the verification card in both languages and that the track does not link to retired webMethods documentation hosts.

## [3.0.2] — 2026-11-29

Working documentation links, and facts re-checked against IBM. **Author: Daniel Yuanpeng Xu.**

### Fixed
- 🔗 **Every product documentation link works again.** All 120 links to documentation.softwareag.com returned 404 after the webMethods docs moved to IBM Documentation. Each now points to the matching IBM page (mostly 12.1; 11.1 or 10.15 where IBM has no newer copy), and the page text was checked against what the site says. Link labels name the IBM product and version.
- 🔗 The retired Software AG forum post on 10.15 support is removed (IBM's lifecycle page already backs those dates). The SR 11-7 entry in *Controls* now describes **SR 26-2**, which superseded it on 17 April 2026.

### Changed
- ✏️ **Facts corrected against the current IBM pages:**
  - Volatile Tracking does not hide an instance from Monitor. What Monitor shows depends on the process logging level (at 1 - None, no process status); Volatile Tracking makes the step iteration count inaccurate and is ignored in a cluster. The "Monitor shows nothing" drill, the time machine note, the QoS widget, troubleshooting and the glossary are updated.
  - Suspend excludes Completed, Failed, Failed (Escalated) and **Suspended** instances (not Stopped).
  - `pub.businessrules.client:invoke` defaults Create Missing Inputs to false since 10.7, like the REST service; the fact, practice and quiz are updated.
  - Business Rules Settings menu name (12.1), one connection per cluster, event rules (CHANGED only from 10.11), KPIs, upgrade guide scope, Command Central deprecated in 12.1, IBM named as publisher.
  - Claims that hot deploy needs no process rebuild are no longer presented as sourced facts.
  - The last unsourced claims are settled: AIX/z-Linux support now points to IBM's system requirements reports instead of a retired forum post; task audit lists the operations the API actually records; Process Audit tables are mostly PRA_ (a few keep WM); step timeouts follow the 12.1 wording; the lab's routing step cites *About Gateway Types*.
- Version strings that name the current release (footer, service-worker cache, `CITATION.cff`, badges) are **v3.0.2**. The new cache name makes returning visitors pick up the corrected pages.
- 📝 **Audit log:** `docs/link-audit-2026-11-29.txt` lists every old → new link with its verdict and note, and every fact correction with its IBM source and the files changed.

## [3.0.1] — 2026-11-29

English first, and official sources only. **Author: Daniel Yuanpeng Xu.**

### Changed
- 🌐 **English is the official, default language** (#117): every page (course, reading version, briefs, classroom kit, BPMS Quest, Run it for real, optimization primer) opens in English, whatever the browser language. 中文 is one tap away in the header (or `?lang=zh`), and an explicit choice is still remembered. Choices saved under the old browser-language rule are reset once.
- 📚 **Official public sources only** (#117): the *Releases* topic and `docs/SOURCES.md` now cite IBM's own 11.1 lifecycle page (GA 13 Sep 2024) instead of a third-party copy of the release notes. The PRD no longer refers to any employer-internal review.
- Version strings that name the current release (footer, service-worker cache, `CITATION.cff`, badges) are **v3.0.1**.

## [3.0.0] — 2026-11-29

A real Process Engine, and a front door you can see in one glance. **Author: Daniel Yuanpeng Xu.**

### Added
- **Run it for real** (`run.html`, English and 中文): the step after the simulator, the 30-minute lab and BPMS Quest. It takes a learner from the browser to a minimal IBM webMethods BPM 12.1 runtime: Microservices Runtime with the Process Engine (`WmPRT`), Universal Messaging and PostgreSQL. Files in `examples/run-for-real/` are a Docker Compose file, Database Component Configurator and topic scripts, a configuration-variables template, and a Helm values sketch taken from IBM's published process-engine example. Product codes, image names, ports and property keys are cited. Anything that could not be checked on a public page is listed as not verified. There is no sample Designer project: the page maps the course's purchase-approval lab onto the real components, and says which of those (Task Engine, Business Rules, Monitor's My webMethods screens) this minimal stack does not start. Linked from the role path for process developers, the lab, the simulator, the BPMS Quest certificate, the section menu and both READMEs.
- **Release notes** for this version: `docs/RELEASE-NOTES-v3.0.0.md`.

### Changed
- **README.md and README.zh-CN.md** are about one screen: positioning, the role-picker as the primary call to action, screenshots, six entry points, the existing disclaimer, the author and the citation. The feature list, course detail, contributor guide and source list moved to `docs/FEATURES.md`, `docs/CONTRIBUTING.md` and `docs/SOURCES.md` (and the Chinese twins). Old README anchors still land on this file and point at the new page.
- **The course opens on the role picker.** Reading version, BPMS Quest, Run it for real, the classroom kit, the executive briefs and the optimization primer are branches on Start here and in the sections menu. No page was removed, and existing section URLs are unchanged.
- Version strings that name the current release (footer, service-worker cache, `CITATION.cff`, badges) are **v3.0.0**.

## [2.7.0] — 2026-11-23

Learn by playing: a game course in one file, and hands-on tools inside the knowledge base. **Author: Daniel Yuanpeng Xu.**

### Added
- 🎮 **BPMS Quest** (`play.html`): a self-contained game course in one HTML file (no other files needed, works offline, English and 中文). Follow Mia's purchase order through six levels: the invoice arrives (correlation), two paths meet (joins), the committee votes (votable tasks), the approver goes on holiday (task life cycle), booking failed (resubmit) and shipping version 3 (which version ends up enabled). Each level is guess first, then fix the process; up to three stars per level, a printable certificate, progress kept in the browser. Every rule links to its public source. Linked from the knowledge base and the READMEs.
- 🧪 **Knowledge base, hands-on** (pilot in two topics, English and 中文): *Process design building blocks* gets a join lab (pick AND or OR, make a path fail, see whether the next step runs and which transition to plan for). *Task Engine and human work* gets a task life-cycle walk-through (start, suspend, complete, expire, seven days later) and a vote calculator (assignees, percentage or fixed threshold, rounded up). Both topics get two "guess first" questions. Every result lights up the cited fact it comes from; no new facts. Hidden in print.
- 🧪 **Three more hands-on tools** (English and 中文): *Deploying decision services on IBM Cloud* gets a Code Engine picker (run time and body size → function, application or job, with the default limits to raise, plus a CPLEX Community Edition size check). *Business Rules in practice* gets a CSV import lab (rows appended, columns by position, imported rules always in effect, action result columns not importable). *Monitor, resubmit and Optimize* gets a resubmit lab (which steps are resubmit-enabled and where the instance failed → where Resubmit Closest and Resubmit Earliest start).
- 🧪 **Five more hands-on tools** (English and 中文), so ten topics now have one: *Releases* gets a support timeline (pick a month → standard, paid extended or limited support for 10.15; AIX and z/Linux note). *Correlation* gets an invoice matcher (match, no match, Volatile Tracking, a changed subscription filter). *Archiving audit data* gets an archive-run explainer (procedure, p_retaindays, ARCHIVE or DELETE, p_status). *Deploying* shows which version ends up enabled when a set enables several (the one deployed last, not the newest). *Task rules* gets a six-card game: assignment, event, filter, change rule or schedule.

### Fixed
- Quiz answers were easy to guess: 32 of the 41 quiz questions had the right answer in second place and none in fourth. The right answer now moves to a fixed, spread-out position per question (11 / 10 / 10 / 10 across the four places), and the other options keep their order. The same order is used in English and 中文, on the page, in the review book and in the printed answer key. Also applies to Basics 101, the 10-minute course and the role self-checks. The smoke test now reads the right answer from the data and checks the spread.
- Knowledge base, *Process design building blocks*: the call activity fact now follows the Designer 10.7 wording (the callable process automatically returns its resulting pipeline to the parent) instead of a stronger claim, and the boundary event fact quotes the documentation's own statement about unsupported event types. The practice note adds: test on your release how results come back to the parent. English and 中文.

## [2.6.0] — 2026-11-20

A capstone you can play end to end, and a deeper knowledge base on process design and human tasks. **Author: Daniel Yuanpeng Xu.**

### Added
- 👗 **Capstone: clothing-store markdown approval** (#106): one request end to end. The agent proposes, three rules (margin floor, age cap, auto-approval line) decide, the regional manager approves or the 24-hour timer escalates, and the process changes the price; every step goes into an audit trail. English and 中文. The curriculum is now 26 sections.
- 🧩 **Knowledge base: Deploying decision services on IBM Cloud** (19 → 20 topics, 142 → 150 facts): Code Engine limits for functions, applications and jobs, job retries, revisions and endpoint visibility; where ODM containers are supported; Decision Optimization deployments in watsonx.ai and their hardware sizes; the CPLEX Community Edition limit. Glossary 48 terms (IBM Cloud Code Engine, CPLEX Community Edition), quiz 38 questions, 7 new public sources. English and 中文.
- 🔀 **Knowledge base: Process design building blocks, and a fuller Task Engine topic** (20 → 21 topics, 150 → 165 facts): joins and dead paths, process and join timeouts, Step Iterations Exceeded and Unsatisfied Join transitions, boundary events, callable processes and subprocesses; task statuses, the seven-day Delete Task rule, priority and expiry, votable tasks and assignment from a decision table. Glossary 50 terms, quiz 41 questions, 14 new public sources. English and 中文.

## [2.5.0] — 2026-11-20

Business Rules in practice: what goes wrong around the tables after go-live. **Author: Daniel Yuanpeng Xu.**

### Added
- 🧩 **Knowledge base: Business Rules in practice** (18 → 19 topics, 133 → 142 facts): data models and Sync Data Model when an Integration Server document type changes; event rules (WHENEVER … CHANGED THEN …) and why they must sit in a rule set; local testing with Run As and saved inputs; data provider services (STRICT drop-downs), verification services (ERROR or WARNING by row) and CSV import (appends, maps by position); the Integration Server REST invoke service, whose `createMissingInputs` defaults to false while the flow service creates missing inputs; and writing rules auditing to the database. Three glossary terms (46), two quiz questions (36) and 14 public sources, English and 中文.

## [2.4.0] — 2026-11-19

Teach without laptops, a deeper knowledge base, and the docs brought up to date. **Author: Daniel Yuanpeng Xu.**

### Added
- 🎲 **Unplugged classroom kit** (#54): `kit.html` is a printable 40-minute table game for teams of 4 to 6. An A3 board of Mia's purchase process with lanes (requesters, rules, Sam, systems) and coin spots; 12 request cards; rule card version 1 and version 2 (for a mid-game Hot Deploy); a four-eyes control card; 8 event cards (timer escalation, Sam on holiday, ordering system down and Resubmit, a new version not enabled, a server restart with Volatile Tracking, Hot Deploy, delegation, Sam's own request); an audit log sheet; facilitator notes for three 10-minute rounds; a debrief that compares the paper log with Monitor; and an answer key. Every product claim on a card links to the section of the course that cites it, and all people and requests are fictional. Prints in black and white (board on A3, the rest on A4 or Letter); no sideways scrolling on a phone. English and 中文. Linked from Teach a class, its print list and Mia's story.
- 📄 **PRD rewritten for the product as it is today, in English and 中文** (`docs/PRD.md`, `docs/PRD.zh-CN.md`): current scope with an acceptance check for each area, goals mapped to features, new audiences (trainers, banks and insurers, Chinese readers), release criteria for every release, an updated roadmap and risks, and resolved open questions.
- 🧱 **Knowledge base: five more cited topics** (13 → 18 topics, 90 → 133 facts): running the Process Engine on several servers (Integration Server cluster, external cluster, distributed mode, Task Engine in a cluster); correlation (how a document finds its running instance, `WMPRTXREF`, why the subscription filter cannot change between versions); archiving and deleting audit data (Archive database, partitions, the four stored procedures and their parameters); task rules, events and timers (assignments, filters, change rules, schedules, recalculating date/time events); and building, versioning and deploying process models (generation receipt, Asset Build Environment and Deployer composites). Five glossary terms, six quiz questions and 26 new public sources, English and 中文. Cluster pages are from the 10.4 and 10.5 guides and are marked as not yet rechecked for 12.1. The README counts for glossary terms and quiz questions now match the site (43 and 34).
- 🧭 **Knowledge base: what changes for BPM from 10.15 to 12.1**: a new cited topic on the Java path (11 → 17 → 21), Jakarta EE 10, the 11.1 My webMethods Server and Task Engine changes, Business Rules removals and date patterns, deprecated Broker and webMethods subprocesses, and a My webMethods Server security fix; states what the public 12.1 material does not yet list. One glossary term, two quiz questions. English and 中文 (13 topics, 90 facts).
- 🔁 **Knowledge base: moving webMethods Business Rules to IBM ODM**: a new cited topic that maps rule projects, decision tables and processing modes to ODM's BOM, rulesets, rule tasks and exit criteria; shows how to get tables out of My webMethods Server as JSON and into ODM through Excel, how a process calls ODM through OpenAPI, and why the two engines can give different results for the same table. Adds four glossary terms and two quiz questions. Public sources only, English and 中文 (12 topics, 81 facts).
- 📱 **Phone-friendly READMEs** (#97, #98): short first screen, lists instead of wide tables, long sections folded; no content removed.
- 🧪 **15-minute user test kit** (#95): `docs/USER-TESTING.md` gives a session script with three tasks (beginner, practitioner, customer question) and five questions, in English and 中文, plus a GitHub feedback form that collects results without names or customer data.

### Fixed
- Stale numbers: the role picker said “instead of 17 sections” (there are 25); the READMEs said Beginner mode shows 10 or 12 sections (it shows 17), and quoted an old glossary and quiz size (33 terms and 22 or 24 questions; it is 43 and 34). English and 中文.
- README screenshots retaken from the current site.
- Role paths: a step that points at one knowledge topic showed the reading time of the whole knowledge base (for example “Process Engine and quality of service · 30 min”); it now shows that topic's own time (2 min).

## [2.3.0] — 2026-11-18

The whole site in Chinese, plus search, a review book and on-call drills. **Author: Daniel Yuanpeng Xu.**

### Added
- ⚖️ **Optimization page, Demo 3: rules first, then optimization** (#91): a certificate rule decides who may do which work order, then the optimizer picks the cheapest allowed plan; switching the rule off shows its price (375 → 380). Same model in `examples/optimization/rules_plus_optimization.py`, checked with OR-Tools and CPLEX. English and 中文.
- 🧮 **Optimization primer page** (#89): `optimization.html` turns the examples into a mobile-first page in English and 中文 with the eight algorithms step by step, a branch-and-bound snack demo and a constraint-propagation duty demo that run in the browser. Teaching material; not linked from the course navigation.
- 🧮 **Examples: optimization primer** (#87): `examples/optimization` explains the algorithms behind MIP and CP solvers (simplex, branch and bound, cutting planes, propagation, backtracking, clause learning, routing local search, graph algorithms) with a small checked example each, plus runnable C, OR-Tools and IBM docplex/CPLEX code. Teaching material; the site itself is unchanged.
- 🤖 **Knowledge base: IBM Integration, upgrade tooling, agents and human tasks** (#85): the IWHI topic now covers the rename to IBM Integration, how it is sold, its six capability areas (BPM is not one) and REST APIs as MCP tools; *Upgrading from 10.15* adds what the 12.1 Pre-Upgrade Analyzer covers, license keys and metering after the upgrade; a new topic compares how Orchestrate, BAW 26.0, Cloud Pak for Business Automation, webMethods Integration and BPM 12.1 let agents work with human tasks. Public sources only, English and 中文 (11 topics, 72 facts).
- 🔗 **Knowledge base: webMethods and IWHI** (#81): a new cited topic on how the webMethods estate, where BPMS runs, relates to IBM webMethods Hybrid Integration: what it is, which runtimes its hybrid control plane manages, consumption pricing, and what IBM's public pages do not say about process and task monitoring. English and 中文, reading version included (10 topics, 62 facts).
- 🌐 **中文版, batch 4: the whole site is in Chinese** (#68): the reading version (all 23 chapters, the five drawn figures, the map table, the answer keys) and both executive briefs. A browser whose first language is Chinese now opens in Chinese until you pick a language with the 🌐 switch.
- 🔍 **Site search** (#77): 🔍 next to ☰, or press `/`. Searches knowledge facts, troubleshooting, glossary, how-to steps, cheat sheets, the lab, Basics 101, controls, patterns, cases, BPMN and section names in the language on screen, with highlighted snippets; a result opens the exact place (role tab, troubleshooting entry, knowledge topic, lab stage). In the browser, offline, nothing sent anywhere.
- 📒 **Review book** (#76): every question answered wrong anywhere on the site comes back after 1 day and 3 days (plus 7 days after a repeat miss) until you get it right twice. A card on Start here shows what is due today. Stored by reference, so items appear in the language you are reading; browser only. English and Chinese.
- 🚨 **On-call drills** (#50): three branching incidents (the process never starts, a manual decision is ignored, Monitor shows nothing) with a running clock. Wrong checks cost minutes and explain why; each drill ends with your path, the ideal time and a debrief citing IBM / Software AG documentation. New 🚨 *On-call hero* badge for three clean runs. English and Chinese.
- ⏪ **Instance time machine** (#51): after the loan simulator completes, replay the instance from its audit rows. Slider, ⏮ ◀ ▶ ▶▶ and arrow keys move a token on the loan diagram while the matching `PRA_*` row lights up; a *Volatile Tracking* toggle shows which rows Monitor would not have. English and Chinese.
- 👆 **Swipe sort** (#53): a phone-first card game. Judge 20 synthetic steps in 60 seconds: swipe left for a rule, right for an agent, up to keep a person (buttons and arrow keys too). Answers come from the Agent Scan Lab's own classifier, now shared as `SCAN_CLASSIFY`. In English and Chinese.
- 🌐 **中文版, batch 1** (#68): a 中文 / English switch in the header (`?lang=zh`, remembered on the device). Start here (six steps, role paths, the one-picture map, Mia's story), the 10-minute course, Basics 101, menus, tap-to-explain terms, Beginner and Professional mode, badges, reading times and the diagrams used there are in Simplified Chinese. Untranslated sections say so and show the English text. Product and screen names stay in English.
- 🌐 **中文版, batch 3b** (#68): the controls for regulated industries (seven controls and six frameworks), the decision lab and Fix the diagram (all five levels, drawings included) are in Simplified Chinese. Every section of the interactive course is now translated.
- 🌐 **中文版, batch 3a** (#68): overview, lifecycle, architecture, BPMN, patterns, worked cases (with their flow diagrams), the loan simulator, the Agent Scan Lab, market, the glossary (33 terms) and the quiz (24 questions) are in Simplified Chinese. Tap-to-explain terms now show the Chinese technical definition too.
- 🌐 **中文版, batch 2** (#68): the knowledge base (9 topics, quality-of-service widget), the four role guides, cheat sheets and self-checks, the customer demo script, the hands-on lab, all 16 troubleshooting entries and the workshop plan are in Simplified Chinese, with their diagrams. Menu paths stay in English to match the product.

### Fixed
- Lifecycle wording (#83): IBM's webMethods 10.x lifecycle page (updated 4 Nov 2026) gives 10.15 end of support on 31 Oct 2027, with paid extended support to 31 Oct 2028 and 31 Oct 2030. The knowledge base, lifecycle table, timeline, quiz, glossary, executive briefs, reading-version figure and READMEs now say this instead of "end of maintenance Oct 2027, end of support Oct 2028" (English and 中文).
- Reading version: the how-to guides, lab stages and cheat sheets were numbered 4.x, 5.x and 7.x; they now take their chapter number (6, 7 and 9) from the heading.
- The Chinese text now credits the author as Daniel Yuanpeng Xu, like the English.
- The workshop print list pointed to "section 5" of the reading version for the lab sheet; the lab is chapter 7.

## [2.2.0] — 2026-11-16

From zero in ten minutes. **Author: Daniel Yuanpeng Xu.**

### Added
- ⚡ **10-minute course** for people who know nothing yet (#64): five 2-minute steps, one at a time, each with a picture and a *Remember* line, then three checks and a finish card. Linked from Start, the nav, the phone menu and the first step of the *New here* path. The reading version keeps Basics 101 as its first stop.

## [2.1.0] — 2026-11-16

Ready for banks and insurers. **Author: Daniel Yuanpeng Xu.**

### Highlights
- 🏦 **Controls for regulated industries:** seven controls mapped to SR 11-7, OSFI E-23, the EU AI Act, GDPR Art. 22, the NAIC AI Model Bulletin and DORA, with the evidence IBM webMethods BPMS produces.
- 💼 **Professional mode** for client meetings, and **one-page executive briefs** for banking and insurance.
- 🗓️ **Last-reviewed dates** on every cited knowledge topic.

### Added
- **Professional mode** (#59): a 💼 header switch, or a `?mode=pro` link, hides badges, progress, confetti, toasts, *Did you know?* and Mia's story for client meetings.
- **Executive briefs** (`brief.html`, #59): one printable A4 page each for banking and insurance, built from the cited control map, with numbered sources.
- **Last reviewed** dates on every cited knowledge topic (#59).
- **Controls for regulated industries** (#58): seven controls mapped to the frameworks that ask for them (SR 11-7, OSFI E-23, EU AI Act, GDPR Art. 22, NAIC AI Model Bulletin, DORA), with how BPMS and rules provide each one and the evidence an auditor sees. Framework entries cite the regulator; product entries cite IBM / Software AG documentation. Also a new reading-version chapter (23 chapters).

### Fixed
- Reading-version knowledge sub-headings are numbered from the real chapter number (they still said 3.x).

## [2.0.0] — 2026-11-16

Learn by story and by play. **Author: Daniel Yuanpeng Xu.**

### Highlights
- 🧩 **Fix the diagram:** five broken processes to repair by tapping, with a token that runs through.
- 📦 **Mia's request:** one story through the whole course, with a cast of five and a 12-part route.
- 🎨 **26 diagrams** in both the course and the reading version.
- 📚 **Knowledge base:** 9 cited topics and 55 facts, including Monitor/Optimize and upgrading from 10.15.
- ✅ **Trust:** an automatic smoke test on every PR; every rules pitfall cited; a wrong fact corrected.

### Added
- **Fix the diagram** (#52): five tap-to-place puzzle levels (end event, parallel gateway, limit in a rule task, timer escalation, human exception path). ▶ Run animates a token, and each wrong piece explains itself and links the lesson. A new 🧩 *Process fixer* badge.
- **Mia's request** (#48): one fictional story through the whole course. A *Meet the cast* card (Mia, Sam, Priya, Leo, Omar, with initials avatars). A story card on 17 sections showing the next moment of her $1,200 laptop request, a five-stage tracker and a *Next in Mia's story* link along a 12-part route. The reading version has 15 story boxes.
- **11 more diagrams** (#44), original and sized for phones:
  - **Architecture:** where each part runs.
  - **Lifecycle:** a 7-stage loop.
  - **BPMN:** exclusive, parallel and inclusive gateways; a pool with lanes.
  - **Patterns:** agent proposes, rules decide, process executes, with a decision log.
  - **Cases:** one flow per worked case, coloured by who does each step.
  - **Simulator:** the loan process with its thresholds.
  - **Decision lab:** the anatomy of a decision table.
  - **Agent Scan Lab:** how steps are sorted.

  The course and the reading version now have 26 diagrams each.
- **Knowledge base:** two new cited topics, **Monitor, resubmit and Optimize** and **Upgrading from 10.15** (9 topics, 55 facts), plus 2 quiz questions (24) (#46).
- **Continuous integration:** GitHub Actions runs the smoke test and a JavaScript syntax check on every pull request and push to `main` (#46).

### Fixed
- **Rules facts:** a remote Rules Engine is configured with a remote server alias named `businessrulesruntime` in Integration Server Administrator, not under "Rules Engine Configuration" in My webMethods. Fixed in the knowledge base and the Decision lab (#46).
- **Decision lab pitfalls:** every factual pitfall now cites public IBM / Software AG documentation; unsupported claims were replaced, and opinions are labelled *Author's view* (#46).

## [1.3.0] — 2026-11-15

More fundamental: learn the ideas before the product. **Author: Daniel Yuanpeng Xu.**

### Added
- **Basics 101**, a new section right after Start here (#40). Seven 2-minute lessons for complete beginners:
  1. a process is a recipe (model vs instance);
  2. who does each step (a system, a person or a rule);
  3. five BPMN shapes;
  4. keep decisions out of the drawing;
  5. people get tasks in an inbox;
  6. the engine runs it, and the audit trail remembers it;
  7. from drawing to running, with a table mapping each idea to its IBM webMethods name.

  Each lesson has a plain story, three points, a picture, one check question with an explanation and *Try again*, and links to go deeper. Four new original diagrams. Progress is saved in the browser, and a new 🧱 **Basics done** badge rewards passing all seven checks. The reading version gets chapter 3 with an answer key (22 chapters, 18 diagrams). The "New here" path now starts with Basics 101.
- **Decision lab** (#41): move a decision table's limits and test an application, compare changing a rule with changing the process, and review rules-configuration pitfalls.

### Fixed
- **Live site restored** (#41, PR #42). Direct commits to `main` had overwritten `index.html` with `$(cat /tmp/index.html)` and left a syntax error in `js/decision-lab.js`. The smoke test now fails if `index.html` is truncated. The v1.2.0 tag points at that broken commit; use v1.3.0.

## [1.2.0] — 2026-11-15

Plain words for beginners. **Author: Daniel Yuanpeng Xu.**

### Added
- **Tap any term to understand it:** 36 key terms (BPMN, Integration Server, My webMethods, Hot Deploy, quality of service…) are underlined across the course and the reading version, once per card. Tapping one gives a one-line plain-English explanation, the technical definition from the glossary and a link to the full glossary; on a phone it opens as a bottom sheet. Quizzes, buttons, links, headings and diagrams are left alone (#38).
- **🌱 Beginner mode:** a switch in the header, remembered on the device. The tab bar and ☰ menu show the 10 beginner sections; each opens with an *In plain words* box; the 7 advanced sections say they can wait and link back to Start here; Previous / Next skip them (#38).

### Fixed
- Three duplicate glossary entries (Hot Deploy, Process Aware, Rule task); the glossary now has 33 terms.

## [1.1.0] — 2026-11-15

Learn by role, by picture and by doing, on any phone. **Author: Daniel Yuanpeng Xu.**

### Highlights
- **Who are you?** 7 roles with personal paths, and **IBM webMethods BPMS in one picture**, a clickable map.
- **Hands-on lab:** your first process in 30 minutes.
- **Troubleshooting** with 16 problems, **role cheat sheets** and **self-checks**, and a **Teach a class** plan.
- **Phone app with offline mode**, a Sections menu, Previous / Next, and reading times everywhere.
- **14 diagrams**, including an interactive quality-of-service diagram, plus **badges** and **Did you know?**
- **Author credit** in both READMEs, the PRD and `CITATION.cff`.

### Changed
- **README (EN + 中文) rewritten around today's site:** what you can do in five minutes, who it's for, what's inside (grouped by purpose), the curriculum in site order, a refreshed roadmap and design principles, and current screenshots (#36).

### Added
- **Hands-on lab: your first process in 30 minutes.** 8 stages to build, enable, run and monitor a purchase-approval process, with checkpoints, cited steps, a pitfalls table, a practice path without an environment, and a level-up exercise. Progress is saved in the learner's browser. A printable lab sheet is in the reading version (#16).
- 3 glossary terms and 2 quiz questions (glossary 36, quiz 22).
- **Troubleshooting:** 16 searchable problems in 4 areas. Each gives what to check first, the fix, where to apply it, and a source (#18).
- **Role cheat sheets** that print on their own, and **self-checks** with 12 questions across the four roles (#19).
- **Teach a class:** a 3-hour workshop agenda, a print list and facilitator tips (#20).

- **Phone guide** on Start here and in both READMEs: save to the Home Screen on iPhone (iOS 26) and Android, finding your way, offline, text size, PDF. A QR code is shown on large screens (#24).
- **Mobile experience:** a ☰ Sections menu, Previous/Next on every section, a back-to-top button (plus Contents in the reading version), collapsible troubleshooting entries, larger tap targets, a compact header, iPhone safe areas, a scroll shadow on the tab bar, and pages that open at the top. Install as an app (manifest, icons, theme colour) and work offline (network-first service worker) (#25).

- **Authorship:** a "Created by Daniel Yuanpeng Xu" block at the top of both READMEs, plus About the author, How to cite, and `CITATION.cff` (GitHub's *Cite this repository*). The PRD gets an author callout, an attribution principle and an Author section (#34).
- **Who are you?** A role picker on Start here with 7 personal paths of 3–5 deep-linked steps. Steps tick themselves off, a "Your path: Next →" link appears at the end of each section, and the reading version gets a "Which chapters should I read?" table (#31).
- **IBM webMethods BPMS in one picture:** a clickable, numbered map from model to audit history, with *Enable for execution* highlighted as the step beginners miss (#32).
- **Reading time** on every section, in the Sections menu and on every chapter of the reading version, with a course total (#27).
- **Nine original diagrams:** interactive quality of service; process vs rules; Hot Deploy path; task lifecycle; build pipeline; instance states; the lab BPMN with an animated token; a "process won't start" flowchart; the workshop timeline. They also supply the two knowledge-base images that were missing (now SVG) (#28).
- **Fun:** explorer progress, 8 badges with a small celebration, and Did you know? facts. Stored locally only (#29).

### Fixed
- Restored `js/app.js`, which commit 5620be7 had overwritten and which broke the live site. Knowledge topics can now show diagrams, and a missing image hides itself (#21, PR #22).

## [1.0.0] — 2026-11-15

First stable release, for beginners, customers and the people who use IBM webMethods BPMS every day.
See the [product requirements](docs/PRD.md).

### Highlights
- **How to use IBM webMethods BPMS:** step-by-step guides for business users, process developers, business analysts and operations, each with official documentation links (#10, #11, PR #12).
- **New here? 15-minute path** and a **10-minute customer demo script** (#11, PR #12).
- **Cited IBM webMethods knowledge base:** 7 topics and 42 facts covering releases, Process Engine quality of service, execution history, the Task Engine, Business Rules, Rule Engine configuration and a design checklist (#7, #8, PR #9; direct commits ebbb0fe and f8ae12d).
- **IBM webMethods at a glance:** a table of the 9 family components.
- **Reading version:** one printable page with 17 sections, 5 diagrams, and the quiz with an answer key (#5, PR #6).
- **Start here:** a plain-language explainer with an interactive agent decision guard (PR #2).
- **Chinese README** with a language toggle (#4, PR #2).
- Glossary with 33 terms; quiz with 20 questions.
- Product requirements document and this changelog (#13, #14).

### Fixed
- The reading version's sticky table of contents no longer covers the text on phones (PR #9).
- Removed two knowledge-base claims that could not be traced to a public source (PR #9).

## [0.3.0] — 2026-11-14
- Reading version (#5, PR #6).

## [0.2.0] — 2026-11-14
- Start-here public explainer, author credit throughout, Chinese README (#3, #4, PR #2).

## [0.1.0] — 2026-11-14
- Initial interactive course: architecture, lifecycle, BPMN, patterns, cases, simulator, Agent Scan Lab, market, glossary and quiz (PR #1).

[4.2.0]: https://github.com/Xudaniel/webmethods-bpms-academy/compare/v4.1.0...v4.2.0
[4.1.0]: https://github.com/Xudaniel/webmethods-bpms-academy/releases/tag/v4.1.0
[2.1.0]: https://github.com/Xudaniel/webmethods-bpms-academy/releases/tag/v2.1.0
[2.0.0]: https://github.com/Xudaniel/webmethods-bpms-academy/releases/tag/v2.0.0
[1.3.0]: https://github.com/Xudaniel/webmethods-bpms-academy/releases/tag/v1.3.0
[1.2.0]: https://github.com/Xudaniel/webmethods-bpms-academy/releases/tag/v1.2.0
[1.1.0]: https://github.com/Xudaniel/webmethods-bpms-academy/releases/tag/v1.1.0
[1.0.0]: https://github.com/xudaniel/webmethods-bpms-academy/releases/tag/v1.0.0
