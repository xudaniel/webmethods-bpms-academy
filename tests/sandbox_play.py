"""BPM Sandbox test: opens sandbox.html at phone width (360 px) in English and in Chinese, plays all
eight missions the way a reader would, edits and versions the model in Designer, and fails on any
JavaScript error, any mission that does not tick itself, or any page wider than the screen.

Usage:  python3 tests/sandbox_play.py            (run from the repo root; needs Playwright + Chromium)
"""
import asyncio, functools, http.server, sys, threading
from playwright.async_api import async_playwright

PORT = 8767
APPS = ["missions", "request", "designer", "inbox", "monitor", "rules", "server"]

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def serve():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(QuietHandler, directory="."))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv

async def play(browser, lang, failures, errors):
    pg = await browser.new_page(viewport={"width": 360, "height": 740})
    pg.on("pageerror", lambda e: errors.append(f"[{lang}] {e}"))
    pg.on("console", lambda m: errors.append(f"[{lang}] {m.text}") if m.type == "error" and "Failed to load resource" not in m.text else None)
    await pg.goto(f"http://127.0.0.1:{PORT}/sandbox.html?lang={lang}")
    fail = lambda msg: failures.append(f"[{lang}] {msg}")

    async def tab(name):
        await pg.click(f"#sb-tab-{name}")
        wide = await pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        if wide > 0:
            fail(f"{name} is {wide}px wider than a 360px screen")
    async def user(uid):
        await pg.select_option("#sb-user", uid)
        await pg.wait_for_function(f"window.SBX_APP.state().user === '{uid}' && document.querySelector('#sb-user').value === '{uid}'")
        await pg.wait_for_timeout(300)  # the change renders a moment later
    async def submit(amount):
        await tab("request")
        await pg.fill("#sb-doc-amount", str(amount))
        await pg.click("#sb-submit")
    async def open_result():
        await pg.click("#sb-request-result button")
    async def state(expr):
        return await pg.evaluate(f"(() => {{ const s = window.SBX_APP.state(); return {expr}; }})()")
    async def done(mid):
        if not await state(f"!!s.missions['{mid}']"):
            fail(f"mission '{mid}' did not tick itself: " + str(await state(f"[0,1,2].map(i => !!s.missions['{mid}:' + i])")))
    async def first_task():
        await tab("inbox")
        await pg.click("#sb-inbox-table tbody tr:first-child button")

    for a in APPS:
        await tab(a)
        if len(await pg.inner_text(f"#sb-{a}")) < 80:
            fail(f"{a} is empty")
    if await pg.locator("#sb-simp-list li").count() < 5 or await pg.locator("#sb-sources li a[href^='https://www.ibm.com/']").count() < 6:
        fail("simplifications list or IBM sources missing")
    if "IBM" not in await pg.inner_text("#sb-notice"):
        fail("the 'not IBM software' notice is missing")

    # 1. first process: small amount, no person involved
    await submit(300); await open_result()
    if "Completed" not in await pg.inner_text("#sb-inst-status"): fail("a 300 request should complete on its own")
    if await pg.locator("#sb-inst-detail .sb-canvas g.node.done").count() < 8 or await pg.locator("#sb-inst-detail .sb-canvas g.node.dead").count() < 3:
        fail("Monitor should draw the path taken and the dead path")
    await done("first")

    # 2. human approval
    await submit(1200)
    await user("sam"); await first_task()
    await pg.click("#sb-complete")                      # not accepted yet: refused
    if await state("s.tasks[0].status") != "Active": fail("a task must be accepted before it can be completed")
    await pg.click("#sb-accept"); await pg.click("#sb-complete")
    if await state("s.instances[0].status") != "Completed": fail("approval should complete the instance")
    await done("approve")

    # 3. no version enabled: nothing starts
    await user("mia"); await tab("monitor"); await pg.click("#sb-montab-models"); await pg.click("#sb-disable")
    if await state("s.models.PurchaseRequest.enabled") != "1": fail("Mia has no privilege to disable a model")
    await pg.click("#sb-switch")                       # the message offers the user who has the privilege
    if await state("s.user") != "omar": fail("the privilege message should offer to switch to Omar")
    await pg.click("#sb-disable")
    before = await state("s.instances.length")
    await user("mia"); await submit(300)
    if await state("s.instances.length") != before: fail("no instance may start while no version is enabled")
    await user("omar"); await tab("monitor"); await pg.click("#sb-montab-models"); await pg.click("#sb-enable-1")
    await submit(300)
    await done("enable")

    # 4. change the decision table, hot deploy
    await user("priya"); await tab("rules")
    await pg.fill("#sb-rule-0-amount", "2000"); await pg.press("#sb-rule-0-amount", "Tab"); await pg.wait_for_timeout(350)
    await pg.fill("#sb-rule-1-amount", "2000"); await pg.press("#sb-rule-1-amount", "Tab"); await pg.wait_for_timeout(350)
    await pg.fill("#sb-test-amount", "1200"); await pg.click("#sb-rule-test")
    if "auto" not in await pg.inner_text("#sb-test-result"): fail("the draft table should send 1200 to auto")
    await user("mia"); await submit(1200)
    if await state("s.instances[0].pipeline.route") != "manager": fail("a draft table must not be live before Hot Deploy")
    await user("priya"); await tab("rules"); await pg.click("#sb-hot-deploy")
    await user("mia"); await submit(1200)
    if await state("s.instances[0].pipeline.route") != "auto": fail("after Hot Deploy 1200 should be auto-approved")
    await done("rule")

    # 5. a service fails; repair by resubmitting
    await user("omar"); await tab("server"); await pg.click("#sb-svc-procurement-po-create")
    await submit(300); await open_result()
    if "Failed" not in await pg.inner_text("#sb-inst-status") or await pg.locator("#sb-inst-error").count() != 1: fail("the instance should fail at Create purchase order")
    await tab("server"); await pg.click("#sb-svc-procurement-po-create")
    await tab("monitor"); await pg.click("#sb-resubmit")
    if "Completed" not in await pg.inner_text("#sb-inst-status"): fail("resubmitting the failed step should complete the instance")
    await done("repair")

    # 6. boundary timer: nobody answers for two days
    await user("mia"); await submit(5000)
    await pg.click("#sb-plus-day"); await pg.click("#sb-plus-day")
    await user("dana"); await first_task(); await pg.click("#sb-accept"); await pg.click("#sb-complete")
    await done("late")

    # 7. restart, with and without Volatile Tracking
    await user("mia"); await submit(5000)
    await user("omar"); await tab("server"); await pg.click("#sb-restart")
    await user("leo"); await tab("designer"); await pg.check("#sb-qos-tracking"); await pg.wait_for_timeout(350); await pg.click("#sb-build")
    if await pg.locator("#sb-enable-built").count() != 0: fail("rebuilding the enabled version should not ask to enable it")
    await submit(5000)
    await user("omar"); await tab("server"); await pg.click("#sb-restart")
    if await state("s.stats.restartLost") != 1 or await state("s.stats.restartKept") < 1: fail("restart should keep durable instances and lose the volatile one")
    await user("leo"); await tab("designer"); await pg.uncheck("#sb-qos-tracking"); await pg.wait_for_timeout(350); await pg.click("#sb-build")
    await done("restart")

    # 8. logging level: the developer sets the minimum, operations may only raise it
    await user("leo"); await tab("designer")
    await pg.select_option("#sb-def-logging", "3"); await pg.wait_for_timeout(350); await pg.click("#sb-build")
    await submit(300); await open_result()
    if await pg.locator("#sb-nosteps").count() != 1 or await pg.locator("#sb-resub-none").count() != 1: fail("at level 3 Monitor shows no steps and offers no resubmit for a completed instance")
    await user("omar"); await tab("monitor"); await pg.click("#sb-montab-models")
    await pg.select_option("#sb-loglevel-1", "2"); await pg.wait_for_timeout(350)
    if await state("s.defs[s.models.PurchaseRequest.versions['1'].defKey].level") != 3: fail("Monitor must not go below the Minimum Logging Level")
    await pg.select_option("#sb-loglevel-1", "5"); await pg.wait_for_timeout(350)
    await done("logging")
    # a failed step can be resubmitted even at level 3 (its pipeline is logged); then put the minimum back to 5
    await user("leo"); await tab("designer"); await pg.select_option("#sb-def-logging", "5"); await pg.wait_for_timeout(350); await pg.click("#sb-build")

    # Monitor controls: suspend, resume (status Resumed), stop; a second user cannot accept an accepted task
    await user("mia"); await submit(5000)
    await user("omar"); await open_result()
    await pg.click("#sb-suspend")
    if "Suspended" not in await pg.inner_text("#sb-inst-status"): fail("Suspend should set Suspended")
    await pg.click("#sb-resume")
    if "Resumed" not in await pg.inner_text("#sb-inst-status") or await pg.locator("#sb-actions tbody tr").count() != 2: fail("Resume should set Resumed and list two control actions")
    await pg.click("#sb-stop")
    if "Stopped" not in await pg.inner_text("#sb-inst-status") or await state("s.tasks[0].status") != "Canceled": fail("Stop should stop the instance and cancel its task")

    await tab("missions")
    if not (await pg.inner_text("#sb-mission-count")).startswith("8 / 8"): fail("all eight missions should be complete: " + await pg.inner_text("#sb-mission-count"))

    # Designer: insert a step, see the Problem, fix it, build version 2, enable it, run it
    await user("leo"); await tab("designer")
    await pg.click("g[data-id='budget']"); await pg.click("#sb-step-add")
    await pg.click("#sb-build")
    if await pg.locator("#sb-problems li").count() < 1 or await state("Object.keys(s.models.PurchaseRequest.versions).length") != 1: fail("a model with errors must not build")
    await pg.select_option("select[data-chg='stepProp'][data-arg='service']", "notify.email:send"); await pg.wait_for_timeout(350)
    await pg.fill("#sb-def-version", "2"); await pg.press("#sb-def-version", "Tab"); await pg.wait_for_timeout(350)
    await pg.click("#sb-build")
    if await state("s.models.PurchaseRequest.enabled") != "1" or await state("Object.keys(s.models.PurchaseRequest.versions).length") != 2: fail("version 2 should be built but not enabled")
    await user("omar"); await tab("monitor"); await pg.click("#sb-montab-models"); await pg.click("#sb-enable-2")
    await submit(300)
    if await state("s.instances[0].version") != "2" or await state("s.instances[0].rows.length") != 11: fail("a new instance should run version 2 with the extra step")
    # version 3: this time answer the Designer prompt
    await user("leo"); await tab("designer"); await pg.fill("#sb-def-version", "3"); await pg.press("#sb-def-version", "Tab"); await pg.wait_for_timeout(350)
    await pg.click("#sb-build"); await pg.click("#sb-enable-built")
    if await state("s.models.PurchaseRequest.enabled") != "3": fail("the enable prompt after a build should enable the new version")
    for a in APPS:
        await tab(a)

    # everything survives a reload (state lives in this browser)
    await pg.reload()
    if await state("s.instances.length") < 10 or not await state("!!s.missions.logging"): fail("the sandbox should survive a reload")
    await tab("server"); await pg.click("#sb-reset"); await pg.click("#sb-reset-yes")
    if await state("s.instances.length") != 0: fail("Reset sandbox should start again")
    await pg.close()

async def main():
    srv = serve()
    failures, errors = [], []
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        for lang in ["en", "zh"]:
            try:
                await play(browser, lang, failures, errors)
            except Exception as e:  # a missing element is a failure, not a crash
                failures.append(f"[{lang}] stopped: " + " / ".join(str(e).splitlines()[:4]))
        await browser.close()
    srv.shutdown()
    problems = failures + [f"js error: {e}" for e in errors]
    print("\n".join(problems) if problems else "OK: BPM Sandbox, 8 missions played in English and Chinese at 360px")
    sys.exit(1 if problems else 0)

asyncio.run(main())
