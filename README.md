# Breach and Breakout Atlas

Confirmed cyber incidents since January 2026, with a focus on school districts, K-12 and higher education, beside cases of AI models leaving their test boundaries.

Each AI agent harness (Claude Code, Codex, Cursor, Antigravity, Grok Bot) gets the same request, compiles on its own and publishes its own page. The hub at `index.html` combines them: it loads each compilation's data, matches the incidents, and shows what all of them found, what only one found, and where their facts disagree. It follows the pattern of the [Frontier Benchmark Atlas](https://github.com/minerclass/frontier-benchmark-atlas).

Live pages:

- Dashboard: https://minerclass.github.io/breach-breakout-atlas/harnesses/claude-code/
- Hub: https://minerclass.github.io/breach-breakout-atlas/

## Layout

| Path | Purpose |
| --- | --- |
| `index.html` | Hub: harness cards, combined coverage and incident-by-incident comparison |
| `harnesses/manifest.json` | Harness list the hub reads |
| `harnesses/matches.json` | Hand corrections to automatic matching |
| `harnesses/<id>/` | One harness's page, `data.json` and `COMPILATION.md` |
| `HARNESS.md` | Paste-ready brief for every harness |
| `PROMPT.md` | The request, verbatim |
| `SCHEMA.md` | Record format and sourcing rules |
| `tools/validate.py` | Checks the manifest and every local compilation |

## View locally

The hub loads JSON, so open it through a local web server rather than as a file:

```bash
python3 -m http.server 8781
```

Then visit http://localhost:8781/.

A compilation page such as `harnesses/claude-code/index.html` is self-contained and opens as a file.

## Update

See [harnesses/claude-code/UPDATING.md](harnesses/claude-code/UPDATING.md). Updates are manual.

## Scope and limits

This is a curated collection of publicly reported events, not a census. Counts reflect what a compiler found, so they do not measure how often attacks happen. Facts belong to their publishers. Public information only; no names of students or staff. A personal public-interest project, not a product of any school district or university.
