---
title: Owner questions MassDOT engineers ask, and the data that answers them
type: concept
domain: bridges
confidence: MEDIUM
sources: [../../../Grokathon-main/README.md, ../../../Grokathon-main/data/bridges/README.md]
related: [README.md, ontology-draft.md, entity-relationship.md, derived-bridges.md, derived-rating-history.md, derived-elements.md, simulated-work-orders.md, simulated-crews-calendar.md, public-storm-events.md, derived-unit-costs.md, derived-projects.md]
updated: 2026-12-05
---

# Owner questions (MassDOT bridge engineers prioritising repairs)

Each question lists the exact files, columns and joins, plus a first-pass answer from the 200-bridge data where I computed one. "SIM" marks answers that rest on simulated tables (never quote as real). Table shorthand: `bridges` = [DERIVED_bridges.csv](derived-bridges.md); `history` = [DERIVED_rating_history.csv](derived-rating-history.md); `elements` = [DERIVED_elements.csv](derived-elements.md); `wo` = [SIMULATED_work_orders.csv](simulated-work-orders.md); `crews` = [SIMULATED_crews_calendar.csv](simulated-crews-calendar.md); `storms` = [PUBLIC_storm_events.csv](public-storm-events.md); `costs` = [DERIVED_unit_costs.csv](derived-unit-costs.md); `projects` = [DERIVED_projects.csv](derived-projects.md).

| # | Question | Files and columns | Join | First-pass answer (computed) |
|---|---|---|---|---|
| 1 | Which bridges are Poor (structurally deficient) and who carries the most traffic over them? | `bridges`: `BRIDGE_CONDITION`, `LOWEST_RATING`, `ADT_029`, `DETOUR_KILOS_019`, `FACILITY_CARRIED_007`, `TOWN` | none | 39 Poor; 13 of them have ADT >= 20,000. Top by ADT x detour km: `B160174WYDOTNBI` (US 1, 339,936), `B160524FEDOTNBI` (Bowker, 275,375), `S170224E2DOTNBI` (Somerville, 160,000) |
| 2 | Which Poor bridges are still open with no restriction? | `bridges`: `BRIDGE_CONDITION`, `OPEN_CLOSED_POSTED_041`, `POSTING_EVAL_070`, `OPERATING_RATING_064` | none | 19 of 39 Poor are status A. Review each: Item 41 is posting, not safety |
| 3 | Which bridges are overdue for inspection? | `bridges`: `DATE_OF_INSPECT_090` (parse MMYY, leading zero lost), `INSPECT_FREQ_MONTHS_091`, `FRACTURE_092A`, `UNDWATER_LOOK_SEE_092B`, `*_LAST_DATE_093A/B/C` | none | 119 of 200 past due at Dec 2025 (snapshot). Also check fracture-critical (36) and underwater (21) cycles separately |
| 4 | Which bridges deteriorated fastest recently? | `history`: `NBI_YEAR`, `DECK_COND_058`, `SUPERSTRUCTURE_COND_059`, `SUBSTRUCTURE_COND_060` | `history.CURRENT_STRUCTURE_NUMBER_008 = bridges.STRUCTURE_NUMBER_008` | 36 of 200 lost at least 1 superstructure point 2020 to 2025. Average loss is 0.03-0.05 points per year; 2+ point single-year drops (33) are the alert |
| 5 | What is the typical rating deterioration rate, by age or material? | `history` + `bridges`: `YEAR_BUILT_027`, `STRUCTURE_KIND_043A`, `YEAR_RECONSTRUCTED_106` | same | Same bridges 1998 to 2025: deck -0.82, superstructure -1.02, substructure -0.75 points. Superstructure mean 7.5 under 20 years old, 5.4 at 40-59 years |
| 6 | Which elements are in the worst condition (CS3/CS4) at each bridge, and what does that mean for repair type? | `elements`: `ELEMENT_NO`, `ELEMENT_NAME`, `TOTAL_QTY`, `CS3_POOR`, `CS4_SEVERE` | `elements.STRUCTURE_NUMBER_008 = bridges.STRUCTURE_NUMBER_008` (104 NHS bridges only) | 61 of 104 bridges have CS4 quantity; bearings (311, 313), joints (300, 302), steel columns (202) have the highest CS3+CS4 shares (20-31%) |
| 7 | Where do element conditions disagree with NBI ratings (a hidden deck problem)? | `elements` element 12 vs `bridges.DECK_COND_058` | same | Only 1 bridge with deck rating 6/7 has more than 10% of deck quantity in CS3/CS4, and 7 bridges rated 3-4 have deck elements; the two sources broadly agree |
| 8 | Which scour-sensitive bridges should we inspect after a flood? | `bridges`: `SCOUR_CRITICAL_113`, `FEATURES_DESC_006A` (WATER), `COUNTY_CODE_003`, `LAT_016`, `LONG_017`; `storms`: `EVENT_TYPE` in Flood/Flash Flood, `CZ_TYPE`, `CZ_FIPS`, `BEGIN_DATE_TIME`, `BEGIN_LAT/LON` | county: `storms.CZ_TYPE='C' AND CZ_FIPS = int(COUNTY_CODE_003)`; or haversine | 0 scour-critical (<=3) in the 200; 36 with code 4 or 5 (19 in Berkshire, 11 Franklin, 6 Suffolk), 9 of them Poor. 280 flood or flash flood events in the four counties 2015-2026 (2023 alone: 80) |
| 9 | Which flood events happened near which bridges, and how close? | `storms`: `BEGIN_LAT/LON`, `EVENT_TYPE`; `bridges`: decoded lat/long | haversine | 234 flood/flash flood events within 10 km of a bridge (of 3,615 with coordinates) |
| 10 | How much will a typical repair cost (a range, not a point)? | `costs`: `item_no`, `item_description`, `unit`, `office_estimate_unit`, `low_bid_unit`, `avg_other_bids_unit`; `elements` for quantities | hand-curated repair-to-bid-item map | Guardrail repair of 40 ft with end treatment and transition is about $13k at 2026 low bids; see worked method in [derived-unit-costs.md](derived-unit-costs.md) |
| 11 | Are bid prices in line with the engineer's estimate? | `costs` | by `item_no` within `project_id` | Median low bid / estimate = 1.00; 40% within +/- 20%; distrust $1 unbalanced bids |
| 12 | What is the backlog of open and deferred work per crew and district? (SIM) | `wo`: `STATUS`, `CREW`, `EST_HOURS`, `DATE_OPENED`; `crews`: `HOURS_PER_WEEK_AVAILABLE`, `BOOKED_THROUGH` | `wo.CREW = crews.CREW` (127 orphan rows) | 259 open-ish orders, about 2,118 est. hours (D6 1,710; D1 408); 89 are `Deferred - winter` |
| 13 | Which work can a given crew do now, given winter restrictions? (SIM) | `crews`: `CAN_DO`, `CANNOT_DO`, `WINTER_RESTRICTION`, `BOOKED_THROUGH`; `wo`: `WORK_TYPE`, `CATEGORY` | by crew | District 1 in-house crews are booked only to 2026-12-20 and may not do joint or deck concrete work until April. Structural, bearing, scour work needs a contractor crew |
| 14 | Which Poor bridges have no recent maintenance activity? (SIM) | `bridges`, `wo` | `wo.STRUCTURE_NUMBER_008 = bridges.STRUCTURE_NUMBER_008` (left join) | 4 of 39 Poor have no open order; 3 of 39 have never had a Preventive order. Poor bridges average 21.3 orders vs 9.9 for Good |
| 15 | Which bridges have recurring emergency work? (SIM) | `wo`: `CATEGORY='Emergency'`, `WORK_TYPE`, `STRUCTURE_NUMBER_008` | same | 66 emergency shoring orders in 5 years; 18 on Poor bridges, 35 on Fair, 13 on Good |
| 16 | Is a Poor bridge already inside a funded project? | `projects`: `description`, `project_status`, `contract_bid_or_estimate_usd`; `bridges`: BDEPT (chars 1-6) | parse BDEPT in `projects.description` | 0 of 61 projects name any of the 200 (26 bridge projects name statewide BDEPTs); need the STIP or the MassDOT project list for a real answer |
| 17 | Which closed or posted bridges need the fastest decision? | `bridges`: `OPEN_CLOSED_POSTED_041`, `LOWEST_RATING`, `ADT_029`, `DETOUR_KILOS_019` | none | 6 closed (K): `B161093H8DOT634` Boston (rating 2, ADT 24,000), `B161294VMMBTNBI` Boston (3), Great Barrington x2 (4 and 2), North Adams (2), Cheshire (rating 6, anomaly: closed with a Fair rating) |
| 18 | Which Poor bridges are historic and need extra permitting? | `bridges`: `HISTORY_037` (1-3), `BRIDGE_CONDITION` | none | 5 Poor bridges are on or possibly eligible for the National or state register |
| 19 | Where are fracture-critical or special-inspection bridges in poor condition? | `bridges`: `FRACTURE_092A`, `SPEC_INSPECT_092C`, `BRIDGE_CONDITION` | none | 36 fracture-critical bridges; 9 Poor among them |
| 20 | Does the 200-bridge answer scale statewide? | `stretch/PUBLIC_nbi_massachusetts_full_2025.txt`, `stretch/PUBLIC_elements_...csv` | `STRUCTURE_NUMBER_008` / `STRUCNUM` (watch duplicate and quote traps) | Statewide 501 Poor of 5,311 (9.4%) vs 19.5% in the subset; 121 scour-critical statewide vs 0 in the subset |
| 21 | Which inspection report findings match NBI ratings? | `docs/` reports + `bridges` | BDEPT + BIN from report header | Covered by the docs agent ([docs README](docs/README.md)) |
| 22 | Which municipal (town-owned) bridges should go to the Small Bridge Program? | `bridges`: `OWNER_022`, `BRIDGE_CONDITION`; `rules/DERIVED_small_bridge_program.md` | none | Poor by owner: state 26, town 7, city 3, other state 3 |

## Notes on use
- Questions 1, 2, 3, 6, 8, 14-19 combine into a single ranked worklist; the ontology Function `priority_score` in [ontology-draft.md](ontology-draft.md) is the vehicle, with a human signing each row via **Approve repair priority**.
- Always display provenance: questions 12-15 depend on SIMULATED tables; show a tag.

## Open questions
- Which of these questions do MassDOT engineers actually ask first? Confirm with Enlaye mentors on the day.
- The 2025 snapshot means "overdue" and "recent" are relative to Dec 2025; real use needs the live BMS feed.
