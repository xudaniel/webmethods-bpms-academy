#!/usr/bin/env python3
"""Verify the knowledge-base fact catalog against its cited IBM pages.

1. Structural catalog (via node tests/check_bilingual_kb.mjs).
2. Claim probes from tools/verify_official.py (exact sentences still on the page).
3. Optional live fetch of every unique source URL used by a fact (--urls).

Usage:
    python3 tools/verify_fact_claims.py              # catalog + official probes
    python3 tools/verify_fact_claims.py --urls         # also GET each cited URL
    python3 tools/verify_fact_claims.py --list-facts   # print fact ids
    python3 tools/verify_fact_claims.py --stamp        # on success, write js/verified.js (the date shown on pages)

Needs network for probes and --urls. Exit 0 only when every step passes.
"""
from __future__ import annotations

import argparse
import datetime
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def run(cmd: list[str]) -> subprocess.CompletedProcess[str]:
    return subprocess.run(cmd, cwd=str(ROOT), capture_output=True, text=True)


def export_facts() -> list[dict]:
    script = r"""
import fs from "fs";
import vm from "vm";
const code = fs.readFileSync("js/knowledge.js", "utf8");
const cut = Math.max(code.indexOf("// Resolve bilingual fields"), code.indexOf("// Resolve { en, zh } fields"));
const s = { window: { LANG: "en", ACADEMY: null }, console, Object, Array, JSON };
vm.createContext(s);
vm.runInContext(code.slice(0, cut), s);
const K = s.window.KNOWLEDGE;
const out = [];
for (const t of K.topics) {
  for (const f of t.facts) {
    const sources = (f.sources || []).map((n) => {
      const s = K.sources[n] || K.sources[String(n)];
      return s ? { n, title: s[0], url: s[1] } : { n, title: null, url: null };
    });
    out.push({
      id: f.id,
      topic: t.id,
      official: !!t.official,
      en: f.en,
      reviewed: f.reviewed,
      sources,
    });
  }
}
process.stdout.write(JSON.stringify(out));
"""
    r = run(["node", "--input-type=module", "-e", script])
    if r.returncode != 0:
        print(r.stderr or r.stdout, file=sys.stderr)
        raise SystemExit("failed to export facts from js/knowledge.js")
    return json.loads(r.stdout)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--urls", action="store_true", help="GET every unique fact source URL")
    ap.add_argument("--list-facts", action="store_true", help="print fact ids and exit")
    ap.add_argument("--stamp", action="store_true", help="on success, write js/verified.js with today's date and counts")
    args = ap.parse_args()

    facts = export_facts()
    if args.list_facts:
        for f in facts:
            print(f"{f['id']}\t{f['reviewed']}\t{len(f['sources'])} sources")
        print(f"{len(facts)} facts")
        return 0

    failures: list[str] = []

    print("→ catalog structure (check_bilingual_kb.mjs)")
    r = run(["node", "tests/check_bilingual_kb.mjs"])
    sys.stdout.write(r.stdout)
    if r.returncode != 0:
        sys.stderr.write(r.stderr)
        failures.append("check_bilingual_kb.mjs failed")

    # Every non-checklist fact must cite at least one resolvable URL
    for f in facts:
        if f["topic"] == "checklist":
            continue
        if not f["sources"]:
            failures.append(f"{f['id']}: no sources")
            continue
        for s in f["sources"]:
            if not s["url"]:
                failures.append(f"{f['id']}: missing URL for source {s['n']}")

    print("→ official claim probes (verify_official.py)")
    r = run([sys.executable, "tools/verify_official.py"])
    sys.stdout.write(r.stdout)
    probe = re.search(r"(\d+)/(\d+) sentences found on (\d+) official IBM pages", r.stdout)
    if r.returncode != 0:
        sys.stderr.write(r.stderr)
        failures.append("verify_official.py failed — a cited sentence is missing from an IBM page")

    if args.urls:
        print("→ live GET of unique fact source URLs")
        urls = sorted({s["url"] for f in facts for s in f["sources"] if s["url"]})
        for url in urls:
            curl = run(["curl", "-fsSL", "-A", "wm-bpms-academy-fact-check/1.0", "-o", "/dev/null", "-w", "%{http_code}", "--max-time", "45", url])
            code = (curl.stdout or "").strip()
            if curl.returncode != 0 or code not in {"200", "203"}:
                failures.append(f"URL {code or 'err'}: {url}")
            else:
                print(f"  OK {code} {url}")

    # Catalog summary for the log
    official = sum(1 for f in facts if f["official"])
    print(f"Fact catalog: {len(facts)} facts, {official} on official topics, {sum(len(f['sources']) for f in facts)} source citations.")

    if failures:
        print("verify_fact_claims FAILED:")
        for f in failures:
            print(" -", f)
        return 1
    if args.stamp:
        if not probe:
            print("verify_fact_claims: could not read the probe summary; js/verified.js not written.")
            return 1
        write_stamp(int(probe.group(1)), int(probe.group(3)), len(facts))
    print("verify_fact_claims OK.")
    return 0


def write_stamp(sentences: int, pages: int, facts: int) -> None:
    """Write js/verified.js: the date and counts of the last full pass, shown on the planner, scenarios and KB."""
    today = datetime.date.today().isoformat()
    data = json.dumps({"date": today, "sentences": sentences, "pages": pages, "facts": facts})
    path = ROOT / "js" / "verified.js"
    code = path.read_text(encoding="utf-8")
    code, n = re.subn(r"window\.VERIFIED = \{[^\n]*\};", "window.VERIFIED = " + data + ";", code, count=1)
    if n != 1:
        raise SystemExit("js/verified.js: could not find the window.VERIFIED line")
    path.write_text(code, encoding="utf-8")
    print(f"Wrote js/verified.js: {today}, {sentences} sentences on {pages} IBM pages, {facts} facts.")


if __name__ == "__main__":
    sys.exit(main())
