#!/usr/bin/env python3
"""Gate for examples/run-for-real: no IBM entitlement required.

Checks that cited product strings stay aligned across compose, env example,
config template, scripts, helm sketch and both READMEs; that the "not
verified" sections still exist; and that docker compose config parses when
Docker is available.

Usage: python3 tests/run_for_real_verify.py
"""
from __future__ import annotations

import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIR = ROOT / "examples" / "run-for-real"
failures: list[str] = []


def fail(msg: str) -> None:
    failures.append(msg)


def read(rel: str) -> str:
    path = DIR / rel if not rel.startswith("docs/") else ROOT / rel
    if rel.startswith("run.html") or rel.startswith("js/"):
        path = ROOT / rel
    try:
        return path.read_text(encoding="utf-8")
    except FileNotFoundError:
        fail(f"missing file: {path.relative_to(ROOT)}")
        return ""


def must_contain(text: str, needle: str, where: str) -> None:
    if needle not in text:
        fail(f"{where}: missing {needle!r}")


def main() -> int:
    compose = read("docker-compose.yml")
    env = read(".env.example")
    props = read("config/application.properties.template")
    init_sql = read("db/init.sql")
    topics_sh = read("scripts/create-um-topics.sh")
    up_sh = read("scripts/up.sh")
    down_sh = read("scripts/down.sh")
    dcc_sh = read("scripts/dcc.sh")
    helm = read("helm/values-sketch.yaml")
    readme = read("README.md")
    readme_zh = read("README.zh-CN.md")
    run_html = read("run.html")

    product_codes = "MSC,wmprt,PIEContainerExternalRDBMS,Monitor"
    um_image = "cp.icr.io/cp/webmethods/universalmessaging/universalmessaging-server:12.1"
    required = {
        "docker-compose.yml": [
            (compose, "name: wm-run-for-real"),
            (compose, "POSTGRES_DB: wmpe"),
            (compose, um_image),
            (compose, "profiles: [\"engine\"]"),
            (compose, "SAG_IS_LICENSE_FILE"),
            (compose, "SAG_IS_CONFIG_PROPERTIES"),
            (compose, "5555:5555"),
            (compose, "9000:9000"),
            (compose, "9200:9200"),
            (compose, product_codes),
        ],
        ".env.example": [
            (env, "POSTGRES_IMAGE=postgres:16"),
            (env, "WM_DB_USER=wm"),
            (env, "WM_DB_PASSWORD=manage"),
            (env, f"WM_UM_IMAGE={um_image}"),
            (env, "WM_MSR_IMAGE="),
            (env, "WM_LICENSE_FILE="),
            (env, product_codes),
        ],
        "config/application.properties.template": [
            (props, "databaseName=wmpe"),
            (props, "databaseName=wmpa"),
            (props, "databaseName=wmarchive"),
            (props, "jdbcfunc.ProcessEngine.connPoolAlias=pe"),
            (props, "jdbcfunc.ProcessAudit.connPoolAlias=pa"),
            (props, "jdbcfunc.Archiving.connPoolAlias=archive"),
            (props, "peproperty.watt.prt.optimizeBrokerURL"),
            (props, "nsp://um:9000"),
            (props, "jms.PE_NONTRANSACTIONAL_ALIAS.clientID=run-for-real"),
        ],
        "db/init.sql": [
            (init_sql, "CREATE DATABASE wmpa"),
            (init_sql, "CREATE DATABASE wmarchive"),
        ],
        "scripts": [
            (topics_sh, "PEBroadcastTopic"),
            (topics_sh, "PERestartTopic"),
            (topics_sh, "CreateJMSTopic"),
            (up_sh, product_codes),
            (up_sh, "WM_MSR_IMAGE"),
            (down_sh, "docker compose"),
            (dcc_sh, "ProcessEngine"),
            (dcc_sh, "ProcessAudit"),
            (dcc_sh, "Archive"),
        ],
        "helm/values-sketch.yaml": [
            (helm, product_codes),
            (helm, "PEBroadcastTopic"),
            (helm, "PERestartTopic"),
            (helm, "wmpe"),
            (helm, "wmpa"),
            (helm, "wmarchive"),
        ],
        "README.md": [
            (readme, product_codes),
            (readme, um_image),
            (readme, "## What was not verified"),
            (readme, "CreateJMSTopic"),
            (readme, "local_um"),
            (readme, "postgres:16"),
            (readme, "WmPRT"),
        ],
        "README.zh-CN.md": [
            (readme_zh, product_codes),
            (readme_zh, "## 没有核实的事"),
            (readme_zh, "PEBroadcastTopic"),
            (readme_zh, "local_um"),
            (readme_zh, "WmPRT"),
        ],
        "run.html": [
            (run_html, "examples/run-for-real/"),
            (run_html, "WmPRT"),
        ],
    }

    for where, pairs in required.items():
        for text, needle in pairs:
            must_contain(text, needle, where)

    # Env vars referenced by compose must appear in .env.example
    for var in ("POSTGRES_IMAGE", "WM_DB_USER", "WM_DB_PASSWORD", "WM_UM_IMAGE", "WM_MSR_IMAGE", "WM_LICENSE_FILE"):
        if var not in env:
            fail(f".env.example: missing {var}")
        if var not in compose:
            fail(f"docker-compose.yml: expected {var}")

    # Not-verified bullets that must stay listed (honest gaps)
    for bullet in (
        "CreateJMSTopic",
        "local_um",
        product_codes,
        "postgres:16",
        "cp.icr.io",
    ):
        # section after the heading
        section = readme.split("## What was not verified", 1)[-1].split("## Sources", 1)[0]
        if bullet not in section:
            fail(f"README.md not-verified section: missing {bullet!r}")

    zh_section = readme_zh.split("## 没有核实的事", 1)[-1]
    for bullet in ("CreateJMSTopic", "local_um", product_codes, "postgres:16"):
        if bullet not in zh_section:
            fail(f"README.zh-CN.md 没有核实的事: missing {bullet!r}")

    # Shell scripts must be executable bits optional; syntax check with bash -n
    for script in ("scripts/up.sh", "scripts/down.sh", "scripts/dcc.sh", "scripts/create-um-topics.sh", "scripts/render-config.sh"):
        path = DIR / script
        if not path.exists():
            fail(f"missing {script}")
            continue
        r = subprocess.run(["bash", "-n", str(path)], capture_output=True, text=True)
        if r.returncode != 0:
            fail(f"bash -n {script}: {r.stderr.strip() or r.stdout.strip()}")

    # Optional: docker compose config (no pull). Skip cleanly when Docker is absent.
    if shutil.which("docker"):
        env_file = DIR / ".env"
        created = False
        try:
            if not env_file.exists():
                env_file.write_text(env.replace("WM_MSR_IMAGE=\n", "WM_MSR_IMAGE=wm-msr-pe:local\n"), encoding="utf-8")
                created = True
            # Include profile engine so the MSR service (port 5555) is in the rendered config.
            r = subprocess.run(
                [
                    "docker",
                    "compose",
                    "-f",
                    str(DIR / "docker-compose.yml"),
                    "--env-file",
                    str(env_file),
                    "--profile",
                    "engine",
                    "config",
                ],
                capture_output=True,
                text=True,
                cwd=str(DIR),
            )
            if r.returncode != 0:
                fail(f"docker compose config: {r.stderr.strip() or r.stdout.strip()}")
            else:
                out = r.stdout
                for needle in ("wmpe", um_image, "5555"):
                    if needle not in out:
                        fail(f"docker compose config output missing {needle!r}")
        finally:
            if created and env_file.exists():
                env_file.unlink()
    else:
        print("run_for_real_verify: docker not installed — skipped compose config parse")

    # YAML sketch: basic structure (no pyyaml required)
    if not re.search(r"(?m)^microservicesruntime:", helm):
        # helm sketch may use different top key — accept either chart-like keys or comment-only
        if "ProcessEngine" not in helm and "wmpe" not in helm:
            fail("helm/values-sketch.yaml: unexpected shape")

    if failures:
        print("run_for_real_verify FAILED:")
        for f in failures:
            print(" -", f)
        return 1
    print("run_for_real_verify OK: compose/env/config/scripts/READMEs aligned; not-verified sections present.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
