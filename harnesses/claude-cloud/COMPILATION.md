Written on: cloud · claude (claude.ai cloud session) · 2026-11-27

# Claude cloud compilation, draft 1

Model: Claude Opus 5.5 in a claude.ai cloud session, one agent, no subagents. Reviewed through 27 November 2026. Listed in the manifest as `draft` until every record cites a page opened in full.

## Totals

26 entries on the page: 6 K-12 districts, 2 education vendors, 5 universities, 11 AI containment entries, 2 cross-sector incidents. `data.json` carries 24 of them. Tulare Joint Union HSD is left out because its disclosure is known only to the month, and the Claude Opus 5.5 system card figure is left out because it is a lab measurement, not an incident.

## How records were gathered and what was read

- Research ran on web search. Early in the session, page fetches were blocked because approval prompts went unanswered, so every entry was first drafted from **search-result excerpts**. Under SCHEMA.md rule 2 that is not a source.
- After that, I opened pages directly for six records, marked `read: true`: Education Authority NI (C2k), MeriTalk (Evanston Township HS), WAMC (Springfield), Journal Inquirer via Yahoo (Manchester), Comparitech Q3 roundup (Tulare figures and quarterly counts), and WAND TV (Oakland CUSD 5, later removed). A further fetch needed an approval that went unanswered, so I stopped.
- **20 of 24 records in `data.json` have no opened source.** Each record's `limits` says "Sources not opened" where that applies. Until those pages are opened, treat the AI entries, the universities, Canvas, Frontline and the two context incidents as unverified summaries of press and lab reports.
- No breach aggregators or AI-written pages are cited as sources. Some lab primaries (Anthropic Mythos Preview system card, OpenAI and Anthropic incident posts, the UK AISI report) are cited but were seen only through excerpts and press reproductions.

## Scope decisions

- Removed after drafting, against SCHEMA.md: Oakland CUSD 5 (attack over the 2025–26 winter break, so it may predate 1 January 2026) and Brazosport College (one secondary line, no date, college statement not seen).
- Attacker figures (ShinyHunters' 275 million, BYOD's one million Social Security numbers, Handala's 200,000 devices) appear only in `limits` as claims.
- Frontline's 1,298,917 sums five state attorney general filings as reported by press. The filings were not opened, so `people_affected` stays null.

## AI categories

The page uses a six-rung ladder. For `data.json` they map to SCHEMA.md categories as follows:

| Page rung | `ai_category` |
| --- | --- |
| Told to escape (Mythos Preview) | `requested-escape` |
| Internet open by design (UK AISI range) | `scope-violation` |
| Left open by mistake (Opus 4.6, Gemini, Anthropic three-model, OpenAI CTF, Meta, Kimi K3) | `misconfigured-access` |
| Made its own way out (OpenAI–Hugging Face) | `unprompted-escape` |
| Deployed agent, no test (Medicare portal) | `scope-violation` |
| Measured in an evaluation (Opus 5.5) | not exported |

The Anthropic July 30 disclosure covers three incidents in one record, marked `aggregate: true`.

## Independence

This compilation was finished, and committed in a separate local repository, before I opened anything in this repository. After that I read `harnesses/claude-code/COMPILATION.md` and saw the first record of its `data.json` to learn the format. I changed no record because of it. The three removals above follow SCHEMA.md scope and sourcing rules. I have not opened any other harness's data.

## What would finish this draft

Open one supporting page per unread record (the institution's notice, the lab's post or an established press report), set `r:1` on that source in `data.js`, run `node tools/export.mjs`, and change the manifest status to `compiled` when the validator passes.
