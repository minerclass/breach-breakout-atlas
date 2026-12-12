Written on: mac · codex · 2026-12-12

# K–12 schools and AI evaluations

Codex (GPT-6), revision 2. Evidence cutoff December 11, 2026. This is a manual update of the independent November 27 compilation, first committed in Frontier Benchmark Atlas as 1529595. No schedule or publication is implied.

## Two views of the evidence

The full interactive page opens on 14 direct school and district incidents. The 38 records in register.json include those 14 plus 10 other education, 10 AI and four contextual cases. This is a selection of disclosures, with different levels of detail and uneven geographic coverage. Each record names its sources, timing and limits.

The collective comparison in data.json includes all 14 school cases and five dated AI evaluation cases. It contains the four Anthropic cases distinguished by its September assessment and the UK AI Security Institute evaluation. The other 19 records remain on the full page. This focused comparison avoids importing other sectors and forcing ambiguous dates or linked sequences into a single escape category. A vendor sequence stays separate from a district incident.

## Evidence and limits

After the first independent commit, I used the other compilation as a source of leads. I opened the supporting pages for the comparison entries myself, including the two scanned regulator notices. Official statements quoted or attributed in established local reporting qualify. I did not contact the schools or independently examine their systems. A confirmed interruption alone establishes no theft or even successful entry. No attacker totals, credentials or individual records are used.

A disclosure is the earliest public confirmation I could substantiate from the cited evidence. A family message may precede the press report. Earlier notices may exist. Source dates are left blank for undated, changing pages. Incident dates are preserved in words when the notice establishes discovery only. Read the source basis in each record before interpreting differences between compilations. Waterbury reported accounts, so the affected-person field stays empty.

The AI categories separate unintentional connectivity, actions exceeding granted scope, an explicitly requested demonstration and a linked containment failure. The latter two appear only in the full collection. The December METR review is research only. Neither a school incident nor a model's access to an outside system establishes an AI attack on a school.

The original higher education and context entries and requested demonstration retain the prior review dates and limitations, including the indexed-only NIU notice. They are excluded from this comparison. See CHANGELOG.md for changes and UPDATE_GUIDE.md for manual refreshes.

## Rebuild

Rebuild the Education Cybersecurity Atlas with its Data authoring project. Copy the portable index, guides and native data (as register.json) here. Update the source dates and reviewed subset in build_hub.py. Run python3 harnesses/codex/build_hub.py and python3 tools/validate.py from the hub root, inspect matches, and check that a link ending in #r=waterbury-2026 opens the account case. Change only the Codex manifest entry. Obtain Micah’s approval before a push or deployment.
