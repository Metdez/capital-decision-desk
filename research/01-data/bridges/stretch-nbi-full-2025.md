---
title: stretch/PUBLIC_nbi_massachusetts_full_2025.txt (all 5,311 MA bridges)
type: dataset
domain: bridges
confidence: HIGH
sources: [../../../Grokathon-main/data/bridges/stretch/PUBLIC_nbi_massachusetts_full_2025.txt, ../../../Grokathon-main/data/bridges/SOURCES.csv]
related: [derived-bridges.md, stretch-elements-full-2025.md, nbi-code-decoder.md, entity-relationship.md, README.md]
updated: 2026-12-05
---

# PUBLIC_nbi_massachusetts_full_2025.txt (stretch)

**Provenance: PUBLIC.** FHWA National Bridge Inventory 2025, Massachusetts delimited file `MA25.txt` ([source](https://www.fhwa.dot.gov/bridge/nbi/2025/delimited/MA25.txt)), as published. File: [PUBLIC_nbi_massachusetts_full_2025.txt](../../../Grokathon-main/data/bridges/stretch/PUBLIC_nbi_massachusetts_full_2025.txt). Despite the `.txt` extension it is a comma-delimited file with a header.

- **Grain:** one row per NBI record. **Rows:** 5,311. **Columns:** 123 (the same as `DERIVED_bridges` minus `TOWN` and `CLUSTER`).
- **Primary key:** `STRUCTURE_NUMBER_008` is **not unique**: `N100108PDDOTNBI` appears twice for two different structures (a Parker River bridge on State Route 1A, and an unnamed drainage on "Plum Island", different district, lat/long, year built). 5,310 distinct values for 5,311 rows. Use (structure number, lat, long) if you need a safe key.
- The 200 subset rows are byte-identical in the compared fields (deck, lat, ADT, inspection date) to [DERIVED_bridges.csv](derived-bridges.md).

## Traps
1. **Text fields keep literal single quotes** in this file (`'WATER PARKER RIVER'`, `'ST  1 A/HIGH RD'`) on all 5,311 rows. The DERIVED file strips them. Strip before string matching.
2. **No TOWN or CLUSTER.** Decode `PLACE_CODE_004` yourself (Census place code; `00000` appears for unincorporated or unknown).
3. `DATE_OF_INSPECT_090` drops the leading zero (3,963 of 5,311 have 3 digits).
4. Odd district codes: `HIGHWAY_DISTRICT_002` = `00` on 5 rows and `27` on 9 rows; real MassDOT districts are 01-06.
5. Legacy structure numbers such as `000053270-00051` and temp suffixes (`TMP`, `634`) exist.

## Statewide numbers (computed) to compare against the subset
| Measure | Statewide (5,311) | 200 subset |
|---|---|---|
| Good / Fair / Poor | 1,291 (24.3%) / 3,519 (66.3%) / 501 (9.4%) | 50 / 111 / 39 (19.5% poor) |
| Poor by district | 01: 83 of 731; 02: 80 of 849; 03: 94 of 1,206; 04: 115 of 859; 05: 50 of 880; 06: 78 of 772 | district 01: 11 of 60; 04: 2 of 10; 06: 26 of 130 |
| Open status A / P / D / K / R | 4,641 / 440 / 159 / 44 / 19 | 166 / 16 / 6 / 6 / 4 |
| Scour code 3 or lower | 121 (106 at 3, 15 at 2) | 0 |
| Scour 4 or 5 | 1,130 | 36 |
| Owner 01 state / 03 town / 04 city / 21 other state | 3,489 / 1,355 / 336 / 100 | 133 / 33 / 14 / 18 |
| Culvert rating present (Item 62 not N) | 340 | 2 |
| NHS (`HIGHWAY_SYSTEM_104 = 1`) | 2,309 | 104 |
| Mean ADT | 20,507 | 21,887 |

## How the 200 relate to the statewide set
Subset = 3.8% of statewide records, restricted to 2 clusters (126 Boston, 14 Cambridge/Somerville; 60 in Berkshire and Franklin counties). District 02 (Springfield/Pioneer Valley), 03 (Worcester) and 05 (Southeast) are not represented. The subset oversamples Poor by roughly 2x and contains **no scour-critical bridges**, so any model tuned on it will under-represent flood-driven risk. Tables with `CLUSTER` and `TOWN` must be recreated for new bridges.

## Joins
`STRUCTURE_NUMBER_008` to `PUBLIC_elements_...` (`STRUCNUM`): 2,307 of 2,310 element bridges match. To the subset: 200 of 200. To rating history: only via `CURRENT_STRUCTURE_NUMBER_008` for the 200.

## Owner questions
Statewide worst-first ranking for the same logic used on the 200; what share of statewide Poor bridges are in each district; scalability test of the agent.

## Candidate object type
`Bridge` (same as [derived-bridges.md](derived-bridges.md)); extra links `Bridge -> District` and `Bridge -> Owner`.

## Open questions
- Which of the 5,311 are on MassDOT's own inventory versus municipal or private? Item 22 gives the type but not the agency name.
- Does the 2025 file include replaced or demolished bridges (records with `YEAR_RECONSTRUCTED_106` recent and status G)? Not checked.
