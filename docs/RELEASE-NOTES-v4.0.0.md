# IBM webMethods BPMS Academy 4.0.0: the BPM Sandbox

**10 December 2026 · Daniel Yuanpeng Xu**

**English** · [中文](RELEASE-NOTES-v4.0.0.zh.md)

4.0.0 is the first release where you can *use* a BPM system in the academy instead of reading about one. Open the [BPM Sandbox](https://xudaniel.github.io/webmethods-bpms-academy/sandbox.html) on a phone or a laptop. Nothing to install, no account, and it works offline.

## What you can do

The sandbox has the applications a real IBM webMethods BPM installation has, and six people to sign in as.

| Tab | You can |
| --- | --- |
| **Request** | Submit a purchase request, which publishes the document that starts a process |
| **Designer** | Change the process model on a diagram, read Problems, **Build and upload for execution**, enable the new version, set the Minimum Logging Level and quality of service |
| **My Inbox** | Accept, Release, Delegate, Submit and Complete tasks as a manager or a director |
| **Monitor** | Find an instance, read its diagram, Step Summary and pipeline; Suspend, Resume, Stop; Resubmit from a step; enable or disable a model version; change the logging level |
| **Rules** | Edit a decision table, test it, Hot Deploy it |
| **Server** | Make a service fail, restart the server, read the server log |
| **Missions** | Eight short jobs that tick themselves as you work |

### The eight missions

1. **Run your first process.** A small request finishes with no person involved.
2. **Approve as a person.** A larger request waits in a manager's inbox.
3. **Why did it not start?** No version is enabled; the form cannot tell you, the server log can.
4. **Change the policy without a developer.** Edit the rule, Hot Deploy, no rebuild.
5. **Repair a failed instance.** A service is down; fix it and resubmit the failed step.
6. **Nobody answered.** The task expires and the decision goes to the director.
7. **Restart the server.** Which instances survive depends on Volatile Tracking.
8. **How much does Monitor remember?** The logging level decides what you can see later.

## The same logic as the product

The engine follows what IBM documents publicly for webMethods BPM 12.1. A few of the rules you will meet:

- A version you build is **not enabled automatically**, and only one version is enabled at a time.
- An exclusive gateway with no true condition and no **Default** transition causes a run-time exception.
- When a step fails, the other tracks still run to their conclusion. The join that was waiting shows **Unsatisfied Join**.
- A failed step can always be resubmitted. A step of a Completed instance can be resubmitted only if you enabled it for resubmission **before** the instance started.
- An accepted task stays in the other assignees' inboxes, marked as accepted.
- Monitor cannot set a logging level below the **Minimum Logging Level** from Designer.

Each tab has a **How the real product does it** box: 33 lines, each with the IBM page it comes from (43 pages).

One finding is worth knowing even if you never open the sandbox: in IBM's table of supported boundary events, a **user task takes no timer boundary event**. The sandbox therefore does what the documentation supports. The task expires, its status reaches the process, and a gateway tests it.

## Same names, own design

The sandbox uses the product's own names, menu paths, statuses and actions, so what you learn transfers. It does **not** copy IBM's screens, icons or logo: the layout and colours are the academy's own, and every tab says it is a teaching simulation, not IBM software. [PRD-v4.0.0.md](PRD-v4.0.0.md) section 6 gives the reasons.

**What this sandbox simplifies** is a list on the page itself: one model, one decision table, no subprocesses, correlation or boundary events, and several places where IBM's pages are silent and the sandbox uses its own convention.

## How it is kept true

- **55 sentences on 27 IBM pages** that the engine's rules rest on are in the weekly IBM check (45 of the sentences and 23 of the pages are new to it). The check now covers **213 sentences on 120 official IBM pages**; all were found on 10 December 2026.
- **32 engine tests** (`tests/sandbox_engine.test.mjs`), each named after the documented behaviour it protects.
- **A full playthrough** (`tests/sandbox_play.py`) of all eight missions in English and Chinese at 360 px, on every pull request.

## Also in this release

- The front door's second product is now **Sandbox, quest and lab**, and the phone menu links to the sandbox.
- `tests/check_sources.mjs` knows the sandbox: its 43 IBM pages come from the shared list in `js/ibm-sources.js`, which now holds 81 pages.
- Version strings are **v4.0.0**.

Product requirements: [PRD-v4.0.0.md](PRD-v4.0.0.md) · [中文](PRD-v4.0.0.zh.md). Work items: epic [#153](https://github.com/xudaniel/webmethods-bpms-academy/issues/153) and stories #139 to #148. Full list: [CHANGELOG.md](../CHANGELOG.md).

## Try it

```bash
git clone https://github.com/Xudaniel/webmethods-bpms-academy.git
cd webmethods-bpms-academy
python3 -m http.server 8000   # then open http://localhost:8000/sandbox.html
```

*Personal project by Daniel Yuanpeng Xu. Not affiliated with, sponsored or endorsed by IBM, Software AG or any IBM competitor. Public, official IBM sources only; no customer data.*
