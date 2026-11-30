# IBM webMethods BPMS Academy 3.2.0

**30 November 2026 · Daniel Yuanpeng Xu**

**English** · [中文](RELEASE-NOTES-v3.2.0.zh.md)

3.2.0 adds a scenario track so the course can be used the way operators and developers already talk: by the problem in front of them. It also closes the loop on the bilingual “content as data” work that started after 3.0.0.

## Solve real problems

[Solve real problems](../scenarios.html) / 实战场景 is a fourth way in beside the feature course, the upgrade planner and Run it for real. Four scenarios ship:

1. **Upgrade from 10.15 to 12.1** — support clock, Installer path table, guide order; links the existing [upgrade planner](../upgrade.html) and knowledge topics instead of copying them.
2. **Living without My webMethods Server** — only what public pages confirm (optional MWS in IBM’s helm Process Engine example; Monitor UI and Task Engine still need MWS; build MWS images with `mws-docker.sh`). Gaps are labelled **not verified**.
3. **A process instance is stuck or failed** — Monitor statuses, Resubmit Closest / Earliest, privileges and logging level, cited to Monitor 12.1.
4. **Process Engine performance and scaling basics** — quality-of-service per model and high-level cluster layouts from Process Engine 12.1 docs.

Each scenario has a symptom/goal, steps, decision points, common mistakes, a short self-check, a **Run it for real** note, and an explicit list of components that stack does not include (My webMethods Server, Task Engine, Monitor UI, multi-node failover, and so on). English and 中文 share `js/scenarios-data.js`. Linked from *Other ways in*, the phone menu, and the Process developer and Operations paths. CI: `tests/check_bilingual_scenarios.mjs`; smoke covers both languages; service-worker cache is `wm-academy-v3.2.0`.

Product requirements for this track: [PRD-v3.2.0.md](PRD-v3.2.0.md) · [PRD-v3.2.0.zh.md](PRD-v3.2.0.zh.md). Shipped in PR [#132](https://github.com/xudaniel/webmethods-bpms-academy/pull/132).

## Since v3.0.0

### Content as data and CI (PR #125 → v3.1.1)

After 3.0.0’s Run it for real track and slim front door, PR [#125](https://github.com/xudaniel/webmethods-bpms-academy/pull/125) (released as **v3.1.1**) put knowledge-base family rows and topic title/summary/facts/practice into one bilingual file (`js/knowledge.js`, `{ en, zh }`). `node tests/check_bilingual_kb.mjs` guards matching languages and counts (25 topics, 199 facts). CI also gained `tests/run_for_real_verify.py`: without an IBM entitlement it cross-checks compose, env, config, scripts and READMEs, and runs `docker compose config` when Docker is present.

### Intermediate releases (already tagged)

Between 3.0.0 and this release, the academy also shipped:

- **v3.0.1 / v3.0.2** — English-first defaults and a full pass that pointed documentation links at current IBM pages.
- **v3.1.0** — Upgrade planner (`upgrade.html`) and four official-only knowledge topics, with `tools/verify_official.py`.

See [CHANGELOG.md](../CHANGELOG.md) for the full lists.

### Fact catalog and front-door tiers (PR #130) — not in this release

PR [#130](https://github.com/xudaniel/webmethods-bpms-academy/pull/130) (*fact catalog* + four product tiers on the front door) was **still open** when v3.2.0 was cut. It is **not** included in this tag. Merge it separately if and when it is ready.

## Install

The live site updates when GitHub Pages builds from `main`. To read locally:

```bash
git clone https://github.com/Xudaniel/webmethods-bpms-academy.git
cd webmethods-bpms-academy
git checkout v3.2.0
python3 -m http.server 8000
```

Open <http://localhost:8000/scenarios.html> or <http://localhost:8000/#start>.

**Cite as:** Xu, Daniel Yuanpeng (2026). *IBM webMethods BPMS Academy* (Version 3.2.0). https://github.com/xudaniel/webmethods-bpms-academy
