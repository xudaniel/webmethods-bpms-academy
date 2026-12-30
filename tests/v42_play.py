"""Browser checks for v4.2 modeler, agent lab and ops lab.
Desktop and phone width, English and Chinese, zero console errors.

Usage: python3 tests/v42_play.py
"""
import asyncio, functools, http.server, sys, threading
from playwright.async_api import async_playwright

PORT = 8771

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
        cases = [
            ("en", "Visual BPMN 2.0 modeler", "AI Agent × BPMS Guardrails Lab", "Day-2 Operations Lab", "Deploy & Run", "Run agent step", "Deploy v1"),
            ("zh", "可视化 BPMN 2.0 建模器", "AI 智能体 × BPMS 护栏实验室", "Day-2 运维实验室", "部署并运行", "运行智能体步骤", "部署 v1"),
        ]
        for lang, modeler, agent, ops, deploy, run_agent, deploy_v1 in cases:
            for width, height in [(1280, 800), (360, 740)]:
                pg = await open_page(browser, "engine.html", lang, width, height, errors)
                await pg.click("[data-pe-tab=modeler]")
                body = await pg.inner_text("body")
                if modeler not in body:
                    fail(f"engine.html ({lang}, {width}) missing modeler")
                await pg.click("#pe-palette [data-add='serviceTask']")
                if await pg.locator("#pe-palette [data-add='inclusiveGateway']").count() != 1:
                    fail(f"engine.html ({lang}, {width}) missing inclusive gateway palette")
                if await pg.locator("#pe-palette [data-add='subProcess']").count() != 1:
                    fail(f"engine.html ({lang}, {width}) missing subprocess palette")
                if await pg.locator("#pe-palette [data-add='callActivity']").count() != 1:
                    fail(f"engine.html ({lang}, {width}) missing call activity palette")
                if await pg.locator("#pe-modeler svg").count() != 1:
                    fail(f"engine.html ({lang}, {width}) modeler canvas missing")
                if deploy not in await pg.inner_text("body"):
                    fail(f"engine.html ({lang}, {width}) missing deploy")
                await pg.click("[data-pe-tab=run]")
                await pg.click("#pe-load")
                await pg.click("#pe-start")
                await pg.wait_for_timeout(250)
                await pg.click("[data-pe-tab=monitor]")
                await pg.wait_for_timeout(200)
                if await pg.locator("#pe-replay-slider").count() != 1:
                    fail(f"engine.html ({lang}, {width}) missing time-travel slider")
                await pg.click("#pe-replay-back")
                if await pg.locator("#pe-diff").count() != 1:
                    fail(f"engine.html ({lang}, {width}) missing pipeline diff")
                if await pg.evaluate("document.documentElement.scrollWidth") > width + 1:
                    fail(f"engine.html ({lang}) scrolls sideways at {width}px")
                await pg.close()

                ap = await open_page(browser, "agent-bpm.html", lang, width, height, errors)
                body = await ap.inner_text("body")
                if agent not in body:
                    fail(f"agent-bpm.html ({lang}, {width}) missing title")
                if "teaching simulation, not ibm software" not in body.lower() and "教学模拟，不是 IBM 软件" not in body:
                    fail(f"agent-bpm.html ({lang}, {width}) missing disclaimer")
                await ap.click("#ab-run")
                await ap.wait_for_timeout(250)
                audit = await ap.inner_text("#ab-audit")
                if "confidence" not in audit and "promptSummary" not in audit:
                    fail(f"agent-bpm.html ({lang}, {width}) agent audit missing: {audit[:120]}")
                if run_agent not in body:
                    fail(f"agent-bpm.html ({lang}, {width}) missing run control")
                if await ap.evaluate("document.documentElement.scrollWidth") > width + 1:
                    fail(f"agent-bpm.html ({lang}) scrolls sideways at {width}px")
                await ap.close()

                op = await open_page(browser, "ops-lab.html", lang, width, height, errors)
                body = await op.inner_text("body")
                if ops not in body:
                    fail(f"ops-lab.html ({lang}, {width}) missing title")
                await op.click("#op-deploy-v1")
                await op.click("#op-spawn")
                await op.wait_for_timeout(300)
                await op.click("#op-deploy-v2")
                await op.wait_for_timeout(300)
                await op.click("#op-load")
                if await op.locator("#op-chart-tp svg").count() < 1:
                    fail(f"ops-lab.html ({lang}, {width}) missing SVG chart")
                if deploy_v1 not in body:
                    fail(f"ops-lab.html ({lang}, {width}) missing deploy v1")
                if await op.evaluate("document.documentElement.scrollWidth") > width + 1:
                    fail(f"ops-lab.html ({lang}) scrolls sideways at {width}px")
                await op.close()
        await browser.close()
    srv.shutdown()
    problems = failures + [f"js error: {e}" for e in errors]
    print("\n".join(problems) if problems else "OK: v4.2 modeler, agent lab and ops lab passed in English and Chinese, desktop and phone")
    sys.exit(1 if problems else 0)

asyncio.run(main())
