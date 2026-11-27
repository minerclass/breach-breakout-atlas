# Updating the Claude Code compilation

Updates are manual. Nothing here runs on a schedule.

## Paste-ready request

Open Claude Code in the repository root and paste:

> Update the Claude Code compilation in the Breach and Breakout Atlas. Read SCHEMA.md, HARNESS.md and harnesses/claude-code/UPDATING.md. Find confirmed incidents disclosed since the `asOf` date in harnesses/claude-code/src/meta.json, and check whether any existing record has new facts (a filing with a count, a confirmation of a claim, a correction). Open every page before citing it. Edit only harnesses/claude-code and the claude-code manifest entry. Update `asOf`, `revision`, `changelog` and any finding that is now out of date, run the build and validator, show me what changed, and ask before pushing.

## By hand

1. Add a record to the matching file in `harnesses/claude-code/data/`:

   | File | Holds |
   | --- | --- |
   | `k12.json` | School districts and schools |
   | `higher-ed.json` | Colleges and universities |
   | `vendors-context.json` | Education vendors, agencies and major non-education events |
   | `ai-containment.json` | AI containment cases and AI-enabled attacks |

2. In `harnesses/claude-code/src/meta.json`, set `asOf`, raise `revision` and add a `changelog` entry.
3. Set the same date in `harnesses/manifest.json`.
4. Build, then check. Both stop if a record breaks a rule in `SCHEMA.md`.

   ```bash
   python3 harnesses/claude-code/tools/build.py
   ```

   ```bash
   python3 tools/validate.py
   ```

5. Open `harnesses/claude-code/index.html` and check the new record.
6. Commit and push.

## Checks worth repeating at each update

- A `claimed` record that the organization has since confirmed: change `status`, set `confirmed_by`, move `disclosed` to the confirmation date.
- A `people_affected` count: use the latest organization or regulator figure and say which.
- Findings in `src/meta.json` are written by hand. Reread them against the new totals.

## Sharing

`harnesses/claude-code/index.html` is self-contained. Send the file, or share the GitHub Pages address once the repository is published. Fonts load from Google Fonts and fall back to system fonts offline.

A link to one record ends in `#r=<record id>`.
