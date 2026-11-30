# Product requirements: Solve real problems (v3.2.0)

**English** · [中文](PRD-v3.2.0.zh.md)

> **Author and product owner:** Daniel Yuanpeng Xu  
> Independent learning resource. Not an official IBM site.

**Status:** shipped in [v3.2.0](https://github.com/Xudaniel/webmethods-bpms-academy/releases/tag/v3.2.0) · **Live track:** [scenarios.html](../scenarios.html) · **Parent PRD:** [PRD.md](PRD.md)

This document describes only the **scenario track** delivered in v3.2.0 (PR [#132](https://github.com/xudaniel/webmethods-bpms-academy/pull/132)). It is based on what was built and cited; it does not invent product behaviour or measured outcomes.

## 1. Problem

The academy already teaches components (Process Engine, Monitor, Designer, upgrade planner, Run it for real). Operators and developers still ask for paths organised around **jobs they hit in the field**:

1. Plan a move from **10.15 to 12.1** before end of support (31 Oct 2027), without guessing unsupported upgrade paths.
2. Understand what public docs say you can run **without My webMethods Server** in 12.x, and what still needs MWS / Task Engine / Monitor UI.
3. Diagnose a **stuck or failed process instance** and know when Closest / Earliest resubmit apply.
4. Apply **Process Engine quality-of-service and scaling basics** without treating the laptop stack as a cluster proof.

Feature pages scatter those answers. The scenario track gathers them, reuses existing knowledge topics and the upgrade planner, and marks gaps as **not verified**.

## 2. Goals

| ID | Goal |
| --- | --- |
| G1 | Four scenarios cover upgrade, living without MWS, stuck/resubmit, and PE performance, each with symptom/goal, steps, decision points, common mistakes, and a short self-check. |
| G2 | Every factual claim cites a public IBM Documentation / Support page (or the published IBM helm Process Engine example on GitHub); unverified items are listed explicitly. |
| G3 | English and 中文 live in one data file (`js/scenarios-data.js`) using `{ en, zh }`, matching the bilingual pattern from PR #125. |
| G4 | The track is reachable from the front door (*Other ways in*), the phone sections menu, and at least the Process developer and Operations role paths. |
| G5 | CI gates bilingual parity and source URL shape; smoke covers EN/zh rendering, four cards, self-check, and IBM-only external links; service worker caches the new page. |
| G6 | Each scenario states what **Run it for real** can and cannot demonstrate (e.g. no MWS / Monitor UI / Task Engine on that stack). |

## 3. Target users / personas

| Persona | Primary need from this track |
| --- | --- |
| Operations | Stuck/failed instances, privileges, when resubmit is documented vs impossible (e.g. Failed Escalated). |
| Process developer | QoS trade-offs, enabling without MWS (documented routes + not verified on the laptop stack), upgrade path facts. |
| Customer / architect (secondary) | What a minimal 12.x footprint without MWS actually loses, according to public pages. |
| Trainer (secondary) | A problem-shaped path that complements the feature course for workshops. |

## 4. Scope (shipped)

### 4.1 Four scenarios

1. **Upgrade from 10.15 to 12.1** — lifecycle dates, Installer supported-path table, guide order; deep-links to `upgrade.html` and knowledge topics `upgrade` / `bpm-1015-to-121`.
2. **Living without My webMethods Server (what docs confirm)** — optional MWS in the helm PE example; Monitor UI and Task Engine still on MWS; MWS Docker image built with `mws-docker.sh`; not-verified enabling without MWS on the academy stack.
3. **A process instance is stuck or failed** — Process Instances page, statuses, Resubmit Closest / Earliest, privileges and logging level; stack note that Monitor UI is not in Run it for real.
4. **Process Engine performance and scaling basics** — QoS per model (Optimize Locally, Volatile Transition Documents, Volatile Tracking), logging level, high-level cluster layouts; multi-node failover outside the laptop stack.

### 4.2 Deliverables

- `scenarios.html`, `js/scenarios-data.js`, `js/scenarios.js`, `js/zh/scenarios.js`
- Front-door tile, `js/path.js` / `js/zh/core.js` steps for **dev** and **ops**, phone `branches` entries
- `tests/check_bilingual_scenarios.mjs`, smoke coverage, `sw.js` cache `wm-academy-v3.2.0`
- Extra sentences in `tools/verify_official.py` for Monitor resubmit/status and PE QoS/cluster pages used by the track
- CHANGELOG entry **3.2.0** (author Daniel Yuanpeng Xu)

### 4.3 Non-goals

- Replacing IBM upgrade or operations runbooks.
- Shipping My webMethods Server, Task Engine, Business Rules, or a Designer project in Run it for real.
- Claiming a command-line-only replacement for every Monitor UI action (listed as not verified).
- Inventing a “replacement product” for My Inbox.
- Merging or shipping the open fact-catalog / front-door-tiers work in PR #130 (not part of v3.2.0).
- Publishing measured learning analytics or production SLAs (none collected).

## 5. Requirements

| ID | Requirement | Acceptance (as built) |
| --- | --- | --- |
| R1 | Bilingual scenario data in one file | `node tests/check_bilingual_scenarios.mjs` passes (4 scenarios, 18 sources). |
| R2 | Sources are IBM docs/support or IBM GitHub | Gate rejects other external hosts; smoke rejects non-IBM `http` links on the page (except `github.com/IBM/`). |
| R3 | Reuse, don’t duplicate, long fact lists | Steps link to upgrade planner and `#kb-*` topics. |
| R4 | Self-check per scenario | At least one bilingual MCQ with feedback; smoke clicks an option. |
| R5 | Stack honesty | Each scenario has `stack` + `needs` bilingual text; unverified arrays where applicable. |
| R6 | Discoverability | Entry tile + ops/dev paths + phone menu; smoke asserts tiles and path text. |
| R7 | Version | Footers / SW / CITATION / badges name **v3.2.0**. |

## 6. Success metrics

These are **definition-of-done checks**, not measured production KPIs (no analytics in the product):

| Metric | Target used for v3.2.0 |
| --- | --- |
| Scenario count | 4 shipped |
| Bilingual CI | `check_bilingual_scenarios.mjs` green |
| Smoke | Playwright smoke green on the PR (and documented local run) |
| Citation policy | No scenario invents settings/versions; gaps labelled **not verified** / **未核实** |
| Role coverage | Operations and Process developer paths include the track |

No learner completion rates, NPS, or support-ticket reductions are claimed.

## 7. Citations policy

- Prefer `www.ibm.com/docs` and `www.ibm.com/support`.
- The IBM helm Process Engine README may be cited for the optional-MWS shape of the academy stack.
- Absolute dates (e.g. 31 Oct 2027), not relative ones.
- Product and menu names stay in English in both languages.
- When a public page does not confirm behaviour on the academy laptop stack, say **not verified**.

## 8. Risks

| Risk | Mitigation in v3.2.0 |
| --- | --- |
| IBM topic URLs or wording drift | `verify_official.py` extended; re-run before future releases. |
| Learners expect Monitor UI on Run it for real | Explicit “Not in that stack” callouts on every scenario. |
| Over-claiming “without MWS” | Scenario limited to documented losses; unverified list for enablement APIs. |
| Divergence from upgrade planner | Upgrade scenario points at planner instead of copying 15 steps. |

## 9. Open questions

1. Should a fifth scenario (e.g. Business Rules Hot Deploy without Designer rebuild) be added once cited depth matches the first four?
2. When (if) PR #130 merges, should scenario facts adopt the catalog `{ id, sources[], reviewed }` shape?
3. Can any “enable without MWS” route be marked ✅ ran-it on a documented stack the academy maintains?
4. Should Operations / Developer paths *start* with a scenario picker for returning users, or keep scenarios as a last step?

## 10. References

- Track: [scenarios.html](../scenarios.html) · data: [js/scenarios-data.js](../js/scenarios-data.js)
- PR: [#132](https://github.com/xudaniel/webmethods-bpms-academy/pull/132)
- Related: bilingual KB (#125 / v3.1.1), upgrade planner (v3.1.0), Run it for real (v3.0.0)
- Release notes: [RELEASE-NOTES-v3.2.0.md](RELEASE-NOTES-v3.2.0.md)
