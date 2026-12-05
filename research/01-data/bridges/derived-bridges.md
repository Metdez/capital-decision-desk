---
title: DERIVED_bridges.csv (200-bridge master table)
type: dataset
domain: bridges
confidence: HIGH
sources: [../../../Grokathon-main/data/bridges/DERIVED_bridges.csv, ../../../Grokathon-main/data/bridges/DATA_DICTIONARY.md, ../../../Grokathon-main/data/bridges/SOURCES.csv]
related: [nbi-code-decoder.md, derived-rating-history.md, derived-elements.md, simulated-work-orders.md, stretch-nbi-full-2025.md, entity-relationship.md, ontology-draft.md, README.md]
updated: 2026-12-05
---

# DERIVED_bridges.csv

**Provenance: DERIVED.** 200 real bridges cut from the FHWA 2025 National Bridge Inventory Massachusetts file (`MA25.txt`) by the organizers, with two added columns: `TOWN` (decoded from `PLACE_CODE_004` via Census county subdivisions) and `CLUSTER` ("Greater Boston" 140, "Western MA" 60). Every NBI value is identical to the same bridge in [stretch NBI](stretch-nbi-full-2025.md) (200 of 200 rows checked on deck rating, lat, ADT, inspect date). File: [DERIVED_bridges.csv](../../../Grokathon-main/data/bridges/DERIVED_bridges.csv).

- **Grain:** one row per bridge (current NBI record). **Rows:** 200. **Columns:** 125 (123 NBI + `TOWN` + `CLUSTER`).
- **Primary key:** `STRUCTURE_NUMBER_008` (15 chars, unique here; **not** unique statewide, see [stretch](stretch-nbi-full-2025.md)).
- All values load as text in `bridges.sqlite` ([sqlite.md](sqlite.md)); cast before numeric work.
- Decode every code in [nbi-code-decoder.md](nbi-code-decoder.md).

## Structure number anatomy
`B160174WYDOTNBI` = `B-16-017` (BR. DEPT. NO.: letter = town group, 16 = Boston, 017 = sequence) + `4WY`... precisely chars 1-6 are the BDEPT number, chars 7-9 the BIN (`4WY`), chars 10-15 the record/owner suffix (`DOTNBI`, `MUNNBI`, `MBTNBI`, `MDCNBI`, `DOT634`). The README says reports use `A-13-025` + BIN `0FJ`. Work orders store the BDEPT separately (`B-16-250`) and 3,043 of 3,043 match chars 1-6 of the structure number. Several physical structures share one BDEPT with different BINs (e.g. `B160174WV/WX/WY/WU` all B-16-017, the 109 work orders on B-16-017 are spread across BINs).

## Columns grouped by meaning
| Group | Columns | Notes |
|---|---|---|
| Identity and location | `STATE_CODE_001` (all 25), `STRUCTURE_NUMBER_008`, `RECORD_TYPE_005A` (all 1), `ROUTE_PREFIX_005B` (counts: 5 = 81, 1 = 56, 3 = 30, 2 = 18, 8 = 10, 7 = 5; meanings from memory: 1 Interstate, 2 US, 3 state, 5 municipal, 7 state-lands, 8 other, unverified), `SERVICE_LEVEL_005C`, `ROUTE_NUMBER_005D`, `DIRECTION_005E`, `HIGHWAY_DISTRICT_002`, `COUNTY_CODE_003`, `PLACE_CODE_004`, `TOWN`, `CLUSTER`, `LAT_016`, `LONG_017`, `LOCATION_009` | District 06 = 130 (Boston, Cambridge), 01 = 60 (Western), 04 = 10 (Somerville). Counties: 025 Suffolk 126, 003 Berkshire 38, 011 Franklin 22, 017 Middlesex 14 |
| What it crosses/carries | `FEATURES_DESC_006A`, `FACILITY_CARRIED_007`, `CRITICAL_FACILITY_006B` (all blank) | 72 begin `WATER`, 18 are `OTHER RELIEF`, ~20 railroad (`RR`, `COMB`) |
| Ownership | `MAINTENANCE_021`, `OWNER_022` | 01 state 133, 03 town 33, 04 city 14, 21 other state 18 |
| Age and use | `YEAR_BUILT_027` (1850-2024, mean 1964; 10 built before 1900), `YEAR_RECONSTRUCTED_106` (48 reconstructed), `ADT_029` (0-177,033; mean 21,887), `YEAR_ADT_030`, `PERCENT_ADT_TRUCK_109`, `FUTURE_ADT_114`, `FUNCTIONAL_CLASS_026`, `STRAHNET_HIGHWAY_100`, `NATIONAL_NETWORK_110`, `HIGHWAY_SYSTEM_104` | `HIGHWAY_SYSTEM_104 = 1` (National Highway System) is exactly the 104 bridges that have element data |
| Structure | `STRUCTURE_KIND_043A`, `STRUCTURE_TYPE_043B`, `MAIN_UNIT_SPANS_045`, `MAX_SPAN_LEN_MT_048`, `STRUCTURE_LEN_MT_049`, `DECK_WIDTH_MT_052`, `DECK_STRUCTURE_TYPE_107`, `SURFACE_TYPE_108A`, `MEMBRANE_TYPE_108B`, `DECK_PROTECTION_108C`, `DECK_AREA` | Length 6-862 m (mean 74); `DECK_AREA` in m2 |
| Clearances/geometry | 010, 032-036, 039-040, 047, 050-056 | Mostly 99.99 sentinel meaning "no restriction/not applicable" (151 of 200 on Item 10) |
| **Condition ratings** | `DECK_COND_058`, `SUPERSTRUCTURE_COND_059`, `SUBSTRUCTURE_COND_060`, `CHANNEL_COND_061`, `CULVERT_COND_062` | Deck 3-9 (N on 10), super 2-9, sub 4-9, channel 4-8 (N 123), culvert N on 198 |
| Derived condition | `BRIDGE_CONDITION` (G 50 / F 111 / P 39), `LOWEST_RATING` (2-9) | = min of 58, 59, 60, 62. Poor = lowest <= 4 |
| Load and posting | `OPR_RATING_METH_063`, `OPERATING_RATING_064`, `INV_RATING_METH_065`, `INVENTORY_RATING_066`, `STRUCTURAL_EVAL_067`, `POSTING_EVAL_070`, `OPEN_CLOSED_POSTED_041`, `DESIGN_LOAD_031` | Status: A 166, P 16, K 6, D 6, R 4, B 1, E 1 |
| Appraisal | 067-072 | 068 deck geometry, 069 underclearance, 071 waterway (N 125), 072 approach roadway |
| Hydraulics | `SCOUR_CRITICAL_113` (N 125, 8: 33, 4: 23, 5: 13, 7: 5, 9: 1), `PIER_PROTECTION_111`, `NAVIGATION_038` | 0 scour-critical (<=3) in the subset |
| Inspection | `DATE_OF_INSPECT_090`, `INSPECT_FREQ_MONTHS_091`, `FRACTURE_092A` (36 Y24), `UNDWATER_LOOK_SEE_092B` (21 yes), `SPEC_INSPECT_092C` (33 yes), `FRACTURE_LAST_DATE_093A`, `UNDWATER_LAST_DATE_093B`, `SPEC_LAST_DATE_093C` | Last inspection years: 2020 (2), 2021 (7), 2022 (19), 2023 (79), 2024 (78), 2025 (15) |
| Planned work and cost | `WORK_PROPOSED_075A`, `WORK_DONE_BY_075B`, `IMP_LEN_MT_076`, `BRIDGE_IMP_COST_094`, `ROADWAY_IMP_COST_095`, `TOTAL_IMP_COST_096` ($ thousands), `YEAR_OF_IMP_097` (all 2025) | 075A: 35 rehab 74, 33 widen 61, 31 replace 37, 38 other 11, 32 4, 36 2, 34 1, blank 10 |
| Other | `LRS_INV_ROUTE_013A`, `SUBROUTE_NO_013B` (blank on 20, else constant 0), `OTHER_STATE_*` (all blank), `FED_AGENCY` (all N), `SUBMITTED_BY` (all 25), `TOLL_020`, `TEMP_STRUCTURE_103` (T on 9) | Constant or empty columns can be dropped from an ontology |

## Value ranges and quirks (computed)
- Ratings (200 bridges): deck mean 6.12 (n=190), superstructure 5.86 (n=198), substructure 6.06 (n=198). Poor 39 (28 Greater Boston, 11 Western MA).
- The subset is **not representative**: 19.5% poor versus **9.4% poor statewide** (501 of 5,311). Do not quote subset rates as MassDOT-wide rates.
- Bridge age vs superstructure rating (2025): age 0-19 mean 7.53 (n=15), 20-39 6.53, 40-59 5.40, 60-79 5.27, 80-99 5.56, 100+ 5.50. Rating falls fast for the first 40 years then flattens (some old bridges were rebuilt or are well maintained).
- 19 of the 39 poor bridges are coded status `A` (open, no restriction). That is a flag worth showing an engineer, not necessarily an error: Item 41 reflects field posting, not rating.
- Inspection currency: using last inspection plus frequency, **119 of 200** are past due as of Dec 2025 and **185 of 200** as of Dec 2026. The data is a 2025 snapshot, so the 2026 figure only shows how stale a snapshot gets, not real 2026 overdue status. DERIVED calculation from `DATE_OF_INSPECT_090` and `INSPECT_FREQ_MONTHS_091`.
- Poor with highest traffic (examples): `B162818R8DOTNBI` (I-93, ADT 77,596, status D), `B164574EEMDCNBI` (Storrow Dr, 57,770, status R), `B160524FEDOTNBI` (Bowker, 55,075, status A), `B160174WYDOTNBI` (US 1, 42,492, status A).
- Bridge names are not in the file. Names exist only in the reports under `docs/` (see [docs README](docs/README.md), covered by another agent).

## Joins (verified, see [entity-relationship.md](entity-relationship.md))
- `STRUCTURE_NUMBER_008` to rating history `CURRENT_STRUCTURE_NUMBER_008`: 200 of 200 bridges, 4,814 rows.
- to `DERIVED_elements.csv`: 104 bridges, 1,278 rows. to work orders: 199 of 200 bridges (`N05013066MUNNBI`, New Ashford, has none), 3,043 of 3,043 rows.
- Storm events: **no direct key**. Link via `COUNTY_CODE_003` or lat/long ([public-storm-events.md](public-storm-events.md)).
- Projects and unit costs: **no key** (0 of 61 projects name any of the 200 BDEPT numbers).

## Owner questions this answers
Which bridges are poor and carry the most traffic; which are posted/closed; which are scour-critical or flagged 4-5; which are overdue for inspection; which have proposed work and how much did the NBI estimate it would cost; which are historic (Item 37) and need extra review. See [owner-questions.md](owner-questions.md).

## Candidate object type
`Bridge` (primary key `STRUCTURE_NUMBER_008`). See [ontology-draft.md](ontology-draft.md).

## Open questions
- How the organizers chose the 200. It is about 2x enriched in Poor (19.5% vs 9.4%), has 6 closed (status K) bridges against 44 statewide, and zero scour-critical bridges against 121 statewide. The selection logic is undocumented.
- Whether `TOWN` is right where `PLACE_CODE_004` is `00000` (not seen in this file but 1 statewide record shows it).
- Whether MassDOT's internal BMS (not the NBI) has names, photos and recent coding that the NBI snapshot lacks.
