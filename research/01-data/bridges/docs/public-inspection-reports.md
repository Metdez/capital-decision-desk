---
title: PUBLIC inspection reports (9 real MassDOT-format reports)
type: document-set
domain: bridges
confidence: HIGH
sources:
  - ../../../../Grokathon-main/data/bridges/docs/PUBLIC_inspection_reports/
  - ../../../../Grokathon-main/data/bridges/SOURCES.csv
  - ../../../../Grokathon-main/data/bridges/DERIVED_bridges.csv
related:
  - ./README.md
  - ./inspection-extraction-schema.md
  - ./inspection-rules.md
  - ./ocr-needs.md
  - ./change-detection.md
  - ../README.md
  - ../derived-bridges.md
updated: 2026-12-05
---

# PUBLIC inspection reports

**Provenance: PUBLIC.** Real reports posted by the towns (Ashfield, Plymouth) and inside a U.S. EPA record (Pittsfield). URLs are in SOURCES.csv. Handle as real conditions of real structures.

## The 9 files
| File | Bridge | Form, date | Pages | In the 200? |
|---|---|---|---|---|
| ashfield_A-13-015_beldingville_rd_2025 | Beldingville Rd over Bear River, BIN 0FK | Routine, 2025-03-21 | 28 | yes |
| ashfield_A-13-023_bullitt_rd_2025 | Bullitt Rd over South River, 0FL | Routine, 2025-03-31 | 26 | yes |
| ashfield_A-13-024_williamsburg_rd_2025 | Williamsburg Rd over Creamery Brook, 0EF | "Other" inspection, 2025-07-08 (routine was 2025-03-21) | 9 | yes |
| ashfield_A-13-025_burton_hill_rd_2025 | Burton Hill Rd over South River, 0FJ | Routine, 2025-03-31 | 26 | yes |
| ashfield_A-13-028_watson_rd_2025 | Watson Rd, C6V | Routine, 2025-07-08 | 8 | yes |
| ashfield_apple_valley_upper_clesson_brook_2025 | Apple Valley Rd ("Schoolhouse No. 13"), A-13-020, 0FM | Routine and Special Member, 2025-07-07 | 16 | yes |
| pittsfield_P-10-023_routine_epa693676 | Pomeroy Ave over East Branch Housatonic, 01R | Routine, 2023-10-24, inside an EPA public-comment packet | 27 (inspection is PDF pp. 4-17) | yes |
| plymouth_brook_rd_routine_2020-08-10 | Brook Rd, P-13-011, 9KM | Routine, 2020-08-10 | 19 | **no** (Plymouth has no bridge in the 200) |
| plymouth_brook_rd_condition_assessment_2010 | same Brook Rd bridge | Consultant condition assessment (Churchill Engineering), inspected 2010-02-19 | 24 | **no** |

## Form structure (the real MassDOT "Structures Inspection Field Report")
Real routine report, e.g. A-13-025 (26 pp):
- **p1** header (2-DIST, BIN, BR. DEPT. NO., 8-Structure No., 11 kilo point, 41-Status, 90-Routine Insp. Date, 06, 07, 26 functional class, 43 type, 107 deck type, 22 owner / 21 maintainer, weather, air temp, team leader, team members, project manager, DBIE name); **Items 58, 59, 60 sub-item tables**: each sub-item (e.g. "2. Deck Condition", "4. Girders or Beams", "1.a Pedestals", "j. Scour") has a 0-9 or N/H/X rating plus a **DEF code** (e.g. `M-P`, `S-A`); posted and recommended weight limits (H, 3, 3S2, Single); signs in place and legibility; collision damage, load deflection, vibration, undermining, scour checkboxes; fracture critical (Y/N) and cracks (Y/N).
- **p2** Item 61 channel sub-items, Item 36 traffic safety (railing, transitions, approach guardrail), accessibility used (ladder, waders, lift bucket), total hours (e.g. 71 on A-13-025), plans available, load-rating block ("Recommend for Rating or Rerating (Y/N)" with priority HIGH/MEDIUM/LOW and reason), the Condition Rating Guide (9 to 0) and the Deficiency Reporting Guide.
- **p3 onward** Remarks by item number ("Item 59.4 - Girders or Beams"), bullets with location and dimensions, sketches (framing plan, section-loss drawings), photo pages.
- **No Recommendations section.** Action is encoded only as DEF codes in tables and inline ("DEF S-A: Second post from west: Tipped to the east...", A-13-025 p4), plus the rating-request block.
- Form codes in footers: `RTN(1)7-96`, `RTB(2)04-07`, `REM.(2)7-96`.
- The Special Member and "Other" reports use a shorter header and a "Overall Previous Condition / Overall Current Condition" row for Items 58-62 (A-13-024 p1: 6/4/6/6 previous and current).

## Text and image layers
Native text on 7 of 9 (Plymouth 2010 is a narrative consultant report). Pittsfield is a scanned report with an Adobe OCR layer ([ocr-needs](./ocr-needs.md)). Real photos and hand-drawn sketches are embedded as images (A-13-024 p3 is a rotated framing-plan sketch). Table cells are laid out by position, so extraction needs `-layout` mode and a table-aware parser; the narrative is plain prose with bullets.

## Join to tabular data (verified)
8-Structure No. is hyphenated: `A13024-0EF-MUN-NBI`. Remove hyphens to get `A130240EFMUNNBI`, which equals `STRUCTURE_NUMBER_008` in DERIVED_bridges.csv for **all 7 in-scope bridges** (A13015 0FK, A13023 0FL, A13024 0EF, A13025 0FJ, A13028 C6V, A13020 0FM, P10023 01R). Suffix `BRI` (Plymouth, Lunenburg) marks non-NBI records and has no row in the 200.

## Real reports are newer than the DERIVED NBI snapshot
The 2025 Ashfield reports postdate the NBI record the organizers used: DERIVED_bridges `DATE_OF_INSPECT_090` is `0323` for 015, 023, 024, 025 and `0723` for 028 and 020 (two years earlier than the reports).
| Bridge | Report 58/59/60/61 (2025) | DERIVED_bridges 58/59/60/61 |
|---|---|---|
| A-13-015 | 5 / 5 / 6 / 7 | 6 / 6 / 6 / 7 |
| A-13-023 | 5 / 5 / 6 / 6 | 6 / 6 / 7 / 7 |
| A-13-024 | 6 / 4 / 6 / 6 | 6 / 6 / 6 / 7 |
| A-13-025 | 7 / 6 / 7 / 6 | 7 / 6 / 7 / 6 (same) |
| A-13-028 | 8 / 8 / 8 / 8 | 8 / 8 / 8 / 8 (same) |
| A-13-020 | 7 / 4 / 4 / 4 | 7 / 6 / 4 / 4 |
| P-10-023 | 7 / 7 / 7 / n.r. | 7 / 7 / 7 / 7 (date matches, 1023) |
Four of six Ashfield bridges got worse in the real reports and the tables have not caught up. This is the best real "what got worse" example in the data (item 59 on A-13-024 and A-13-020 fell from 6 to 4, which is the structurally-deficient threshold; see [inspection-rules](./inspection-rules.md)). A-13-015 and A-13-020 are `P:POSTED` (A-13-015 at 18 tons two-axle, 21 three-axle, 33 five-axle, p3; A-13-020 at 19/22/36).

## DEF code census (counted by regex on the table cells)
| Report | M-P | S-P | S-A | C-S / C-H |
|---|---|---|---|---|
| A-13-015 | 11 | 2 | 0 | 0 |
| A-13-023 | 10 | 2 | 2 | 0 |
| A-13-024 | 0 | 0 | 1 | 0 |
| A-13-025 | 10 | 0 | 7 | 0 |
| A-13-028 | 0 | 0 | 0 | 0 |
| A-13-020 | 7 | 3 | 5 | 0 |
| P-10-023 | 2 | 0 | 0 | 0 |
| Plymouth 2020 | 9 | 0 | 2 | 0 |
No real report in the set uses the Immediate (`I`) urgency or a Critical category. The critical-finding procedure is therefore exercised only by SIMULATED data.

## Key quotes (page = PDF page)
- A-13-024 p2: "At the south abutment, the pedestals are cracked and spalled, with up to 90% loss of bearing area (beam 2 bearing)." Same page: "the bearings are severely undermined, with deteriorated pedestals."
- A-13-025 p4: "DEF S-A: Second post from west: Tipped to the east and cracked weld along the base plate full length at north and 3-1/4" at south." and p4: "East end of railing: Easily moved by hand."
- A-13-020 p2: rating-request reason "Severe section loss at beam 1, south end since last rating." (HIGH priority).
- P-10-023 inner p5/12 (PDF p8): "The footings are hidden by design." and the EPA cover letter (PDF p3): "Last inspected by DOT on 10-24-2023 ... Deck Condition: Good".
- Plymouth 2010 (report pp. 5-6, PDF pp. 8-9): "the Town of Plymouth may find it advantageous to consider such needs in their capital planning"; cost list with replacement engineering $200,000.00 and construction $1,620,000.00, remedial total about $52,000 plus $35,500/yr monitoring.

## Owner decisions it informs
- Town (municipal owner) decisions: repair vs replace vs post (Plymouth 2010 gives a repair/replace cost pair; A-13-015 and A-13-020 are posted).
- District decisions: re-rating requests (priority HIGH on A-13-020), rating updates to the NBI record, DBIE review and municipal cover letter (Handbook 4.11, p4-22).

## Open questions
- The Pittsfield inspection date (2023-10-24) is the only one in the set that is not 2025 or 2020; whether a newer P-10-023 report exists is unknown.
- I read the Plymouth 2020 and A-13-015/023/028 reports only through structured grep, not page by page.
- Photos are not described anywhere in text; they would need a vision model.
