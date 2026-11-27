#!/usr/bin/env python3
"""Re-fetch cited pages and look for the organization name and any stated count.

    python3 harnesses/claude-code/tools/check_sources.py [--out report.json]

A pass shows the page loads and mentions the organization (and the number, when the
record has one). It does not show that the page supports every sentence. Pages that
refuse automated requests or render only with scripts are listed for a manual look.
Standard library and curl.
"""
import html
import json
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STOP = {"school", "schools", "district", "public", "university", "college", "the", "of", "and",
        "education", "department", "community", "unified", "county", "city", "state", "unit",
        "independent", "joint", "elementary", "township", "high", "inc", "no"}


def fetch(url):
    cmd = ["curl", "-sSL", "--max-time", "25", "--compressed", "--max-filesize", "15000000",
           "--proto", "=http,https", "-A", "Mozilla/5.0 (compatible; link-check/1.0)",
           "-w", "\n%{http_code}", "--", url]
    try:
        run = subprocess.run(cmd, capture_output=True, timeout=40)
    except subprocess.TimeoutExpired:
        return url, "timeout", b""
    body, _, code = run.stdout.rpartition(b"\n")
    return url, code.decode(errors="replace") or "error", body


def text_of(body):
    if body[:5] == b"%PDF-":
        return None
    raw = body.decode("utf-8", errors="replace")
    return " ".join(html.unescape(re.sub(r"<[^>]+>", " ", raw)).split()).lower()


def name_words(org):
    words = re.findall(r"[a-z0-9]+", re.sub(r"\([^)]*\)", " ", org.lower()))
    return [w for w in words if w not in STOP and len(w) > 2] or words


def number_forms(n):
    forms = {f"{n:,}", str(n)}
    if n >= 1_000_000:
        for digits in (1, 2):
            short = f"{n / 1_000_000:.{digits}f}".rstrip("0").rstrip(".")
            forms |= {f"{short} million", f"{short}m"}
    return {f.lower() for f in forms}


def main():
    records = json.loads((ROOT / "data.json").read_text(encoding="utf-8"))["records"] \
        if "--built" in sys.argv else \
        [r for p in sorted((ROOT / "data").glob("*.json")) for r in json.loads(p.read_text(encoding="utf-8"))]
    urls = sorted({s["url"] for r in records for s in r["sources"]})
    with ThreadPoolExecutor(8) as pool:
        pages = {url: (code, body) for url, code, body in pool.map(fetch, urls)}
    report = []
    for r in records:
        words = name_words(r["organization"])
        named, counted, loaded, bad = 0, False, 0, []
        for s in r["sources"]:
            code, body = pages[s["url"]]
            text = text_of(body) if code == "200" else None
            if text is None:
                bad.append(f"{code} {s['url']}")
                continue
            loaded += 1
            named += any(w in text for w in words)
            n = r.get("people_affected")
            counted = counted or (n is not None and any(f in text for f in number_forms(n)))
        problems = []
        if not loaded:
            problems.append("no source could be re-read")
        elif not named:
            problems.append("organization not found on any loaded page")
        if r.get("people_affected") is not None and loaded and not counted:
            problems.append(f"count {r['people_affected']:,} not found on any loaded page")
        report.append({"id": r["id"], "loaded": loaded, "sources": len(r["sources"]),
                       "problems": problems, "unloaded": bad})
    ok = sum(not x["problems"] for x in report)
    codes = {}
    for code, _ in pages.values():
        codes[code] = codes.get(code, 0) + 1
    print(f"{len(urls)} pages: " + ", ".join(f"{k}={v}" for k, v in sorted(codes.items())))
    print(f"{ok} of {len(report)} records pass the name and count check")
    for x in report:
        if x["problems"]:
            print(f"- {x['id']}: {'; '.join(x['problems'])}")
            for b in x["unloaded"]:
                print(f"    {b}")
    if "--out" in sys.argv:
        Path(sys.argv[sys.argv.index("--out") + 1]).write_text(json.dumps(report, indent=1), encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
