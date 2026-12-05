---
title: Bridges data hub (tabular data profile)
type: hub
domain: bridges
confidence: HIGH
sources: [../../../Grokathon-main/data/bridges/README.md, ../../../Grokathon-main/data/bridges/DATA_DICTIONARY.md, ../../../Grokathon-main/data/bridges/SOURCES.csv]
related: [../../CONVENTIONS.md, docs/README.md, ../schools/README.md]
updated: 2026-12-05
---

# Bridges track: tabular data

Owner: Commonwealth of Massachusetts (MassDOT). Problem: hundreds of bridges need repair; inspection reports pile up faster than engineers can act ([hackathon brief](../../../Grokathon-main/README.md)). Raw data: [data/bridges/](../../../Grokathon-main/data/bridges/README.md). **PDF documents, reports, rules and templates are profiled separately: see [docs/README.md](docs/README.md).** This folder profiles every CSV, the SQLite file and the stretch files. All numbers here were computed from the files on 2026-12-05.

Provenance labels: `PUBLIC_` real, `DERIVED_` built from public by the organizers, `SIMULATED_` synthetic (never present as real).

## Files in this folder
| File | What it holds |
|---|---|
| [derived-bridges.md](derived-bridges.md) | The 200-bridge master table: 125 columns grouped by meaning, ranges, quirks, joins |
| [derived-rating-history.md](derived-rating-history.md) | NBI 1992-2025 panel (4,814 rows) with computed deterioration rates |
| [derived-elements.md](derived-elements.md) | Element condition states CS1-CS4 for 104 NHS bridges, AASHTO element numbers |
| [derived-unit-costs.md](derived-unit-costs.md) | 553 real MassDOT bid items, how to cost a repair |
| [derived-projects.md](derived-projects.md) | 61 design-build projects, how (not) it links |
| [public-storm-events.md](public-storm-events.md) | NOAA storms, tested ways to link events to bridges |
| [simulated-work-orders.md](simulated-work-orders.md) | 3,043 simulated work orders |
| [simulated-crews-calendar.md](simulated-crews-calendar.md) | 7 simulated crews, capacity and winter rules |
| [stretch-nbi-full-2025.md](stretch-nbi-full-2025.md) | All 5,311 Massachusetts NBI records, relation to the 200 |
| [stretch-elements-full-2025.md](stretch-elements-full-2025.md) | All 24,798 statewide element rows (2,310 bridges) |
| [nbi-code-decoder.md](nbi-code-decoder.md) | Plain-English decoder: ratings 0-9, posting, scour, owner, MMYY dates, lat/long |
| [sqlite.md](sqlite.md) | `bridges.sqlite` versus the CSVs |
| [entity-relationship.md](entity-relationship.md) | Mermaid ER diagram, 16 joins tested with match rates |
| [ontology-draft.md](ontology-draft.md) | Object types, Link types, Actions with human sign-off |
| [owner-questions.md](owner-questions.md) | 22 concrete MassDOT questions mapped to files, columns, joins |

## Dataset map
| Dataset | Label | Rows | Grain | Key |
|---|---|---|---|---|
| `DERIVED_bridges.csv` | DERIVED | 200 | bridge | `STRUCTURE_NUMBER_008` |
| `DERIVED_rating_history.csv` | DERIVED | 4,814 | bridge x year (1992-2025) | `CURRENT_STRUCTURE_NUMBER_008` + `NBI_YEAR` |
| `DERIVED_elements.csv` | DERIVED | 1,278 | bridge x element (104 bridges) | bridge + element + parent |
| `DERIVED_unit_costs.csv` | DERIVED | 553 | pay item x contract (3 contracts) | project + item no |
| `DERIVED_projects.csv` | DERIVED | 61 | design-build project | `project_id` (one dup) |
| `PUBLIC_storm_events.csv` | PUBLIC | 6,992 | storm event x county/zone | `EVENT_ID` |
| `SIMULATED_work_orders.csv` | SIMULATED | 3,043 | work order | `WORK_ORDER_ID` |
| `SIMULATED_crews_calendar.csv` | SIMULATED | 7 | crew | `CREW` |
| `stretch/PUBLIC_nbi_massachusetts_full_2025.txt` | PUBLIC | 5,311 | bridge (statewide) | not unique (1 dup) |
| `stretch/PUBLIC_elements_massachusetts_full_2025.csv` | PUBLIC | 24,798 | bridge x element | `STRUCNUM` + `EN` + `EPN` |
| `bridges.sqlite` | mixed | 8 tables | all of the above except stretch | none |

## Headline facts (computed)
- The 200 bridges: 50 Good, 111 Fair, 39 Poor (19.5%), vs **9.4% Poor statewide**. Zero are scour-critical (statewide 121). Districts 1, 4 and 6 only.
- `BRIDGE_CONDITION` = lowest of deck, superstructure, substructure, culvert ratings (Items 58, 59, 60, 62), verified on 5,311 of 5,311 records. Poor means lowest rating <= 4.
- Ratings fall slowly: about -0.03 to -0.05 points per year on the same bridges; most year-to-year steps are zero. See [derived-rating-history.md](derived-rating-history.md).
- Element data exists only for the 104 National Highway System bridges.
- Cost data is from **replacement** contracts only: no unit prices for routine joint, bearing or coating repair.

## Data traps (read before building)
1. `STRUCTURE_NUMBER_008` in the history file is the number used that year; join on `CURRENT_STRUCTURE_NUMBER_008` (otherwise 1,349 of 4,814 rows fail).
2. Statewide NBI: the structure number is **not unique** (`N100108PDDOTNBI` twice) and text fields keep **literal single quotes**.
3. `DATE_OF_INSPECT_090` is MMYY with the leading zero dropped (`125` = Jan 2025); the 093 dates keep it.
4. `LAT_016`/`LONG_017` are DDMMSSss, not decimal degrees.
5. Storm events mix **counties (`CZ_TYPE=C`, with lat/long) and forecast zones (`Z`)** in one column; zone numbers collide with county codes. Always filter on `CZ_TYPE`. `SOURCE` is the NWS reporter, not provenance.
6. Work orders reference crew `D1-BRG3`, which is missing from the crew calendar (127 rows). 31 simulated joint reseal orders were closed in the in-house winter blackout.
7. Unit costs include $1 unbalanced bids; item numbers carry a trailing dot (`101.`). No key links costs, projects (0 of 3) or the 200 bridges.
8. `bridges.sqlite`: all columns TEXT; blank cells are NULL; no keys or indexes.
9. Condition fields use `N` for not applicable; ratings are strings. Cast carefully.
10. Selection bias: the 200 are not a random sample (2x Poor, no scour-critical, no districts 2, 3, 5).
11. Bridge **names** are not in any table; only in the PDFs. Do not invent names from `FACILITY_CARRIED_007`.

## What I could not verify
- Sources of some code meanings (NBI 43A material codes, route prefix names, element quantity units) are from memory or the 1995 guide and are flagged `(unverified)` in [nbi-code-decoder.md](nbi-code-decoder.md).
- Quality of the PDF-parsed tables (unit costs, projects) against the original PDFs.
- How the 200 bridges were selected; whether the simulated tables encode hidden patterns the organizers intend as traps (for example the orphan crew and winter violations suggest yes).
- Anything about the PDFs, templates and rules (other agent).

## Open questions
- What does MassDOT's real work-order and inspection schema look like, and who owns the 2026 state of each bridge after this 2025 NBI snapshot?
- Which of the 22 owner questions to build the first demo around (suggest: question 1 + 2 + 3 + 8 combined into an approved worklist).
- Should the ontology treat the 61 simulated reports and 9 real reports as one Inspection object type? (see [docs/README.md](docs/README.md))
