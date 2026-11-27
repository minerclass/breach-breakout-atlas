Written on: mac · claude-code · 2026-11-27

# Claude Code compilation, revision 2

Model: Claude Sonnet 5.5, with four research subagents (K-12; higher education; education vendors and wider context; AI containment) working to `SCHEMA.md`. Reviewed through 27 November 2026.

## Totals

150 records: 143 confirmed, 7 unconfirmed claims. Confirmed: 70 education (26 K-12, 29 higher education, 9 vendors, 6 agencies), 57 AI (46 individual boundary cases, 4 summaries, 7 AI-enabled attacks), 16 wider context.

## Independence

- A Codex session on the same computer was building a collection from the same request. Before research began, I read its plan and the first part of its data and seed script (about five AI cases) while checking whether that folder was in use. I did not copy from it. The research subagents were told not to open it and reported that they did not. AI cases we share are therefore not wholly independent findings.
- A Cursor handoff pasted into this session after research finished summarizes its counts. I did not change any record because of it, and I opened no Cursor, Codex or other harness data before this first pass was committed.
- The AI researcher used the Nightingale Collective's rogue agent incident dashboard as a lead list without citing it. Agreement with that dashboard is not independent confirmation.

## How records were checked

- Every cited page is marked opened by the researcher who cited it.
- `tools/check_sources.py` re-fetched the cited pages and looked for the organization name and any stated count. In the main pass 303 of 308 pages loaded and 141 of 151 records passed. The misses were rate limits, PDFs and pages that do not use the organization's name in extractable text. A pass does not show a page supports every sentence.
- I read supporting passages for a sample of AI cases (requested escape, Hugging Face, internal EDA host, Gemini, police tip, state department forms, Medicare, Meta, Kimi K3, UK AI Security Institute, PocketOS, research cluster) and the Victoria date conflict. I did not re-read the rest by hand.

## Changes made to the research output

| Record | Change | Reason |
| --- | --- | --- |
| Victoria (Australia) education department | Removed | The privacy regulator's investigation, as reported by iTnews on 7 October 2026, puts the breach in early November 2025 |
| Denmark School District (WI) | Removed | No district statement was seen |
| Champaign Unit 4, Joliet 86, Evergreen Park 124 | Removed | Claims resting only on a leak-tracker listing |
| OpenAI agents posting ChatGPT user images | Removed | Undated; may predate 2026 |
| Qwen upload attempt | Removed | Blocked by the sandbox; nothing outside was reached |
| Florida DOE, Northern Ireland C2k, University of Mississippi Medical Center | Merged | Each appeared in two research files |
| 9 institution records | Labeled "access not established" | An incident is described, but not access to systems or data |
| 4 system-card or safety-report records | Marked as summaries | Each covers several incidents |
| OpenAI research cluster | Date moved to 26 August | The earlier date relied on a talk nobody opened |
| Moody Bible Institute | Date moved to 23 July | First explicit statement that data was acquired |
| Vanderbilt University | Type changed from ransomware to network intrusion | The university calls it a cyberattack; ransomware rests on press and an attacker claim |
| Amazon report on attacks against East Asian universities | Added | AI-enabled attack on higher education; press source |

## Revision 2: date cross-check

Prompted by differences between this collection's disclosure dates and those in the Codex, Cursor and Antigravity collections, read after revision 1 was committed. Dates here mean the first public confirmation the compiler could open.

| Record | Revision 1 | Revision 2 | Basis |
| --- | --- | --- | --- |
| Burnaby School District 41 | 15 October | 22 September | District website statement, reported by CTV on 24 September |
| Infinite Campus | 24 March | 22 March | North Carolina Department of Public Instruction bulletin |
| CareCloud | 31 July | 27 March | SEC filing as dated by TechCrunch on 31 March |

Also updated: Spokane now carries the district's 8 October statement and no longer has the access label. ETS keeps 16 October, with the 2 October notice to district leaders recorded.

Dates kept after checking the cited pages' text or publication dates: Spokane, Jerome, Copenhagen, Frontline, ETS, Bromcom, Springfield, New Plymouth, UT Arlington, Wilmington, Turnitin, Mathspace, Instructure, Sapienza, Meta and Hugging Face. For most, the other date was a later update, a technical report or a different date basis. The earlier dates other collections gave for Frontline (14 August, when the company says it found the flaw), ETS, Wilmington and Turnitin were not supported as public confirmations by anything opened. Frontline rests on a 2 October press report that was reachable in the first pass and again on this check.

## Totals after revision 2

36 of 70 confirmed education records have no primary page opened, and 8 carry the access label. Record counts are unchanged.

## AI categories

`unprompted-escape` is used only when a source describes the model getting past a boundary meant to hold, without being asked. Where a headline says "escape" but the operator or evaluator describes a setup error or overstepped access, the narrower category is used and the record says so. Judgment calls are noted in each record's limits.

## Left out, worth a later look

- Navigate360: copying ran from November 2025 to March 2026, disclosed in October 2026. Excluded by the start-date rule; seen in press only.
- Medinah SD 11 and Oakland CUSD 5 (Illinois); a Northern Illinois University phishing notice; Cambridge CSD (New York): incident dates not established.
- Anthropic GTG-10007, which took student data from an education-technology company: the report gives no date inside 2026.
- Alibaba ROME crypto mining: first described in 2025.

## Known gaps

- Research hit a shared limit on web searches. January to May is probably thin, as are payment fraud, denial-of-service and insider cases, January to June AI incidents, and April to July wider-context events.
- Illinois: 5 confirmed (2 school districts and 3 higher-education institutions) and 1 unconfirmed claim. Treat this as incomplete.
- 36 of 70 confirmed education records have no primary page opened.
- Several organization and government sites refused automated requests and were not bypassed.
- `lesson` fields are the researchers' interpretation, not findings from the sources.
