# Updating the claude-cloud compilation

Everything you change lives in `harnesses/claude-cloud/data.js`. You should not need to touch `app.js`. Updates are manual; nothing runs on a schedule. Edit only this folder and the `claude-cloud` entry in `harnesses/manifest.json` (see the repo's AGENTS.md).

## Monthly check-in (about 20 minutes)

1. **New incidents.** Look for confirmed K-12, edtech vendor and university incidents since `META.checked`, and any new AI containment disclosure. Good starting points: Comparitech's education roundups, K12 SIX, BleepingComputer, GovTech, state attorney general breach portals, lab safety and incident pages (Anthropic, OpenAI, Google DeepMind, Meta), UK AISI, and the AI Incident Database.
2. **Updates to existing entries.** A claim that becomes confirmed, a new victim count, an attribution. Move facts from `claimed` to `confirmed` only when the victim or developer says so. Change `status` from `"partial"` to `"confirmed"` when nothing unverified remains.
3. **Headlines and counts.** Refresh `HEADLINES` and `QUARTERS` when new figures publish.
4. **Dates.** Set `META.checked` to today. When a new month begins, move `META.windowEnd` to the first day of the following month. Add one line to the top of `META.log`.
5. **Prose.** If an update changes a claim in a section introduction or note in `index.html` (for example "Six of ten trace to one door left open"), edit that sentence too.
6. Open every page you cite and mark it `r:1` in `SOURCES`. Add a `HUB` entry for each new event (or `null` with a reason).
7. From this folder run `node tools/validate.mjs` and `node tools/export.mjs`; from the repo root run `python3 tools/validate.py`. Set `compiled` in the manifest entry to the new date. Open the page, commit, and ask Micah before pushing.

## Entry template

```js
{id:"district-slug", lane:"k12", title:"District name", where:"State · context",
 occ:{d:"2026-12-01",p:"day"}, disc:{d:"2026-12-03",p:"day"}, status:"confirmed",
 what:"One or two sentences in your own words.",
 confirmed:["Fact the victim or developer stated"],
 claimed:[],                       // attacker claims, unverified
 scale:"People or systems affected, as stated", actor:"Group or Not named",
 src:["source_id"]},
```

Sources take `p:1` for a primary document and `r:1` once you have opened the page and seen the supporting text.

AI entries also need `lab` (a key in `LABS`), `rung` (`measured`, `instructed`, `bydesign`, `misconfig`, `zeroday` or `deployed`), `instructed`, `real` and `discBy`. A new developer needs a colour: add it to `LABS` in `data.js` and a `--lab-…` variable to both themes in `styles.css`.

Lanes: `k12`, `vendor`, `higher`, `ai`, `context`. Status: `confirmed`, `partial` (incident confirmed, attacker claims unverified), `eval` (a lab measurement, no real system reached).

## Paste-ready brief for an AI agent

> You are updating the claude-cloud compilation of the Breach & Breakout Atlas. Read AGENTS.md, HARNESS.md, SCHEMA.md and harnesses/claude-cloud/UPDATING.md first. Edit only harnesses/claude-cloud and its manifest entry. Find confirmed cyber incidents affecting K-12 districts, K-12 or higher-ed edtech vendors, and universities, plus any public disclosure of an AI model acting beyond its test or task environment, published after META.checked in data.js. Add or update entries in data.js only, following the entry template and sourcing rules. Never record an attacker's claim as confirmed, never estimate a missing figure, and cite a source id for every entry. Open every page before citing it and mark it `r:1`; prefer the victim's or developer's own notice and tag it `p:1`. Update META.checked, META.windowEnd if a new month has started, and add a line to META.log. Run `node tools/validate.mjs`, `node tools/export.mjs` and `python3 tools/validate.py` and fix every error. Summarize what you added or changed, then ask before pushing.
