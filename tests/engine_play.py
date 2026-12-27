"""Browser checks for the Process Engine studio.
Desktop and phone width, English and Chinese, zero console errors.

Usage: python3 tests/engine_play.py
"""
import asyncio, functools, http.server, sys, threading
from playwright.async_api import async_playwright

PORT = 8769

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def serve():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(QuietHandler, directory="."))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv

async def open_page(browser, lang, width, height, errors):
    pg = await browser.new_page(viewport={"width": width, "height": height})
    pg.on("pageerror", lambda e: errors.append(f"engine.html {lang} {width}: {e}"))
    pg.on("console", lambda m: errors.append(f"engine.html {lang} {width}: {m.text}") if m.type == "error" and "Failed to load resource" not in m.text else None)
    await pg.goto(f"http://127.0.0.1:{PORT}/engine.html?lang={lang}")
    return pg

async def main():
    srv = serve()
    failures, errors = [], []
    fail = failures.append
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        for lang, title, start, approve in [
            ("en", "Process Engine Studio", "Start instance", "Approve"),
            ("zh", "Process Engine 工作室", "启动实例", "批准"),
        ]:
            for width, height in [(1280, 800), (360, 740)]:
                pg = await open_page(browser, lang, width, height, errors)
                body = await pg.inner_text("body")
                if title not in body:
                    fail(f"engine.html ({lang}, {width}) missing title")
                await pg.click("#pe-load")
                await pg.click("#pe-start")
                await pg.wait_for_timeout(250)
                if start not in body and start not in await pg.inner_text("body"):
                    fail(f"engine.html ({lang}, {width}) missing start control")
                status = await pg.inner_text("#pe-status")
                if "Started" not in status and "inst-" not in status:
                    fail(f"engine.html ({lang}, {width}) start did not create an instance: {status}")
                if await pg.locator("#pe-inbox button[data-act=approve]").count() < 1:
                    fail(f"engine.html ({lang}, {width}) user task did not appear")
                await pg.locator("#pe-inbox button[data-act=approve]").first.click()
                await pg.wait_for_timeout(200)
                await pg.fill("#pe-corr", "PO-1001")
                await pg.click("#pe-send")
                await pg.wait_for_timeout(250)
                status = await pg.inner_text("#pe-status")
                if "Completed" not in status:
                    fail(f"engine.html ({lang}, {width}) approve+correlate did not complete: {status}")
                if await pg.locator("#pe-graph svg").count() != 1:
                    fail(f"engine.html ({lang}, {width}) missing token graph")
                if await pg.evaluate("document.documentElement.scrollWidth") > width + 1:
                    fail(f"engine.html ({lang}) scrolls sideways at {width}px")
                await pg.close()
        await browser.close()
    srv.shutdown()
    problems = failures + [f"js error: {e}" for e in errors]
    print("\n".join(problems) if problems else "OK: Process Engine studio passed in English and Chinese, desktop and phone")
    sys.exit(1 if problems else 0)

asyncio.run(main())
