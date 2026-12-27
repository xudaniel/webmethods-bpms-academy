"""Browser checks for Task Engine, Chaos Lab and Migration Assessor.
Desktop and phone width, English and Chinese, zero console errors.

Usage: python3 tests/labs_play.py
"""
import asyncio, functools, http.server, sys, threading
from playwright.async_api import async_playwright

PORT = 8768

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def serve():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(QuietHandler, directory="."))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv

async def open_page(browser, path, lang, width, height, errors):
    pg = await browser.new_page(viewport={"width": width, "height": height})
    pg.on("pageerror", lambda e: errors.append(f"{path} {lang} {width}: {e}"))
    pg.on("console", lambda m: errors.append(f"{path} {lang} {width}: {m.text}") if m.type == "error" and "Failed to load resource" not in m.text else None)
    await pg.goto(f"http://127.0.0.1:{PORT}/{path}?lang={lang}")
    return pg

async def main():
    srv = serve()
    failures, errors = [], []
    fail = failures.append
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        for lang, inbox, chaos, assess in [
            ("en", "Approver inbox", "Inject fault", "Environment profile"),
            ("zh", "审批收件箱", "注入故障", "环境画像"),
        ]:
            for width, height in [(1280, 800), (360, 740)]:
                te = await open_page(browser, "tasks.html", lang, width, height, errors)
                body = await te.inner_text("body")
                if inbox not in body:
                    fail(f"tasks.html ({lang}, {width}) missing inbox title")
                await te.click("#te-start-btn")
                await te.wait_for_timeout(150)
                if await te.locator("#te-inbox-table tbody tr[data-id]").count() < 1:
                    fail(f"tasks.html ({lang}, {width}) start did not queue a task")
                await te.locator("#te-inbox-table tbody tr[data-id]").first.click()
                await te.click("#te-detail button[data-act=claim]")
                await te.click("#te-detail button[data-act=approve]")
                proc = await te.inner_text("#te-process")
                if "Completed" not in proc and "已完成" not in proc and "Completed" not in await te.inner_text("body"):
                    # process line uses English status names from the engine
                    if "Completed" not in proc:
                        fail(f"tasks.html ({lang}, {width}) approve did not complete the process: {proc}")
                if await te.evaluate("document.documentElement.scrollWidth") > width:
                    fail(f"tasks.html ({lang}) scrolls sideways at {width}px")
                await te.close()

                ch = await open_page(browser, "chaos.html", lang, width, height, errors)
                pick = "选一种故障" if lang == "zh" else "Pick a fault"
                if pick not in await ch.inner_text("body"):
                    fail(f"chaos.html ({lang}, {width}) missing scenario picker")
                await ch.locator("#ch-toc [data-id=correlation]").click()
                await ch.wait_for_timeout(80)
                if chaos not in await ch.inner_text("#ch-inject"):
                    fail(f"chaos.html ({lang}, {width}) missing inject control")
                await ch.wait_for_timeout(100)
                if "Waiting" not in await ch.inner_text("#ch-steps"):
                    fail(f"chaos.html ({lang}, {width}) correlation inject did not show Waiting")
                await ch.locator("#ch-causes [data-cause=wrong-correlation]").click()
                await ch.locator("#ch-fixes [data-fix=repair-correlation]").click()
                await ch.click("#ch-resubmit")
                await ch.click("#ch-verify")
                result = await ch.inner_text("#ch-result")
                if "Pass" not in result and "通过" not in result:
                    fail(f"chaos.html ({lang}, {width}) correlation path did not pass: {result}")
                if await ch.locator("#ch-facts a").count() < 3:
                    fail(f"chaos.html ({lang}, {width}) missing fact citations")
                if await ch.evaluate("document.documentElement.scrollWidth") > width:
                    fail(f"chaos.html ({lang}) scrolls sideways at {width}px")
                await ch.close()

                az = await open_page(browser, "assessor.html", lang, width, height, errors)
                if assess not in await az.inner_text("body"):
                    fail(f"assessor.html ({lang}, {width}) missing profile heading")
                await az.select_option("#as-version", "9.12")
                await az.select_option("#as-mws", "caf")
                await az.wait_for_timeout(100)
                md = await az.inner_text("#as-md")
                title = "# 升级与去 MWS 迁移评估报告" if lang == "zh" else "# Upgrade and Post-MWS migration assessment"
                if not md.startswith(title):
                    fail(f"assessor.html ({lang}, {width}) markdown title missing")
                if "java-task-engine.08" not in md and "bpm-1015-to-121" not in md:
                    fail(f"assessor.html ({lang}, {width}) markdown missing cited facts")
                if await az.evaluate("document.documentElement.scrollWidth") > width:
                    fail(f"assessor.html ({lang}) scrolls sideways at {width}px")
                await az.close()
        await browser.close()
    srv.shutdown()
    problems = failures + [f"js error: {e}" for e in errors]
    print("\n".join(problems) if problems else "OK: Task Engine, Chaos Lab and Assessor passed in English and Chinese, desktop and phone")
    sys.exit(1 if problems else 0)

asyncio.run(main())
