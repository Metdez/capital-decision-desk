---
title: Bridges ontology draft (Object types, Properties, Link types, Actions)
type: concept
domain: bridges
confidence: MEDIUM
sources: [entity-relationship.md, derived-bridges.md, ../../../Grokathon-main/README.md]
related: [README.md, entity-relationship.md, owner-questions.md, derived-bridges.md, derived-rating-history.md, derived-elements.md, simulated-work-orders.md, simulated-crews-calendar.md, public-storm-events.md, derived-unit-costs.md, derived-projects.md, nbi-code-decoder.md]
updated: 2026-12-05
---

# Ontology draft for the Bridges track

Vocabulary: **Object types** (things), **Properties** (columns), **Link types** (verified joins, see [entity-relationship.md](entity-relationship.md)), **Actions** (decisions a human signs off). This is a design proposal from the data, not a Palantir artefact. Provenance labels are kept as a property on every object (`provenance`: PUBLIC, DERIVED, SIMULATED) so simulated data can never be shown as real.

## Object types

| Object type | Primary key | Backing data | Key Properties (source columns) | Provenance |
|---|---|---|---|---|
| **Bridge** | `STRUCTURE_NUMBER_008` (statewide: add lat/long, one duplicate exists) | `DERIVED_bridges` (200); `stretch NBI` (5,311) | bdept (chars 1-6), bin (7-9), town, county, district, cluster, lat/long (decoded), year built, ADT, truck %, detour km, deck/super/sub/channel/culvert rating, `BRIDGE_CONDITION`, `LOWEST_RATING`, operating/inventory rating, status (Item 41), scour code, last inspect date (parsed), inspect frequency, fracture/underwater/special flags, owner, NHS flag, historic (Item 37), proposed work (075A) and NBI cost ($K) | DERIVED/PUBLIC |
| **RatingObservation** | (bridge, nbi_year) | `DERIVED_rating_history` (4,814) | year, deck/super/sub/channel/culvert, sufficiency rating (<=2018), link method | DERIVED |
| **BridgeElement** | (bridge, element_no, parent_element_no) | `DERIVED_elements` (1,278), stretch elements (24,798) | element name, quantity, CS1-CS4 quantities, percent CS3+CS4 | DERIVED/PUBLIC |
| **Inspection** (report) | report id (not in tabular data) | PDFs in `docs/` (other agent) | date, type (routine, special, post-flood), findings, recommended actions, signatures | PUBLIC (9 real), SIMULATED (rest) |
| **WorkOrder** | `WORK_ORDER_ID` | `SIMULATED_work_orders` (3,043) | work type, category, status, opened/closed, est/actual hours | SIMULATED |
| **Crew** | `CREW` | `SIMULATED_crews_calendar` (7; `D1-BRG3` missing) | district, size, hours/week, can-do list, cannot-do list, winter rule, booked-through | SIMULATED |
| **WeatherEvent** | `EVENT_ID` | `PUBLIC_storm_events` (6,992) | type, begin/end (parsed), county or zone, lat/long (county rows), flood cause, damage (parsed), narrative | PUBLIC |
| **Project** | `project_id` (+ row) | `DERIVED_projects` (61) | type, status, district, location, builder, bid or estimate $ | DERIVED |
| **CostCatalogItem / BidItemPrice** | (project_id, item_no) | `DERIVED_unit_costs` (553) | item number, description, unit, quantity, estimate, low bid, avg other bids | DERIVED |
| **RepairRecommendation** *(created by the agent)* | generated id | none, an output | bridge, element, repair type, rationale (cited evidence), cost range, urgency, status | Agent output, human-approved |
| **District / County / Town / Owner** *(reference)* | code | NBI items 2, 3, 4, 22 | name, code | PUBLIC |

Notes: `Bridge` is the aggregate root; everything else points to it. A `DistrictRisk`-style rollup is a Function over `Bridge`, not stored.

## Link types

| Link | From -> To | Cardinality | Backed by | Verified rate |
|---|---|---|---|---|
| has-ratings | Bridge -> RatingObservation | 1 to many | `CURRENT_STRUCTURE_NUMBER_008` | 4,814 of 4,814 |
| has-elements | Bridge -> BridgeElement | 1 to many | structure number | 1,278 of 1,278 (104 bridges only) |
| has-work-orders | Bridge -> WorkOrder | 1 to many | structure number | 3,043 of 3,043 (199 of 200 bridges) |
| assigned-to | WorkOrder -> Crew | many to 1 | crew name | 2,916 of 3,043 (127 orphan) |
| in-county | Bridge -> County | many to 1 | `COUNTY_CODE_003` | 200 of 200 |
| exposed-to | Bridge -> WeatherEvent | many to many, **computed** | county (`CZ_TYPE=C`) and/or distance | county 1,351 events; <=5 km 620 events |
| has-inspection | Bridge -> Inspection | 1 to many | BDEPT + BIN from report | docs agent |
| covered-by | Bridge -> Project | many to many, **curated** | BDEPT parsed from project text | 0 of 26 in the 200 |
| priced-by | RepairType -> CostCatalogItem | many to many, **curated** | hand mapping | no key in data |
| recommended-for | RepairRecommendation -> Bridge/BridgeElement/WorkOrder | many to 1 | generated | n/a |

## Derived Properties and Functions (computed, not stored)
- `is_poor` = `LOWEST_RATING <= 4` (verified against `BRIDGE_CONDITION` on 5,311 of 5,311).
- `inspection_due` = parsed last inspection + `INSPECT_FREQ_MONTHS_091` (119 of 200 past due at Dec 2025; data is a snapshot).
- `rating_trend` per bridge (slope over the history; drop of 2+ points in a year is rare: 33 superstructure events).
- `scour_watch` = scour code 4 or 5, or code 3 or lower, and a Flood/Flash Flood event in county since last inspection.
- `exposure` = ADT x detour km (consequence proxy), `percent_poor_elements`.
- `priority_score` (draft, explainable): condition severity + element CS4 share + traffic x detour + scour flag + overdue inspection + historic/permitting friction. Always shown with its component breakdown.
- `crew_fit(work_order)` = crew skill match + winter rule + capacity before `booked_through`.

## Action types (each requires human sign-off, logs who, when, why, evidence)

| Action | Who signs | Inputs | Preconditions checked by the system | Writes back |
|---|---|---|---|---|
| **Approve repair priority** | District bridge engineer or bridge maintenance engineer | RepairRecommendation, priority score, evidence list | Evidence cites >=1 data source (rating, element, report); provenance not only SIMULATED; no conflicting open project | Priority tier on Bridge; RepairRecommendation status = approved; audit record |
| **Schedule crew** | District maintenance supervisor | WorkOrder, crew, date | Crew `CAN_DO` contains the work; not in `CANNOT_DO`; winter restriction respected (no deck concrete or joint work Dec 1 - Mar 31 for in-house crews); hours <= weekly capacity; before `booked_through` or flagged overbooked | WorkOrder status = Scheduled, crew, date |
| **Post load limit** | Bridge owner's engineer of record (state or town) | Bridge, load rating, proposed limit | Operating rating below legal load or inspection finding; Item 70 and 41 consistency check (Item 41 = P, Item 70 <= 4) | Bridge status P, posting notice draft, `POSTING_EVAL_070` update request (NBI submitted separately) |
| **Close bridge** | Owner's chief engineer or equivalent, with a documented critical finding | Bridge, finding, detour | Critical finding (rating <= 2, scour code <= 2, or inspector recommends); detour known (`DETOUR_KILOS_019`); notification list present | Status K, emergency work order (Emergency shoring), notification draft |
| **Accept inspection** | Program manager or team leader (reviewer role) | Inspection report extraction | Required fields present, ratings within allowed ranges, element quantities sum to totals, signatures; flag SYNTHETIC watermark documents | Inspection status = accepted; update ratings/elements as a proposed change |

Principles: **the AI never executes an Action**; it drafts, cites, and shows the diff. Every Action has an undo, a reason code and an owner. These five come from the hackathon rubric emphasis on human sign-off, auditability and adoptability.

## Governance and provenance
- Every Property carries a `provenance` and, for derived ones, the formula. SIMULATED objects (WorkOrder, Crew, simulated Inspections) render with a visible tag and are excluded from any externally quoted statistic.
- Privacy: no personal data in the tabular files (crews are labels). Inspector names in PDFs need review.
- Statewide scale: the same ontology runs on the 5,311 and 2,310 stretch files with no change.

## Open questions
- Is `Inspection` one object or two (report vs finding)? Findings with recommended actions are the most useful row-level object for an agent.
- Who holds the authority to post a load limit on a town-owned bridge (town vs MassDOT)? The owner mix (133 state, 33 town, 14 city) suggests role by owner.
- Whether `RepairRecommendation` should be an Object type or a proposed-change Action payload (Foundry "proposals").
