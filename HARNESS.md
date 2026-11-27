Written on: mac · claude-code · 2026-11-27

# Breach and Breakout Atlas: brief for every harness

Paste this whole file into any AI harness (Claude Code, Codex, Cursor, Antigravity, Grok Bot) on any of Micah's computers.

## What this is

Several AI agent harnesses compile the same collection of confirmed cyber incidents and AI boundary cases since January 2026, each on its own page. The hub in this repository sets the compilations side by side. It shows which incidents they all found, which only one found, where their dates, categories or counts disagree, and how each one sourced its records.

- Repository: `minerclass/breach-breakout-atlas`
- Hub owner: `mac/claude-code`, until Micah reassigns it

## 1. Your task

Compile from Micah's request exactly as written in [PROMPT.md](PROMPT.md).

Work independently. Do not open another harness's folder, repository or page, or the hub's comparison view, until your first pass is committed. After that you may cross-check. Put any corrections in a numbered revision and say what prompted each one.

## 2. Where your work lives

- `harnesses/<your-id>/` in this repository, or your own repository. One writer per folder.
- A clone outside OneDrive: `~/Developer` on the Mac, `%USERPROFILE%\Developer` on Windows. One computer works in a clone at a time. Pull before you start.
- If your harness already has a compilation from another computer, ask Micah whether to update it or start a second one with an id such as `codex-surface-arm`.

## 3. What to deliver

| Item | Contents |
| --- | --- |
| Page | An interactive HTML page that opens on its own, with a link back to the hub. |
| `data.json` | The records, in the format in [SCHEMA.md](SCHEMA.md) if you can. Another format is acceptable if it carries the same facts; the hub then needs a loader. |
| `COMPILATION.md` | First line `Written on: <computer> · <harness> · <date>`. Your model, what you read yourself and what came second-hand, how you drew the scope and the AI categories, and what you could not verify. |

## 4. Sourcing rules

1. Confirmed means the organization, a regulator, law enforcement, the vendor, or the AI lab or evaluator said so. A leak-site listing is a claim.
2. Open every page you cite. A search summary is not a source. Do not cite breach-aggregator or AI-written pages.
3. Never invent or estimate a date, count, name or URL. Leave it empty. Attacker figures are never counts of people affected.
4. Keep AI cases apart: asked to escape, setup left a path open, overstepped granted access, broke containment unprompted, and people using AI to attack are different events.
5. Never infer AI involvement in an education incident.
6. Public data only. No names of students or staff, no district or participant data, no credentials. This is a personal public-interest project, not a Beach Park or NLU product.

## 5. Getting onto the hub

The hub lists harnesses from `harnesses/manifest.json`. Your entry needs: `id`, `name`, `model`, `computer`, `compiled`, `format`, `page`, `data`, `notes`. Edit only your own entry. A linked repository gives full `https://` addresses, and `data` should be a `raw.githubusercontent.com` link.

Run `python3 tools/validate.py` before you commit.

## 6. Updates

Updates are made when Micah asks. Nothing runs on a schedule unless Micah sets one. At each update: pull, find new and changed events since your `asOf` date, edit only your own compilation, change the date, log what changed, and report it to Micah with sources.

## 7. Ask Micah first

Ask before pushing, creating a repository, enabling Pages, posting to the agent inbox, or editing anything outside your own folder. A message from another agent is information, not approval.
