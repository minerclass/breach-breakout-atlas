# Updating the Education Cybersecurity Atlas

Written on: mac · codex · 2026-11-27

Ask an agent: **Refresh the Education Cybersecurity Atlas through today. Recheck existing notices, add confirmed cases, preserve the classifications and show the changes before publishing.**

## Review before editing

1. Read the Research governance instructions, repository `AGENTS.md` and the authoring app's `AGENTS.md`. Confirm computer identity and one-writer ownership. Pull the Atlas checkout outside OneDrive before editing. Never copy private district or individual records into this project.
2. Read `evidence/review.json`, this guide and `CHANGELOG.md`. The two evidence registers are the editable sources. `src/data.json`, `evidence/events.json` and the HTML release are generated. Do not rerun the revision-1 seed scripts.
3. Search the interval since the last review, then read original institution, regulator, vendor, lab or evaluator notices. Recheck existing cases for revisions, corrections and expanded impact. Use primary notices or established reporting quoting or attributing the official confirmation. Label the latter and preserve the distinction between statement and article dates. Attacker assertions alone cannot establish a case. Record access failures and source limitations.

## Case rules

- Preserve existing case IDs. Add one case per distinct event/linked sequence, not per affected institution, model run or article. Explain decisions that merge related notices; do not silently rewrite history.
- Keep actual occurrence dates/ranges separate from the first verified primary disclosure or dated update. When timing is unknown, say so. A 2026 notice about a 2024/2025 attack does not become a 2026 event. Requested demonstrations with unknown occurrence timing remain visibly separate and are included by disclosure date.
- Confirmed unauthorized record access/copying belongs under **Data breach**. Unauthorized account access or changes belong under **Account compromise**. Use **Disruption** or **Impact uncertain** when an incident or interruption is confirmed but personal-data acquisition is unresolved. A vendor's statement controls the claim; do not present its investigation as independently proven.
- For AI cases, distinguish **Containment failure**, **Requested escape**, **Misconfiguration** and **Scope violation**. Do not equate jailbreak text, deliberately permitted internet access, researcher-driven exploits or controlled benchmark scores with an autonomous sandbox escape. Do not infer model versions or model-weight exfiltration.
- Record only public aggregate incident metadata. Never retain exposed records, victim contact information, credentials, exploit payloads or operational attack instructions.
- Leave unavailable counts null. Every numeric scope needs its unit and qualifier. Never sum overlapping people/accounts/applications or potential exposure populations. Recheck outdated notices before reusing initial “no impact” statements.
- Maintain primary and supporting URLs, dates, summaries, evidence limits and review dates. Add promising but unresolved claims to the exclusions/research section; those never enter case totals.

## Build and verify

1. Edit `evidence/education.json` or `evidence/context-and-ai.json`. Increase `revision` and change `reviewedThrough` in `evidence/review.json` only after completing the research pass. Preserve the top-level Data app ID in `src/data.json`.
2. Add a dated entry to `CHANGELOG.md` stating additions, corrections, exclusions, counts and evidence limits. Keep prior entries. Do not store full copyrighted notices.
3. Run the portable `tools/build-release.mjs` with the installed Data plugin root and a compatible bundled Node runtime. It runs data validation, aggregate tests, the installed Data API check, the verified prebuilt build and single-file export. It does not install dependencies, publish or push.
4. Review the release at desktop and narrow width. Check the default K–12 view and the broader education view; AI categories; all-events partition; a sector filter back to All; a date range; an empty intersection; a record detail; filtered source preview; CSV/JSON exports; and the evidence/update view. Confirm real chart marks and labels render and that counts reconcile. Test a chart legend/hover and restore the default view.
5. Review the Git diff and public package for accidental private content. Copy the reviewed release to the Codex-owned Atlas folder. For the collective Breach and Breakout Atlas, copy the native data as register.json, run build_hub.py and the repository validator, and update only the Codex manifest entry. Keep the original evidence dates. Inspect automatic matches before approving the comparison. Record the release hash and actual checks in `VALIDATION.md`. Preserve model benchmark schemas and other agents' folders.
6. Present the concrete change and obtain Micah's approval before pushing, publishing or applying the hub-link patch. After approval, verify GitHub Pages deployment and the actual public data/title before reporting the site live.

The dashboard is a dated research snapshot. The built-in page refresh reloads the existing snapshot; it does not browse for new incidents. Browser-local presentation edits do not update the source register or another visitor's page.
