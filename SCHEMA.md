# Record format

Written on: mac · claude-code · 2026-11-27

A compilation's `data.json` is `{"schema": "breach-breakout-atlas/1", "meta": {"asOf": ...}, "records": [...]}`. In `harnesses/claude-code/`, records are kept as one JSON array per file in `data/`, and `tools/build.py` validates them and writes `data.json` and the page.

## Scope

- Events that **happened** on or after 1 January 2026. An older intrusion first disclosed in 2026 is out of scope.
- **Confirmed** means the affected organization, a regulator, law enforcement, the vendor or the AI lab has said publicly that unauthorized access or the AI behavior occurred. Press reporting that quotes such a statement counts.
- A leak-site listing or attacker claim alone is **not** confirmation. Those go in with `"status": "claimed"` and stay out of confirmed totals.
- One record per incident. A vendor breach is one record; downstream school notices are listed inside it, not as new records.
- No names of students, staff or private individuals. Public data only.

## Fields

| Field | Required | Values |
| --- | --- | --- |
| `id` | yes | slug, `org-month` (`wilmington-209u-2026-11`) |
| `track` | yes | `education`, `ai`, `context` (major non-education hacking event) |
| `sector` | yes | `k12`, `higher-ed`, `ed-vendor`, `ed-agency`, `ai-lab`, `government`, `health`, `business`, `infrastructure` |
| `organization` | yes | affected organization (for `ai`, the lab or operator) |
| `title` | yes | under 80 characters, plain and factual |
| `status` | yes | `confirmed`, `claimed` |
| `confirmed_by` | yes if confirmed | `organization`, `vendor`, `regulator`, `law-enforcement`, `lab`, `evaluator` |
| `type` | yes (education, context) | `ransomware`, `data-theft`, `extortion`, `network-intrusion`, `account-compromise`, `payment-fraud`, `insider`, `disruption` (DDoS, defacement) |
| `ai_category` | yes (ai) | `unprompted-escape` (broke out of a contained environment on its own), `requested-escape` (asked to escape, controlled test), `misconfigured-access` (reached real systems because the test environment left a path open), `scope-violation` (had network access by design and acted outside its authorization), `ai-enabled-attack` (people used AI to carry out a real intrusion) |
| `models` | ai only | model names as the source prints them, else `null` |
| `disclosed` | yes | `YYYY-MM-DD`, first public confirmation (for `claimed`, first public claim) |
| `occurred` | yes | text, as precise as the source allows |
| `occurred_start` | no | `YYYY-MM-DD` or `null` |
| `country` | yes | `US`, ISO code, or `Multiple` |
| `state` | no | two-letter US state or `null` |
| `people_affected` | no | integer only if an organization or regulator filing states it, else `null` |
| `people_affected_note` | no | who reported the number, and its qualifier |
| `actor` | no | named group, with "claimed" or "attributed by X", else `null` |
| `data_involved` | no | list of data categories the source states |
| `summary` | yes | 1–3 sentences in your own words |
| `limits` | yes | what is not confirmed or not known |
| `lesson` | no | one sentence on the control involved, labelled as compiler's reading |
| `sources` | yes | list of `{ "url", "publisher", "title", "date", "kind", "read" }`. `kind` is `primary` (organization, regulator, vendor, lab, evaluator) or `press`. `read` is `true` only if you opened the page and saw the supporting text |
| `checked` | yes | date the record was checked, `YYYY-MM-DD` |
| `access_stated` | no | `false` when an incident is described but access to systems or data is not established |
| `aggregate` | ai only | `true` when one record summarizes several incidents; left out of case counts |
| `what_it_reached` | ai only | text |
| `detected_by` | ai only | text or `null` |

## Sourcing rules

1. Never invent or estimate a date, number, name or URL. Leave it `null`.
2. Open every page you cite. A search-result summary is not a source.
3. Prefer the organization's notice or a regulator filing. Then established press (local news, The 74, K-12 Dive, Inside Higher Ed, BleepingComputer, The Record, TechCrunch, Reuters, AP).
4. Do not cite SEO or AI-written aggregators (breach "analysis" farms, scraper sites). A leak-tracker listing alone is not enough for a record.
5. Attacker-stated figures never go in `people_affected`.
