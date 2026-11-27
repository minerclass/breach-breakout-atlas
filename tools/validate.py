#!/usr/bin/env python3
"""Check harnesses/manifest.json and every compilation stored in this repository.

    python3 tools/validate.py

The record rules below follow SCHEMA.md. Standard library only.
"""
import datetime as dt
import json
import re
import sys
from pathlib import Path
from urllib.parse import urlparse

REPO = Path(__file__).resolve().parents[1]
FORMAT = "breach-breakout-atlas/1"
START = "2026-01-01"

TRACKS = {"education", "ai", "context"}
SECTORS = {
    "education": {"k12", "higher-ed", "ed-vendor", "ed-agency"},
    "ai": {"ai-lab", "government", "health", "business", "infrastructure",
           "k12", "higher-ed", "ed-vendor", "ed-agency"},
    "context": {"government", "health", "business", "infrastructure"},
}
STATUS = {"confirmed", "claimed"}
CONFIRMERS = {"organization", "vendor", "regulator", "law-enforcement", "lab", "evaluator"}
TYPES = {"ransomware", "data-theft", "extortion", "network-intrusion", "account-compromise",
         "payment-fraud", "insider", "disruption"}
AI_CATS = {"unprompted-escape", "requested-escape", "misconfigured-access",
           "scope-violation", "ai-enabled-attack"}
REQUIRED = ["id", "track", "sector", "organization", "title", "status", "disclosed",
            "occurred", "country", "summary", "limits", "sources", "checked"]
ENTRY = ["id", "name", "model", "computer", "compiled", "format", "page", "data", "notes"]


def is_date(value):
    if not isinstance(value, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
        return False
    try:
        dt.date.fromisoformat(value)
    except ValueError:
        return False
    return True


def check_record(r, where, today):
    errors, warnings = [], []
    tag = f"{where}:{r.get('id', '<no id>')}"
    for key in REQUIRED:
        if r.get(key) in (None, "", []):
            errors.append(f"{tag}: missing {key}")
    track = r.get("track")
    if track not in TRACKS:
        errors.append(f"{tag}: bad track {track!r}")
    elif r.get("sector") not in SECTORS[track]:
        errors.append(f"{tag}: sector {r.get('sector')!r} not allowed for {track}")
    if r.get("status") not in STATUS:
        errors.append(f"{tag}: bad status {r.get('status')!r}")
    if r.get("status") == "confirmed" and r.get("confirmed_by") not in CONFIRMERS:
        errors.append(f"{tag}: confirmed record needs confirmed_by, got {r.get('confirmed_by')!r}")
    if track == "ai":
        if r.get("ai_category") not in AI_CATS:
            errors.append(f"{tag}: bad ai_category {r.get('ai_category')!r}")
    elif r.get("type") not in TYPES:
        errors.append(f"{tag}: bad type {r.get('type')!r}")
    for key in ("disclosed", "checked"):
        value = r.get(key)
        if value and not is_date(value):
            errors.append(f"{tag}: {key} is not YYYY-MM-DD: {value!r}")
        elif value and value > today:
            errors.append(f"{tag}: {key} is in the future: {value}")
    disclosed = r.get("disclosed")
    if is_date(disclosed) and disclosed < START:
        errors.append(f"{tag}: disclosed before {START}")
    start = r.get("occurred_start")
    if start:
        if not is_date(start):
            errors.append(f"{tag}: occurred_start is not YYYY-MM-DD: {start!r}")
        elif start < START:
            errors.append(f"{tag}: occurred before {START}: out of scope")
        elif is_date(disclosed) and start > disclosed:
            warnings.append(f"{tag}: occurred_start {start} is after disclosed {disclosed}")
    n = r.get("people_affected")
    if n is not None:
        if not isinstance(n, int) or isinstance(n, bool) or n < 0:
            errors.append(f"{tag}: people_affected must be a non-negative integer or null")
        if not r.get("people_affected_note"):
            errors.append(f"{tag}: people_affected needs people_affected_note")
        if r.get("status") == "claimed":
            errors.append(f"{tag}: a claimed record cannot carry people_affected")
    state = r.get("state")
    if state and not re.fullmatch(r"[A-Z]{2}", state):
        errors.append(f"{tag}: state must be a two-letter code, got {state!r}")
    sources = r.get("sources") or []
    for s in sources:
        url = s.get("url", "")
        parsed = urlparse(url)
        if parsed.scheme not in ("http", "https") or not parsed.netloc:
            errors.append(f"{tag}: bad source url {url!r}")
        for key in ("publisher", "title", "kind"):
            if not s.get(key):
                errors.append(f"{tag}: source missing {key}: {url}")
        if s.get("kind") not in ("primary", "press"):
            errors.append(f"{tag}: source kind must be primary or press: {url}")
        if not isinstance(s.get("read"), bool):
            errors.append(f"{tag}: source read must be true or false: {url}")
    if sources and r.get("status") == "confirmed" and not any(s.get("read") is True for s in sources):
        errors.append(f"{tag}: confirmed record has no source marked read")
    return errors, warnings


def check_records(rows, where):
    """Validate a list of records, including duplicate ids and shared sources."""
    today = dt.date.today().isoformat()
    errors, warnings, seen, urls = [], [], set(), {}
    for row in rows:
        e, w = check_record(row, where, today)
        errors += e
        warnings += w
        rid = row.get("id")
        if rid in seen:
            errors.append(f"{where}: duplicate id {rid}")
        seen.add(rid)
        for s in row.get("sources") or []:
            urls.setdefault((s.get("url"), row.get("organization")), set()).add(str(rid))
    for (url, _), ids in urls.items():
        if len(ids) > 1:
            warnings.append(f"{where}: check for a duplicate: {', '.join(sorted(ids))} share {url}")
    return errors, warnings


def main():
    errors, warnings = [], []
    manifest = json.loads((REPO / "harnesses" / "manifest.json").read_text(encoding="utf-8"))
    ids = set()
    for entry in manifest.get("harnesses", []):
        hid = entry.get("id", "<no id>")
        if hid in ids:
            errors.append(f"manifest: duplicate harness {hid}")
        ids.add(hid)
        if entry.get("status") != "compiled":
            print(f"{hid}: {entry.get('status', 'no status')}")
            continue
        for key in ENTRY:
            if not entry.get(key):
                errors.append(f"manifest:{hid}: missing {key}")
        data = str(entry.get("data", ""))
        if data.startswith("http"):
            print(f"{hid}: linked at {data}; not checked offline")
            continue
        path = REPO / data
        if not path.is_file():
            errors.append(f"manifest:{hid}: no file at {data}")
            continue
        if entry.get("format") != FORMAT:
            print(f"{hid}: format {entry.get('format')} is read by a hub loader; not checked here")
            continue
        bundle = json.loads(path.read_text(encoding="utf-8"))
        rows = bundle.get("records", [])
        e, w = check_records(rows, hid)
        errors += e
        warnings += w
        confirmed = sum(r.get("status") == "confirmed" for r in rows)
        print(f"{hid}: {len(rows)} records ({confirmed} confirmed, {len(rows) - confirmed} claimed)")
    matches = REPO / "harnesses" / "matches.json"
    if matches.is_file():
        json.loads(matches.read_text(encoding="utf-8"))
    for w in warnings:
        print("WARN ", w)
    for e in errors:
        print("ERROR", e)
    print(f"{len(errors)} errors, {len(warnings)} warnings")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
