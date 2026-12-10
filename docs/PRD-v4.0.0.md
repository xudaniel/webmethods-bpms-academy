# PRD: v4.0.0, the BPM Sandbox

**Author:** Daniel Yuanpeng Xu · **Date:** 10 December 2026 · **Status:** shipped in v4.0.0

**English** · [中文](PRD-v4.0.0.zh.md) · Main product document: [PRD.md](PRD.md)

## 1. Summary

Until now the academy explained IBM webMethods BPMS and let people run one fixed simulation. Nobody could *use* a BPM system here: change a model, build it, forget to enable it, approve a task as a manager, break a service, and repair the instance in Monitor.

v4.0.0 adds the **BPM Sandbox** (`sandbox.html`): a working BPM in the browser with the applications a real installation has. It follows the behaviour that IBM documents publicly for webMethods BPM 12.1, cites the IBM page for each behaviour, and says plainly where it is simpler than the product.

## 2. Problem

- A reader without an IBM entitlement cannot touch the product. *Run it for real* needs a licence and Docker, and its minimal stack has no My webMethods Server, so it has no Monitor screens and no task inbox.
- Reading that "only one version of a model can be enabled" is not the same as submitting a request and watching nothing start.
- Trainers asked for something a class can do on phones in ten minutes with nothing installed.

## 3. Who it is for

| Person | What they do in the sandbox |
| --- | --- |
| Beginner, customer | Submit a request, approve it as a manager, see the process finish |
| Business analyst | Change a decision table, test it, Hot Deploy it, see the next request follow the new policy |
| Process developer | Edit the model, read Problems, build and upload, enable the version, set quality of service |
| Operations | Find a failed instance, read the error, fix the cause, resubmit; suspend, resume, stop; restart the server |
| Trainer | Run the eight missions with a class; reset the sandbox between groups |

## 4. Goals and non-goals

**Goals**

1. A reader can do the main jobs of each role with their own hands, on a phone, offline, in English or Chinese.
2. The logic matches what IBM documents: the same rule gives the same result as the documented product would.
3. The screens use the product's own names, menu paths, statuses and actions, so what a reader learns transfers.
4. Every behaviour cites an official public IBM page, and the weekly check notices when IBM changes one.
5. The sandbox is honest about what it leaves out.

**Non-goals**

- It is not IBM software and does not run IBM code. It connects to no server.
- It is **not a pixel copy of IBM's screens**. See section 6.
- It does not cover every feature. Section 8 lists what is left out.
- It is not a certification or a substitute for IBM training.

## 5. What ships

Seven tabs. A bar at the top shows who is signed in (six people with different roles and privileges) and the sandbox clock.

| Tab | In the real product | What you can do |
| --- | --- | --- |
| **Missions** | (the academy's own) | Eight short jobs; every step ticks itself when the sandbox state shows it was done |
| **Request** | A form that publishes a start document | Submit a purchase request; see whether an instance started |
| **Designer** | Designer, Process Development | Select steps on the diagram, edit them, add and remove steps and transitions, set If Condition and Default, expiry of a user task, version, Minimum Logging Level and quality of service; read Problems; **Build and upload for execution**; enable the new version |
| **My Inbox** | My webMethods > My Inbox | Open a task, Accept, Release, Delegate, Submit, Complete; read the Data View and the Audit View |
| **Monitor** | My webMethods > Monitoring > Process Instances, and Administration > Business Processes | List and filter instances; open the Process Instance Detail with the diagram coloured by status, Step Summary, pipeline, Control Actions; Suspend, Resume, Stop; Resubmit from a step, with or without an edited pipeline; enable or disable a model version; change its logging level |
| **Rules** | My webMethods > Business Rules | Edit a decision table (conditions, results, In Effect, order), test it with sample data, Hot Deploy, discard changes |
| **Server** | Integration Server Administrator | Make a service fail or work again, restart the server, read the server log, reset the sandbox |

The sample process is a purchase request with 15 steps: a budget service, a rule task, a manager approval that can expire and hand over to a director, a rejection path, and two parallel service steps that an AND join waits for.

### The engine rules (each cited on the page)

- A build is not enabled automatically. Only one version of a model is enabled at a time. With no enabled version, a start document starts nothing.
- A running instance stays on the version it started with.
- Exclusive gateway: one path; the Default when no condition is true; a run-time exception when there is no Default. Parallel gateway: every path, and an AND join that waits for all of them.
- A condition on a field that is not in the pipeline is false.
- When a step fails, its path stops, other tracks run to their logical conclusion, and the instance is then Failed. A join that received only some of its inputs shows **Unsatisfied Join**.
- Instance statuses: Started, Completed, Failed, Suspended, Resumed, Stopped. Suspend, Resume and Stop are allowed only from the statuses IBM lists.
- A failed step is enabled for resubmission automatically. A step of a Completed instance can be resubmitted only if it was enabled for resubmission before the instance started and its pipeline was logged.
- Logging levels 1 to 5 with IBM's names decide what Monitor can show. Monitor cannot set a level below the Minimum Logging Level set in Designer.
- A task appears in the inbox of everyone it is assigned to. One user accepts at a time. A task is delegated to one person. When a task is Completed or Expired, its data and its status go to the process, and a transition can test the status.
- A decision table change is not live until Hot Deploy, and then needs no rebuild of the process.
- With Volatile Tracking on, a server restart loses the status of running instances; with it off they continue.

## 6. The decision about the user interface

The request was a demo "basically the same as the real BPM, even the UI". The sandbox goes as far as it properly can:

- **The same:** names of applications, menu paths, page and panel names, field names, statuses, action names, privilege names for Monitor, and the logic behind them. All of these come from IBM's public documentation and are cited.
- **Not the same, on purpose:** the visual design. The sandbox uses the academy's own layout, colours and shapes. It copies no IBM screen, icon or logo.

Reasons: (1) the project uses public, official sources only, and IBM's screens are not something this project has a right to reproduce; (2) the academy states on every page that it is not affiliated with IBM, and a look-alike would blur that; (3) the real screens are desktop layouts, and the academy is phone-first; (4) what transfers to the job is knowing the names, the statuses and why the engine did what it did, and those are exact.

Every tab has a **How the real product does it** box with the real path, the real behaviour and the IBM page.

## 7. Fidelity: how it is kept true

| Mechanism | What it does |
| --- | --- |
| Research file | 333 sentences copied from 67 IBM pages before the engine was written; where IBM's pages are silent, the gap is recorded and the sandbox says the behaviour is its own |
| 33 cited lines | Each *How the real product does it* line names its IBM page (43 pages in `js/ibm-sources.js`) and, where one exists, the knowledge-base fact |
| 55 probes | `tools/verify_official.py` holds 55 sentences on 27 IBM pages that the engine's rules rest on. The weekly check opens an issue when one disappears |
| 32 engine tests | `tests/sandbox_engine.test.mjs` runs the engine without a browser; each test is named after the documented behaviour it protects |
| Playthrough | `tests/sandbox_play.py` plays all eight missions in English and Chinese at 360 px, plus the refusals and edge cases |
| *What this sandbox simplifies* | Ten bullets on the page, in both languages |

## 8. What is left out (stated on the page)

One model, one decision table, six people, three services. No correlation, subprocesses, call activities, loops, messages, signals or boundary events. No inclusive or complex gateway. No Failed (Escalated) or Revised status, no update of a running instance to a new version, no Resubmit Closest or Resubmit Earliest, no error handler steps. One approval form for all tasks; no Assign to Users, suspended or votable tasks, or task rules. No date ranges for In Effect. The clock moves only when the reader moves it.

One finding changed the design: in IBM's table of supported boundary events, a **user task takes no timer boundary event**. The first design had one. The sandbox now does what the documentation supports: the task expires, its status reaches the process, and an exclusive gateway tests it.

## 9. Acceptance criteria

| # | Criterion | Check |
| --- | --- | --- |
| 1 | All eight missions can be completed in English and in Chinese at 360 px wide | `tests/sandbox_play.py` |
| 2 | No tab is wider than the screen; no JavaScript error | `tests/sandbox_play.py` |
| 3 | Each engine rule in section 5 has a test | `tests/sandbox_engine.test.mjs` (32 tests) |
| 4 | Every *real product* line cites a page in `js/ibm-sources.js`; every fact id exists | same file |
| 5 | Every sandbox text exists in English and Chinese | same file |
| 6 | The sandbox works offline and keeps its state after a reload | `sw.js` lists its files; playthrough reloads |
| 7 | An action without the privilege is refused and offers to switch to a person who has it | playthrough |
| 8 | The page says it is a simulation, not IBM software, and lists what it simplifies | playthrough, smoke test |
| 9 | The sentences behind the engine rules are still on IBM's pages | `tools/verify_official.py --sandbox` (55 of 55 on 10 Dec 2026) |

## 10. Risks

| Risk | Answer |
| --- | --- |
| A reader takes the sandbox for the product | Notice at the top of every tab, the page footer, and the *simplifies* list |
| IBM changes documented behaviour | Weekly check on the 55 sentences opens an issue |
| The sandbox states something IBM does not document | Those points are listed as the sandbox's own convention |
| Phone layout breaks on long tables | Tables stack into cards under 640 px; the playthrough measures overflow |

## 11. Work items

Epic [#153](https://github.com/xudaniel/webmethods-bpms-academy/issues/153), milestone *v4.0.0 BPM Sandbox*: engine #139, Task Engine and My Inbox #140, Business Rules #141, Monitor #142, Designer #143, server, clock and restart #144, missions #145, fidelity and citations #146, bilingual, phone and offline #147, release #148.

Later (open issues #149 to #152): a drag-and-drop canvas with call activities and subprocesses; message correlation and receive steps; votable tasks, task schedules and e-mail events; decision trees, event rules and CSV import.

## 12. What stays with the author

Three user tests of the sandbox with real readers (`docs/USER-TESTING.md`), and publishing the GitHub release.
