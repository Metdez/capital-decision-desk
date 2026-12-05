---
title: NBI item and code decoder (plain English)
type: concept
domain: bridges
confidence: MEDIUM
sources: [../../../Grokathon-main/data/bridges/rules/PUBLIC_massdot_inspection_handbook/fhwa_nbi_coding_guide_1995.pdf, ../../../Grokathon-main/data/bridges/DATA_DICTIONARY.md]
related: [derived-bridges.md, stretch-nbi-full-2025.md, derived-rating-history.md, README.md]
updated: 2026-12-05
---

# NBI item and code decoder

Column names in the bridge files end in the NBI **item number** (`DECK_COND_058` is Item 58). This page decodes the codes that matter for repair prioritisation. Code meanings below were read from the FHWA 1995 coding guide shipped in `rules/` (PUBLIC) and cross-checked against data values; the 2025 NBI uses the same item numbers but the 1995 guide is old, so treat edge codes as MEDIUM confidence. Units in NBI files are **metric** (metres, tonnes) unless noted.

## Condition ratings 0-9 (Items 58, 59, 60, 61, 62)

| Code | Meaning | Maintenance reading |
|---|---|---|
| 9 | Excellent | New |
| 8 | Very good | |
| 7 | Good | Some minor problems |
| 6 | Satisfactory | Structural elements show some minor deterioration |
| 5 | Fair | All primary elements sound, minor section loss, cracking, spalling or scour |
| 4 | **Poor** | Advanced section loss, deterioration, spalling or scour |
| 3 | Serious | Primary structural elements seriously affected |
| 2 | Critical | Advanced deterioration; may need to close until corrective action |
| 1 | Imminent failure | Bridge closed; corrective action may restore light service |
| 0 | Failed | Out of service |
| N | Not applicable | e.g. Item 62 culvert on a non-culvert bridge |

- Item 58 = **deck**; 59 = **superstructure** (girders, beams); 60 = **substructure** (abutments, piers); 61 = **channel and channel protection**; 62 = **culvert**.
- **"Poor" / structurally deficient (modern FHWA rule)**: lowest of Items 58, 59, 60, 62 is 4 or lower. `BRIDGE_CONDITION` = G (lowest >= 7), F (5-6), P (<= 4). I verified this formula reproduces `BRIDGE_CONDITION` and `LOWEST_RATING` on **200 of 200** bridges and **5,311 of 5,311** statewide records (channel Item 61 is excluded). DERIVED.
- Older "structurally deficient" also looked at Item 67 (structural evaluation) and Item 71 (waterway). Those are not part of `BRIDGE_CONDITION`. (unverified for the 2025 rule text.)

## Operating status (Item 41, `OPEN_CLOSED_POSTED_041`)

| Code | Meaning |
|---|---|
| A | Open, no restriction |
| B | Open, posting recommended but not legally in place (signs missing or wrong) |
| D | Open, would be posted or closed except for temporary shoring |
| E | Open on a temporary structure while original is closed |
| G | New, not yet open |
| K | **Closed** to all traffic |
| P | **Posted for load** |
| R | Posted for another restriction (speed, vehicles on bridge) |

Item 70 (`POSTING_EVAL_070`): 5 = no posting required at the operating rating; 4 or less = posting required. Item 41 and Item 70 can legitimately disagree (agency may post below the operating rating). Items 64/66 (`OPERATING_RATING_064`, `INVENTORY_RATING_066`) are load ratings in metric tonnes; 99.9 is a cap/"not rated" style value (17 of 200 bridges).

## Scour (Item 113, `SCOUR_CRITICAL_113`)

N not over water; U unknown foundation, not evaluated; T tidal, low risk; 9 foundations on dry land; 8 stable; 7 countermeasures installed (no longer critical); 6 not yet evaluated; 5 stable, scour within footing limits; 4 stable but field review says protective action is needed; **3 scour critical; 2 scour critical, extensive scour, immediate action; 1 failure imminent, closed; 0 failed, closed.** In the 200-bridge subset nobody has code 3 or lower. Statewide there are 106 with 3 and 15 with 2.

## Traffic and geometry

| Item | Column | Meaning |
|---|---|---|
| 29 / 30 | `ADT_029`, `YEAR_ADT_030` | Average daily traffic (vehicles/day) and the year it was counted. ADT 0 appears on 5 bridges |
| 109 | `PERCENT_ADT_TRUCK_109` | Percent trucks |
| 114 / 115 | `FUTURE_ADT_114`, `YEAR_OF_FUTURE_ADT_115` | 20-year forecast ADT (0 = not provided on 26 bridges) |
| 19 | `DETOUR_KILOS_019` | Detour length in km if closed (consequence-of-closure proxy) |
| 27 / 106 | `YEAR_BUILT_027`, `YEAR_RECONSTRUCTED_106` | Built / reconstructed (0 = never) |
| 28 | `TRAFFIC_LANES_ON_028A`, `_UND_028B` | Lanes on / under |
| 43 | `STRUCTURE_KIND_043A`, `STRUCTURE_TYPE_043B` | Main span material (1 concrete, 2 concrete continuous, 3 steel, 4 steel continuous, 5 prestressed, 6 prestressed continuous, 7 wood, 8 masonry, 9 aluminum, 0 other) and span type (02 stringer/multi-beam, 05 box beam, 21 etc.). Item-43A material codes are from memory of the FHWA guide (unverified here) |
| 45, 48, 49 | `MAIN_UNIT_SPANS_045`, `MAX_SPAN_LEN_MT_048`, `STRUCTURE_LEN_MT_049` | Span count, longest span (m), total length (m) |
| 51, 52 | `ROADWAY_WIDTH_MT_051`, `DECK_WIDTH_MT_052` | Curb-to-curb and out-to-out widths (m) |
| `DECK_AREA` | derived | Deck area in square metres (length x width), added by FHWA's public file (200 of 200 populated) |

## Ownership and responsibility (Items 21 and 22)

01 State highway agency; 02 county; 03 town or township; 04 city or municipal; 11 state park agency; 21 other state agency (e.g. MBTA/DCR-type owners, mapping unverified); 26 private; 27 railroad; 31 state toll authority (MassDOT turnpike). In the 200: 133 state (01), 33 town (03), 14 city (04), 18 other state (21), 1 private (26), 1 toll (31). The town-owned ones are the Municipal Small Bridge Program audience.

## Inspection scheduling (Items 90-93)

- `DATE_OF_INSPECT_090` is **MMYY with the leading zero dropped** in these CSVs (Jan 2025 shows as `125`). Parse as `int(v)`: month = v // 100, year = 2000 + v % 100. 154 of 200 values have 3 digits. TRAP.
- `INSPECT_FREQ_MONTHS_091`: 24 (161 bridges), 12 (36), 6 (2), 3 (1).
- 92A/B/C: fracture-critical (Y24 means yes, every 24 months), underwater (Y36...), special inspections. 93A/B/C are last-done dates (MMYY, **these keep the leading zero**, e.g. `0125`). Inconsistent padding between 90 and 93 is itself a trap.

## Improvement planning (Items 75, 94-97)

- `WORK_PROPOSED_075A`: 31 replace (load capacity or geometry), 32 replace (road relocation), 33 widen without deck work, 34 widen with deck work, 35 **rehabilitate (deterioration or inadequate strength)**, 36 deck rehab, 37 deck replacement, 38 other structural work incl. hydraulic. `WORK_DONE_BY_075B`: 1 contract, 2 owner's forces. Blank on 10 bridges.
- `BRIDGE_IMP_COST_094`, `ROADWAY_IMP_COST_095`, `TOTAL_IMP_COST_096` are in **thousands of dollars**, base year `YEAR_OF_IMP_097` (all 2025). Example: 150150 means about $150 million. 10 bridges have 0 (no proposed work).

## Other

- `HISTORY_037`: 1 on National Register, 2 eligible, 3 possibly eligible or state/local register, 4 not determinable, 5 not eligible. Matters for Section 106 review of any repair.
- `FUNCTIONAL_CLASS_026`: 01/11 interstate, 02/12 other principal arterial or freeway, 14 other principal arterial (urban), 06/16 minor arterial, 07 major collector, 17 collector, 09/19 local. First digit 0 rural, 1 urban.
- `LAT_016` / `LONG_017` are DDMMSSss / DDDMMSSss (degrees, minutes, seconds, hundredths), **not decimals**. `42232420` = 42 deg 23 min 24.20 s = 42.3901. Longitudes are west (positive in file). I decoded all 200 and they fall at 42.05-42.72 N, 70.99-73.39 W, consistent with Boston and the Berkshires.
- `SUFFICIENCY_RATING` (0-100 federal score) exists only in rating history up to 2018. Dropped from the 2019+ file layout.

## Open questions
- The 1995 guide predates the 2022 NBI metric/units revisions; confirm any recoded items (for example 43A material codes, 107 deck types) against the current FHWA coding guide before using in a product.
- Item 21 code 21 ("other state agency") is not named in the data; which agencies those 18 bridges belong to needs the owner or the inspection reports.
