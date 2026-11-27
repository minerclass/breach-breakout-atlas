#!/usr/bin/env python3
"""Validate this compilation's data/*.json and build its shareable single-file page.

    python3 harnesses/claude-code/tools/build.py          # validate, write index.html and data.json
    python3 harnesses/claude-code/tools/build.py --check  # validate only

Standard library only.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPO = ROOT.parents[1]
sys.path.insert(0, str(REPO / "tools"))
from validate import FORMAT, check_records  # noqa: E402

DATA = ROOT / "data"
META = ROOT / "src" / "meta.json"
TEMPLATE = ROOT / "src" / "template.html"


def load():
    records, errors = [], []
    files = sorted(DATA.glob("*.json"))
    if not files:
        errors.append("no data/*.json files")
    for path in files:
        try:
            rows = json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            errors.append(f"{path.name}: invalid JSON: {exc}")
            continue
        if not isinstance(rows, list):
            errors.append(f"{path.name}: top level must be a list")
            continue
        records += rows
    e, warnings = check_records(records, "claude-code")
    records.sort(key=lambda r: (r.get("disclosed") or "", r.get("id") or ""), reverse=True)
    return records, errors + e, warnings


def main():
    records, errors, warnings = load()
    for w in warnings:
        print("WARN ", w)
    for e in errors:
        print("ERROR", e)
    confirmed = sum(r.get("status") == "confirmed" for r in records)
    print(f"{len(records)} records ({confirmed} confirmed, {len(records) - confirmed} claimed), "
          f"{len(errors)} errors, {len(warnings)} warnings")
    if errors:
        return 1
    if "--check" in sys.argv:
        return 0
    meta = json.loads(META.read_text(encoding="utf-8"))
    bundle = {"schema": FORMAT, "meta": meta, "records": records}
    (ROOT / "data.json").write_text(
        json.dumps(bundle, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    # "<" is escaped so record text can never close the script element.
    payload = json.dumps(bundle, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    template = TEMPLATE.read_text(encoding="utf-8")
    if template.count("__ATLAS_DATA__") != 1:
        print("ERROR template must contain __ATLAS_DATA__ exactly once")
        return 1
    html = template.replace("__ATLAS_DATA__", payload)
    (ROOT / "index.html").write_text(html, encoding="utf-8")
    print(f"wrote index.html ({len(html.encode()) // 1024} KB) and data.json")
    return 0


if __name__ == "__main__":
    sys.exit(main())
