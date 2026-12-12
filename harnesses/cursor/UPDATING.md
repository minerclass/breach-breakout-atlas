# Updating the Cursor compilation

Updates are manual. Nothing here runs on a schedule.

## By hand

1. Add a record to the matching file in `harnesses/cursor/data/`:

   | File | Holds |
   | --- | --- |
   | `k12.json` | School districts, schools, and K-12 agencies that are not a vendor breach |
   | `higher-ed.json` | Colleges and universities |
   | `vendors-context.json` | Education vendors, agencies and major non-education events |
   | `ai-containment.json` | AI containment cases and AI-enabled attacks |

2. Open every page you cite. Set `read` to true only for a page opened in that pass. Do not invent a date, count, name, or URL.
3. In `harnesses/cursor/src/meta.json`, set `asOf`, raise `revision`, and add a `changelog` entry. Reread the findings against the new totals.
4. Set the same date on the `cursor` entry in `harnesses/manifest.json`.
5. Build, then check.

   ```bash
   python3 harnesses/cursor/tools/build.py
   ```

   ```bash
   python3 tools/validate.py
   ```

6. Open `harnesses/cursor/index.html` through a local server and check the new record.
7. Edit only `harnesses/cursor/` and the `cursor` manifest entry.

A link to one record ends in `#r=<record id>`.
