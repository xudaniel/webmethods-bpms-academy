# Contributor guide

Moved from the repository README. The short [README](../README.md) links here.

**English** | [中文](CONTRIBUTING.zh-CN.md)

## For contributors

<details>
<summary><b>Getting started</b></summary>

**View locally**

```bash
git clone https://github.com/Xudaniel/webmethods-bpms-academy.git
cd webmethods-bpms-academy
python3 -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` directly also works in most browsers; a local server avoids file-URL restrictions when loading CSVs.

**Publish with GitHub Pages**

1. Repository **Settings → Pages**.
2. **Source:** Deploy from a branch → `main` / `(root)`.
3. The site appears at <https://xudaniel.github.io/webmethods-bpms-academy/>.

**Browser support:** current Chrome, Edge, Firefox and Safari, desktop and mobile. No external libraries or fonts are loaded.

</details>

<details>
<summary><b>Project structure</b></summary>

Root folder: `webmethods-bpms-academy/`

- `index.html` — interactive version
- `read.html` — reading version: one page, diagrams, quiz with answer key
- `optimization.html` — optimization primer page with two demos (EN + 中文)
- `brief.html` — one-page executive briefs for banking and insurance (print to PDF)
- `kit.html` — unplugged classroom kit: board, cards, audit log sheet and facilitator notes (print)
- `play.html` — BPMS Quest: a self-contained six-level game course (one file, works offline, EN + 中文)
- `run.html` — Run it for real: the course page for a real Process Engine (EN + 中文)
- `upgrade.html` — Upgrade planner, 10.15 → 12.1: countdown, readiness check and steps from official IBM pages only (EN + 中文); data in `js/upgrade-data.js`, rendering in `js/upgrade.js`, page text in `js/zh/upgrade.js`
- `scenarios.html` — Solve real problems / 实战场景: four cited scenario paths (EN + 中文); data in `js/scenarios-data.js`, rendering in `js/scenarios.js`, page text in `js/zh/scenarios.js`
- `js/ibm-sources.js` — one list of the IBM pages that the planner and scenarios cite; `js/upgrade-data.js` and `js/scenarios-data.js` pick from it by key and declare no URLs of their own
- `js/verified.js` — the *Last checked against IBM's pages* stamp; written by `python3 tools/verify_fact_claims.py --stamp`, never by hand
- `LICENSE` (MIT, code) and `LICENSE-CONTENT.md` (CC BY 4.0, content)
- `README.md` — English README
- `README.zh-CN.md` — Chinese README (中文说明)
- `CHANGELOG.md` — release history
- `manifest.webmanifest` — install as an app (name, icons, theme colour)
- `sw.js` — offline support (network first, cache fallback)
- `examples/optimization/` — optimization primer: MIP and CP algorithms, runnable C and Python
- `examples/java-bpms/` — Java helpers and Integration Server wrappers for the Java knowledge topics; `run-tests.sh` checks the helpers with a plain JDK
- `examples/js-process-engine/` — a Node.js teaching Process Engine: enable a model, start an instance, wait, fail, resubmit and correlate; `node examples/js-process-engine/test.js`
- `examples/run-for-real/` — Docker Compose, DCC and UM scripts, and a Helm values sketch for a BPM 12.1 Process Engine
- `assets/` — app icons, QR code, diagrams (SVG), README screenshots
- `docs/`
  - `PRD.md`, `PRD.zh-CN.md` — product requirements document (English, Chinese)
  - `USER-TESTING.md` — 20-minute user test kit; results in `user-tests/RESULTS.md`
- `css/`
  - `styles.css` — layout, components, mobile breakpoints
  - `read.css` — reading version: diagrams and print styles
- `js/`
  - `content.js` — course content and sources
  - `knowledge.js` — IBM webMethods knowledge base: family, cited topics, extra glossary and quiz
  - `howto.js` — How to use: role guides, beginner path, customer demo script
  - `lab.js` — Hands-on lab: first process in 30 minutes
  - `support.js` — Troubleshooting, role cheat sheets and self-checks, teach a class
  - `diagrams.js` — Original SVG diagrams (interactive QoS, role diagrams, lab BPMN, flowchart, timeline)
  - `path.js` — Role picker with personal paths, clickable one-picture map
  - `i18n.js` — 中文 / English switch (?lang=zh), loaded first
  - `zh/` — Chinese text, one file per area: core.js, beginner.js, guides.js, explore.js, labs.js, read.js, kit.js
  - `swipe.js` — Swipe sort: rule, agent or human? (#53)
  - `timemachine.js` — Instance time machine under the simulator (#51)
  - `drills.js` — On-call drills with a clock and a cited debrief (#50)
  - `review.js` — Review book: spaced review of wrong answers (#76)
  - `search.js` — Site search in the browser, English and Chinese (#77)
  - `words.js` — Tap-to-explain terms in plain English, Beginner mode
  - `basics.js` — Basics 101: twelve fundamental lessons with checks
  - `crash.js` — 10-minute course: five steps and three checks
  - `decision-lab.js` — Decision lab: decision table, agility comparison, rules pitfalls
  - `capstone.js` — Capstone: clothing-store markdown approval (agent, rules, manager, process)
  - `controls.js` — Controls for regulated industries: controls, frameworks, evidence
  - `pro.js` — Professional mode (header switch or ?mode=pro)
  - `brief.js` — Builds the executive briefs from the control map
  - `kit.js` — Builds the classroom kit: the board, the cards, the log sheet and the answer key
  - `fun.js` — Reading times, explorer progress, badges, did-you-know
  - `mobile.js` — Phone guide, sections menu, previous/next, back to top, offline registration
  - `explainer.js` — "Start here" content (author's view items labelled)
  - `explainer-app.js` — "Start here" interactions: toggle, sorting game, decision guard, timeline
  - `read.js` — renders the reading version from the same content files
  - `app.js` — navigation, simulator, scan lab, glossary search, quiz
- `tools/`
  - `build_diagrams.js` — writes assets/diagrams/*.svg from js/diagrams.js
  - `agent_scan.py` — Python version of the scan
  - `verify_official.py` — fetches every official IBM page behind the v3.1 content and confirms the supporting sentence is still there (`python3 tools/verify_official.py`)
  - `merge_knowledge_bilingual.mjs` — one-shot merge of EN + ZH knowledge into bilingual `js/knowledge.js`
  - `make_synthetic.py`
- `tests/`
  - `check_bilingual_kb.mjs` — every knowledge family/topic fact has matching `en`/`zh`
  - `check_bilingual_scenarios.mjs` — every scenario field has matching `en`/`zh` and IBM (or IBM GitHub) sources
  - `check_sources.mjs` — one list of IBM sources: no URL declared twice, no URL declared outside `js/ibm-sources.js` by the planner or scenarios, no exact duplicate in the knowledge base
  - `run_for_real_verify.py` — Run-it-for-real file cross-check (no IBM entitlement)
  - `smoke_test.py` — headless browser check of every section

</details>

<details>
<summary><b>Editing content</b></summary>

All text lives in `js/content.js` in one `window.ACADEMY` object, so content changes rarely touch layout or logic.

- `architecture`\
  Shape: `{ id, name, role, text, tip }[]`\
  Rendered in: Architecture tiles
- `auditTables`\
  Shape: `[table, description][]`\
  Rendered in: Architecture → Process Audit tables
- `lifecycle`\
  Shape: `[stage, description][]`\
  Rendered in: Lifecycle tiles
- `lifecycleDates`\
  Shape: `[event, date][]`\
  Rendered in: Lifecycle → release table
- `bpmn`\
  Shape: `{ group, items: [name, description][] }[]`\
  Rendered in: BPMN
- `patterns`\
  Shape: `{ name, tag: "classic" \| "agent era", problem, solution, when }[]`\
  Rendered in: Patterns
- `cases`\
  Shape: `{ name, flow: string[], lesson }[]`\
  Rendered in: Cases
- `glossary`\
  Shape: `[term, definition][]`\
  Rendered in: Glossary
- `market`\
  Shape: `{ sizing, signals, takeaways }`\
  Rendered in: Market
- `quiz`\
  Shape: `{ q, a: string[], c: correctIndex, e: explanation }[]`\
  Rendered in: Quiz
- `sources`\
  Shape: `[title, url][]`\
  Rendered in: Market → Sources

The knowledge base lives in `js/knowledge.js` as `window.KNOWLEDGE`. **Facts are a catalog:** each fact is `{ id, en, zh, sources: number[], reviewed }` (ids like `releases.01`). Topics hold `{ id, title: { en, zh }, summary: { en, zh }, practice: { en, zh }, facts[], sources, reviewed, image?, official? }`, and family rows are `{ name: { en, zh }, role: { en, zh } }`. A short resolver picks `en`/`zh` for `window.LANG` and leaves each fact as `{ id, text, sources, reviewed }`. Do **not** put topic translations in `js/zh/guides.js`. `glossary`, `quiz` and numbered `sources` stay English here (Chinese for those still comes from zh overlays).

Rules for content: cite a public source for every factual claim, keep dates absolute (e.g. "Oct 2027", not "next year"), never add customer names, revenue figures or non-public material, always fill both `en` and `zh`, give every fact a stable `id` and a `reviewed` date, and run `node tests/check_bilingual_kb.mjs` plus `python3 tools/verify_fact_claims.py` before opening a PR that touches knowledge text.

</details>

<details>
<summary><b>Testing</b></summary>

```bash
pip install playwright
playwright install chromium
node tests/check_bilingual_kb.mjs
node tests/check_sources.mjs
examples/java-bpms/run-tests.sh
node examples/js-process-engine/test.js
python3 tools/verify_fact_claims.py
python3 tests/run_for_real_verify.py
python3 tests/smoke_test.py
```

GitHub Actions runs the same checks (`.github/workflows/smoke-test.yml`) on every pull request and every push to `main`. Turn on branch protection for `main` (require the `smoke` check) so that a failing change cannot be merged.

**What the gates check.** `check_bilingual_kb.mjs` asserts every knowledge fact is a bilingual catalog row with `id`, `sources` and `reviewed`. `verify_fact_claims.py` re-runs that catalog check and `verify_official.py` (exact sentences still on the cited IBM pages). `run_for_real_verify.py` cross-checks the Process Engine track files without an IBM entitlement, and runs `docker compose config` when Docker is present. The Playwright smoke test serves the site locally, opens every section at phone width (390 × 844), and checks the IBM webMethods title, knowledge counter, family table and cited knowledge topics, the beginner path, every how-to guide, the demo script and the hands-on lab with its progress tracker, troubleshooting search and filters, a role self-check and the class agenda, exercises the Start-here interactions, runs the simulator to completion and the Agent Scan Lab on the synthetic sample, checks that `read.html` has five diagrams, a complete quiz and answer key and all sections filled, checks the phone guide, the sections menu, Previous/Next on every section, back to top, no horizontal overflow at 360 px in any section, and that the manifest icons and service worker exist, and fails on any JavaScript error.

</details>

<details>
<summary><b>Design principles</b></summary>

- **Beginner first.** Pick a role, see one picture, do one thing; details come later.
- **Mobile first.** Single column, a ☰ Sections menu, Previous / Next, no sideways scrolling at 360 px, and installable as an app.
- **No dependencies.** Plain HTML, CSS and JavaScript; nothing to install, nothing that breaks on a library update.
- **Privacy by design.** No analytics, accounts or cookies. Progress, badges and uploaded CSVs stay in your browser. The service worker only caches this site's own files for offline use.
- **Every fact cited.** Public sources and absolute dates. Opinions are labelled *Author's view*.
- **Honest numbers.** Placeholders and synthetic data are labelled wherever they appear.

</details>

<details>
<summary><b>Roadmap</b></summary>

**Next**
- [ ] **Practice sandbox:** simplified, clearly labelled practice screens to accept a task, tick Execution Enabled and hot deploy a rule, with no environment needed
- [x] **Knowledge base:** what changes from 10.15 to 12.1, release by release
- [ ] **Simulator:** timer escalation and parallel-gateway scenarios

**Later**
- [x] Chinese user interface (#68)
- [x] Module on moving webMethods Business Rules to IBM ODM decision services (knowledge topic)
- [ ] Agent Scan Lab: adjustable thresholds and CSV export

**Before each release:** run `python3 tools/verify_fact_claims.py --stamp`. When every quoted IBM sentence is found, it writes today's date and counts to `js/verified.js`, which the planner, scenarios and knowledge base show. Between releases, `.github/workflows/ibm-check.yml` repeats the check every Monday and opens an issue labelled `ibm-docs-drift` when a sentence is missing (and closes it when the check passes again).

**Done in v4.0.0:** the BPM Sandbox (`sandbox.html`). Its engine is `js/sandbox/engine.js` (no DOM), its data and missions are `js/sandbox/data.js`, its screens are `js/sandbox/app.js`. To change a behaviour: find the IBM sentence first, add it to `SANDBOX_CHECKS` in `tools/verify_official.py`, change the engine, add a test to `tests/sandbox_engine.test.mjs` named after the behaviour, and cite the page in the tab's *How the real product does it* list (`real` in `data.js`, keys from `js/ibm-sources.js`). Where IBM's pages are silent, say so under *What this sandbox simplifies*. Run `node tests/sandbox_engine.test.mjs` and `python3 tests/sandbox_play.py`. Never copy an IBM screen, icon or logo.

**Done in v3.5.0:** each knowledge fact's id opens a prefilled *Report a fact* issue form (`.github/ISSUE_TEMPLATE/fact-report.yml`); the user test is 20 minutes with an upgrade task and a fact-check task; results go in `docs/user-tests/RESULTS.md`.

**Done in v3.4.0:** one list of IBM sources (`js/ibm-sources.js`, `tests/check_sources.mjs`); a weekly IBM docs check; the *Last checked* stamp; the upgrade planner's readiness report (print, PDF, Markdown); content under CC BY 4.0 and code under MIT; scenario steps cite catalog facts by id (#136).

**Done in v3.3.0:** knowledge facts are a catalog (`id`, `en`, `zh`, `sources`, `reviewed`) re-checked by `tools/verify_fact_claims.py`; the front door shows four products, with Upgrade planner and scenarios together as *Solve real problems*.

**Done in v3.2.0:** scenario track *Solve real problems* / 实战场景 (`scenarios.html`), bilingual data, CI parity gate, front-door and role-path links; release docs `docs/PRD-v3.2.0.md`, `docs/PRD-v3.2.0.zh.md`, `docs/RELEASE-NOTES-v3.2.0.md`, `docs/RELEASE-NOTES-v3.2.0.zh.md`.

**Done in v3.1.1:** the knowledge base keeps English and Chinese together in `js/knowledge.js`, with a CI check; a no-entitlement verify gate for Run it for real (#125).

**Done in v3.1.0:** an upgrade planner (`upgrade.html`) and four knowledge topics on patching, users and sign-on, containers, and high availability and backup, all from official IBM pages; `tools/verify_official.py` re-checks them.

**Done in v3.0.2:** every documentation link points to a verified IBM page, and the facts were re-checked against those pages (#120; log in `docs/link-audit-2026-11-29.txt`).

**Done in v3.0.1:** English is the official default language on every page, with 中文 one tap away (#117); the 11.1 fact cites IBM's own lifecycle page.

**Done in v3.0.0:** *Run it for real* (`run.html`, `examples/run-for-real/`): a cited path from the simulator to a BPM 12.1 Process Engine; the README shortened to one screen, with the long guide, contributor notes and sources moved to `docs/`.

**Done in v2.7.0:** *BPMS Quest* (`play.html`), a six-level game course in one offline file with stars and a certificate; hands-on tools in ten knowledge topics (join lab, task life cycle, vote calculator, Code Engine picker, CSV import lab, resubmit lab, support timeline, invoice matcher, archive-run explainer, version-enabled check, task-rule game) and guess-first questions; quiz answers spread evenly over all four positions; call activity and boundary event facts follow the documentation wording.

**Done in v2.6.0:** a capstone exercise, *clothing-store markdown approval* (agent proposes, three rules decide, a manager approves or a timer escalates, every step audited; 26 sections), and three new or fuller cited knowledge topics: *Deploying decision services on IBM Cloud*, *Process design building blocks* and a fuller *Task Engine and human work* (21 topics, 165 facts, 50 terms, 41 questions).

**Done in v2.5.0:** a new cited knowledge topic, *Business Rules in practice* (19 topics, 142 facts): data models and Sync Data Model, event rules inside rule sets, local testing with Run As, data provider and verification services, CSV import, the Integration Server REST invoke service and its default for missing inputs, and auditing to the database; glossary 46 terms, quiz 36 questions (#104).

**Done in v2.4.0:** an unplugged classroom kit (#54); knowledge base grown to 18 cited topics and 133 facts, including moving Business Rules to IBM ODM and what changes from 10.15 to 12.1; phone-friendly READMEs; a 15-minute user test kit; the PRD rewritten and published in Chinese.

**Done in v2.3.0:** the whole site in Chinese (#68); site search; a review book with spaced review; on-call drills, instance time machine and swipe sort; knowledge base grown to 11 cited topics and 72 facts; an optimization primer page with three demos.

**Done in v2.2.0:** a 10-minute course for people who know nothing yet: five steps, five pictures, three checks; the first step of the *New here* path.

**Done in v2.1.0:** Controls for regulated industries; Professional mode; executive briefs for banking and insurance; last-reviewed dates.

**Done in v2.0.0:** Fix the diagram (five puzzle levels); Mia's request, a story through the whole course; 11 more diagrams; knowledge topics on Monitor/Optimize and upgrading from 10.15; cited rules pitfalls; an automatic smoke test on every pull request.

**Done in v1.3.0:** Basics 101 and the Decision lab.

**Done in v1.2.0:** tap-to-explain terms and Beginner mode.

**Done in v1.1.0:** role paths, the one-picture map, the hands-on lab, troubleshooting, cheat sheets and self-checks, the class plan, the phone app with offline mode, reading times, 14 diagrams, badges, and author credit. See the [changelog](../CHANGELOG.md).

</details>

<details>
<summary><b>Contributing</b></summary>

Issues and pull requests are welcome. Please keep changes small, cite public sources for any new facts, run `tests/smoke_test.py` before opening a PR, and do not include confidential or customer data.

**Try it with a real user:** run the [20-minute user test](USER-TESTING.md) and file the results with the [feedback form](https://github.com/Xudaniel/webmethods-bpms-academy/issues/new?template=feedback.yml).

</details>
