---
title: SIMULATED inspection reports (current cycle, 61 PDFs)
type: document-set
domain: bridges
confidence: HIGH
sources:
  - ../../../../Grokathon-main/data/bridges/docs/SIMULATED_inspection_reports/
  - ../../../../Grokathon-main/data/bridges/DERIVED_bridges.csv
  - ../../../../Grokathon-main/data/bridges/rules/PUBLIC_massdot_inspection_handbook/bih_chapter4.pdf
related:
  - ./README.md
  - ./simulated-prior-reports.md
  - ./inspection-extraction-schema.md
  - ./inspection-rules.md
  - ./change-detection.md
  - ../README.md
  - ../derived-bridges.md
updated: 2026-12-05
---

# SIMULATED inspection reports (current cycle)

**Provenance: SIMULATED.** Every page is watermarked "SYNTHETIC - NOT A REAL INSPECTION" and footed "Bridge identity and NBI ratings are real; findings and narrative are synthetic." Never present a finding here as a real condition of a real bridge.

## What it is
61 short PDFs (4 to 5 pages each) in a MassDOT "Structures Inspection Field Report" look-alike. 59 are routine, 1 is a *Special Member* inspection (B-16-117, 2023-12-03) and 1 is a *Special (Post-Flood)* inspection (A-13-001, 2026-08-07). 41 Boston-cluster and 20 Western-MA bridges. Inspection dates run 2020-04 to 2026-08. File name pattern: `{BRDEPT}_{BIN}_{Town}_{routine|special}_{YYYY-MM-DD}.pdf`, where the date equals the inspection date in the body.

## Structure (same on every report)
| Page | Content |
|---|---|
| 1 | Header block (BR. DEPT. NO., BIN, town, Item 8 structure no., date, Item 2 district, Items 7, 6, 27, 106, 43, 22, 29, 109, 19, 41, 113), team (team leader, inspector, consultant/unit, weather, air temp), NBI condition table Items 58-62, **Deficiency Summary** table (#, component/element, description, quantity+unit, severity, urgency) |
| 2 | Remarks by component (Deck, Superstructure, Substructure, Channel/Culvert) and Recommendations bullets, ending in "Continue inspections at the current frequency of N months." |
| 3-4 | Photo log: captions only, every image replaced by "[Photo n - image not included in hackathon dataset]" (396 captions in the set) |
| last | Sketches "(not included)" and "Report prepared by {team leader} for the District Bridge Inspection Engineer. Reviewed: ________ Date: ________" |

## Text layer and extraction gotchas
- All 61 have a real text layer. `pdftotext -raw` gives clean reading order; `-layout` and default mode interleave the diagonal watermark letters ("Y", "S", "N", "O", "I", "T"...) between lines and also fragment table rows. Use `-raw` or a PDF library with table detection.
- Recommendations are **truncated** at roughly 120 characters (page 2 of A-13-001: "riprap displaced downs"). Always read the deficiency table on page 1, not the recommendation bullets.
- The deficiency component column is "GROUP / Element" (GROUP is DECK, SUPER, SUB, CHANNEL or CULVERT). Element names contain "/" ("Beams/girders") so split on " / " (space-slash-space).
- Item 106 (year rebuilt) prints "-" when never rebuilt.

## Extractable fields and how they join (verified against DERIVED_bridges.csv)
| Report field | Joins to | Verified |
|---|---|---|
| Item 8 structure no. (e.g. `B160614RMDOTNBI`) | `STRUCTURE_NUMBER_008` | 61/61 exact match |
| BR. DEPT. NO. `B-16-061` + BIN `4RM` | characters 1-6 (hyphens dropped) and 7-9 of Item 8 | 61/61; the 9-character prefix is unique across all 200 bridges |
| Items 29, 109, 19, 41, 113 | `ADT_029`, `PERCENT_ADT_TRUCK_109`, `DETOUR_KILOS_019`, `OPEN_CLOSED_POSTED_041`, `SCOUR_CRITICAL_113` | 61/61 identical (header is stamped from NBI) |
| Items 58-62 ratings | `DECK_COND_058` ... `CULVERT_COND_062` | 58/61 identical; 3 deliberate deviations (below) |
| "current frequency of N months" | `INSPECT_FREQ_MONTHS_091` | 61/61 identical |
| Inspection date (month, year) | `DATE_OF_INSPECT_090` (MMYY) | 59/61; the 2 specials differ by design |
| Structure no. suffix | owner/record code (`DOTNBI`, `MUNNBI`, `DOT634`, `MBTNBI`, `MPANBI`, `MDCNBI`) | Join on the first 9 characters when a report and the table disagree on suffix |

Link types to model: `Inspection -[of]-> Bridge`, `Deficiency -[found_in]-> Inspection`, `Deficiency -[on]-> Component`. Note the report ratings equal the **2025** NBI ratings even when the report is dated 2020-2024, so they should not be reconciled against [DERIVED_rating_history](../derived-rating-history.md) for the report year.

## Vocabulary: generated, tiny and deterministic
Only **25 distinct deficiency descriptions** exist across current plus prior reports (18 templated phrases, 7 one-off). Severity maps 1:1 to urgency in 303 of 307 current rows: Minor=Schedule (116), Moderate=Prioritize (97), Severe=ASAP (83), Critical=Immediate (7). The 4 exceptions are the planted cases below. The simulated vocabulary (Minor/Moderate/Severe/Critical and Immediate/ASAP/Prioritize/Schedule) is **not** the handbook vocabulary (categories M, S, C-S, C-H; urgency P, A, I). See [inspection-rules](./inspection-rules.md) for the mapping.

## Planted edge cases (the eval set)
| Bridge, file | What is planted | Rule it breaks |
|---|---|---|
| B-16-061 (4RM) routine 2024-03-20, p1 #5 | "Fascia beam 1: 100% section loss of bottom flange over 3 ft near south bearing; web perforated. Load path compromised." Critical but urgency **ASAP**; recommendation "Continue inspections at the current frequency of 24 months" (p2) | Handbook 4.5.8.1 and 4.6.4: critical-structural needs Immediate |
| W-09-009 (BU0) routine 2023-11-13, p1 #3 | Culvert invert rusted through, voids in embankment, Critical/ASAP; report culvert rating **3**, NBI table culvert **7**; narrative says "dropped sharply since the 2023 inspection" in a report dated Nov 2023 (anachronism; prior was 2021-11-27) | Same; also Item 62 conflict |
| B-16-586 (58K) routine 2023-03-13, p1 #4, p2 | "Graffiti on east parapet; object marker sign faded", Minor but urgency **Immediate** | 4.6.4: Immediate only for C-S and C-H |
| B-16-117 (3HF) special 2023-12-03, p1 | Special member report rates substructure **4** and finds a Severe pier cap spall: "Not consistent with routine report rating." Routine on 2023-10-15 has substructure 6 and only a Minor pier finding. The NBI table still shows 6 | 4.10.3 item 6: consistency with previous reports |
| A-13-001 (0KB) special post-flood 2026-08-07, p1 #5 | "Following the July 29, 2026 flood, undermining up to 2 ft deep beneath the west abutment footing" Critical/Immediate; substructure 4, channel 3 vs NBI table 6/6; **frequency left at 24 months** | 4.5.8, 4.5.9 (Item 113 re-evaluation) |
| B-16-081 (3HP) routine 2024-12-05, p1 #8 | Load rating line: "Re-rating with measured section loss indicates posting required: H 20 tons, 3S2 33 tons." NBI Item 41 is still `A` (open, unposted) | 4.5.11.4 posting verification |
| B-16-044 (4TE) routine 2021-11-06, p1 | "Partial-depth deck repair required over 240 SF ... full-depth repair at 35 SY near joints." Severe/Prioritize (the only Severe row with Prioritize). Only row with repair scope that maps directly to bid items | n/a; see [bid-tabs-to-costs](./bid-tabs-to-costs.md) |

NOAA check: [PUBLIC_storm_events.csv](../../../../Grokathon-main/data/bridges/PUBLIC_storm_events.csv) has Flash Flood rows on 29-JUL-26 in Franklin (Montague) and Hampden counties, so a post-flood special for Ashfield (Franklin County) is plausible. There is no Ashfield-specific flood row, and the 2026-08-03 Hampden flash floods are a second event. A storm-to-bridge join is a county-level inference only.

## Other quirks
- "Reviewed: ________ Date: ________" is **blank on all 61** reports. No DBIE sign-off is recorded anywhere (handbook 4.10, p4-20). That is the Action to model: `ReviewInspectionReport`.
- Deficiency quantities do not reconcile with NBI geometry. B-16-061 lists 596 LF of railing on a structure whose Item 49 length is 19.2 m (about 63 ft). Do not use the simulated quantities for costing without a sanity cap.
- Only 28 of the 61 bridges have rows in [DERIVED_elements.csv](../../../../Grokathon-main/data/bridges/DERIVED_elements.csv) (NHS bridges). I tested whether deficiency quantities equal element CS3/CS4 counts and found only coincidental matches (15 of 141 rows, mostly different elements). Treat the two as independent.
- Within a rating, frequency follows a simple pattern: minimum rating of 5 or more gives 24 months; minimum 4 gives 12 months (16 of 18); two rating-3 reports show 6 months. Three reports break it (A-13-001 min 3, W-09-009 min 3, B-16-117 min 4 at 24 months), all planted. This is an observed convention in the data, not a handbook rule (see [inspection-rules](./inspection-rules.md)).
- Remarks open each component with the boilerplate "Overall the X is in Y condition" and, when nothing is found, "No significant changes since the previous inspection", even where no prior report exists in the dataset (32 of 61 have no prior).

## Owner decisions it informs
- Which structures need an Immediate response and DBIE notification (Action: `EscalateCriticalDeficiency`).
- Which structures to move to a shorter inspection frequency (Action: `SetInspectionFrequency`; Items 90 to 92 are coded by the District, Handbook 9-21).
- Which findings become maintenance work orders vs contract repair (see [../README.md](../README.md) for SIMULATED_work_orders and crews).

## Open questions
- Are the 3 NBI-table deviations (A-13-001, B-16-117 special, W-09-009 culvert) intended to be treated as newer than DERIVED_bridges, or as noise to be flagged? The data does not say.
- No report carries element-level condition state quantities, although handbook 4.4 requires an Element Level report with every routine inspection. Where would those come from for the 33 bridges without element rows?
- Photos and sketches are absent. An agent cannot verify any finding visually.
