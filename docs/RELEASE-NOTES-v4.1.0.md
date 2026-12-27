# IBM webMethods BPMS Academy 4.1.0: Isomorphic Process Engine, Mini Task Engine, Chaos Lab & Migration Assessor

**27 December 2026 · Daniel Yuanpeng Xu**

**English** · [中文](RELEASE-NOTES-v4.1.0.zh.md)

4.1.0 is the release where you can run a teaching Process Engine, work a Task Engine inbox, inject a fault, and take a 10.15 → 12.1 migration assessment, all in the browser. Open the [Process Engine studio](https://xudaniel.github.io/webmethods-bpms-academy/engine.html) on a phone or a laptop. Nothing to install, no account, and it works offline. Every lab is a teaching simulation, not IBM software.

The last published GitHub Release is [v3.4.0](https://github.com/xudaniel/webmethods-bpms-academy/releases/tag/v3.4.0). This tag therefore also includes the BPM Sandbox from [v4.0.0](RELEASE-NOTES-v4.0.0.md) (PR [#154](https://github.com/xudaniel/webmethods-bpms-academy/pull/154)) and Report-a-fact from v3.5.0 (PR [#138](https://github.com/xudaniel/webmethods-bpms-academy/pull/138)). Full compare: [v3.4.0...v4.1.0](https://github.com/xudaniel/webmethods-bpms-academy/compare/v3.4.0...v4.1.0). Changes since v4.0.0: [v4.0.0...v4.1.0](https://github.com/xudaniel/webmethods-bpms-academy/compare/v4.0.0...v4.1.0).

## What you can do

| Page | You can |
| --- | --- |
| **[Process Engine studio](https://xudaniel.github.io/webmethods-bpms-academy/engine.html)** | Deploy a model, watch tokens move, complete a user task, correlate a message, import or export BPMN 2.0, then suspend, resume or resubmit from Monitor. Run the same kernel in the browser or against `examples/bpms-server` on port 8790 |
| **[Task Engine inbox](https://xudaniel.github.io/webmethods-bpms-academy/tasks.html)** | Claim, release, delegate and complete a task; watch SLA escalate and expire; see a process pause on a user task |
| **[Chaos Lab](https://xudaniel.github.io/webmethods-bpms-academy/chaos.html)** | Inject a correlation mismatch, a duplicate delivery, a human-task SLA expiry or UM/JMS retry exhaustion; inspect Monitor; diagnose, fix and Resubmit |
| **[Migration assessor](https://xudaniel.github.io/webmethods-bpms-academy/assessor.html)** | Describe the environment, read risk and effort from verified facts, get a phased roadmap, download or copy Markdown |

### Isomorphic Process Engine Studio

PR [#164](https://github.com/xudaniel/webmethods-bpms-academy/pull/164) adds `engine.html` and `js/process-engine/`. The same multi-token kernel runs in the browser (IndexedDB or memory) or against the Node server in `examples/bpms-server`. User tasks go through the Mini Task Engine. The studio can import and export BPMN 2.0, correlate a message, fire SLA timers, and resubmit from Monitor. Teaching simulation, not IBM software.

### Mini Task Engine & Approval Inbox

PR [#163](https://github.com/xudaniel/webmethods-bpms-academy/pull/163) adds `tasks.html`, `js/task-engine/` and `examples/task-engine-server/`. You claim, release, delegate and complete tasks. SLA can escalate or expire. A process pauses on a user task and resumes when the task completes. The local `/rest/pub/opentask` server is exercised by an end-to-end script that also runs `TaskEngineRestClient`.

### Chaos Lab

The same PR adds `chaos.html`. Inject correlation mismatch, duplicate delivery, human-task SLA expiry (wired to the Mini Task Engine) and UM/JMS retry exhaustion. Inspect Monitor views, diagnose, fix and Resubmit. Citations point at verified knowledge-base facts.

### 10.15 → 12.1 Upgrade & Post-MWS Migration Assessor

The same PR adds `assessor.html`. You fill an environment profile. Risk and effort come from verified facts. You get a phased roadmap and can download or copy Markdown. Scores are labelled Author's view.

## Also in this release

- **Practical Java in webMethods BPMS** (PR [#161](https://github.com/xudaniel/webmethods-bpms-academy/pull/161)): four bilingual knowledge-base topics (`java-services`, `java-process-engine`, `java-task-engine`, `java-patterns`), full sources in `examples/java-bpms/`, 8 quiz questions and 6 glossary terms. Host names, credentials, package names and queue names are placeholders.
- **JavaScript Process Engine backend example** (PR [#162](https://github.com/xudaniel/webmethods-bpms-academy/pull/162)): `examples/js-process-engine/` deploys and enables a purchase model, starts an instance, waits for a manager and a correlated shipment, fails a service step and resubmits it. English and 中文 README.
- **Five more Basics 101 lessons** (PR [#160](https://github.com/xudaniel/webmethods-bpms-academy/pull/160)): 7 → 12, English and 中文. A message finds its waiting instance by a correlation key; a failed step stops the instance until someone fixes the cause and resubmits; quality of service is the choice between writing status down and keeping it in memory; a new version does not rewrite instances already running; the audit history has to be cleared on a schedule. The Basics done badge now asks for all twelve checks.
- **Four Official-IBM-sources-only KB topics** (PR [#155](https://github.com/xudaniel/webmethods-bpms-academy/pull/155)): `diagnose`, `repair`, `post-upgrade` and `engine-ops`, plus 16 fact-linked quiz questions. `tests/check_fact_age.mjs` warns when a fact or topic has not been reviewed in 90 days.
- **Fuller Canada/US disclaimer terms** (PR [#156](https://github.com/xudaniel/webmethods-bpms-academy/pull/156)): `DISCLAIMER.md` in English and Chinese covers independence, no product commitments, not professional advice, examples and simulators, privacy, licences, warranty and liability.
- Version strings are **v4.1.0**. A manual GitHub Actions workflow (`.github/workflows/release.yml`) can publish the GitHub Release from a tag, title and notes file.

## Since the last GitHub Release (v3.4.0)

v3.5.0 and v4.0.0 were tagged in the changelog and on the site, but they were not published as GitHub Releases. This GitHub Release therefore also includes:

- **BPM Sandbox** (`v4.0.0`, PR [#154](https://github.com/xudaniel/webmethods-bpms-academy/pull/154)): a working BPM in the browser. See [RELEASE-NOTES-v4.0.0.md](RELEASE-NOTES-v4.0.0.md).
- **Report a fact** (`v3.5.0`, PR [#138](https://github.com/xudaniel/webmethods-bpms-academy/pull/138)): each knowledge fact's id opens a prefilled GitHub issue form.

Full list: [CHANGELOG.md](../CHANGELOG.md). Compare: [v3.4.0...v4.1.0](https://github.com/xudaniel/webmethods-bpms-academy/compare/v3.4.0...v4.1.0).

## Try it

```bash
git clone https://github.com/Xudaniel/webmethods-bpms-academy.git
cd webmethods-bpms-academy
python3 -m http.server 8000   # then open http://localhost:8000/engine.html
```

*Personal project by Daniel Yuanpeng Xu. Not affiliated with, sponsored or endorsed by IBM, Software AG or any IBM competitor. Public, official IBM sources only; no customer data. Teaching simulation, not IBM software.*
