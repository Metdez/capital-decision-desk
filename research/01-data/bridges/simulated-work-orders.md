---
title: SIMULATED_work_orders.csv (maintenance work orders)
type: dataset
domain: bridges
confidence: MEDIUM
sources: [../../../Grokathon-main/data/bridges/SIMULATED_work_orders.csv, ../../../Grokathon-main/data/bridges/SIMULATED_crews_calendar.csv]
related: [simulated-crews-calendar.md, derived-bridges.md, derived-unit-costs.md, public-storm-events.md, entity-relationship.md, owner-questions.md, README.md]
updated: 2026-12-05
---

# SIMULATED_work_orders.csv

**Provenance: SIMULATED.** Synthetic stand-in for MassDOT district maintenance work orders. **Never present findings from this file as real conditions of real bridges.** All rows carry `SOURCE = SIMULATED`. File: [SIMULATED_work_orders.csv](../../../Grokathon-main/data/bridges/SIMULATED_work_orders.csv).

- **Grain:** one work order. **Rows:** 3,043. **Primary key:** `WORK_ORDER_ID` (unique, `WO-B-######`). **Columns (13).**
- **Span:** opened 2021-12-01 to 2026-11-29 (about 5 years; 50 in Dec 2021, then 546-628 per year); closed up to 2026-12-03.

## Columns
| Column | Meaning | Values |
|---|---|---|
| `WORK_ORDER_ID` | Identifier | unique |
| `STRUCTURE_NUMBER_008` | FK to `Bridge` | 199 distinct bridges, **all 3,043 rows match** `DERIVED_bridges` (one bridge, `N05013066MUNNBI` in New Ashford, has none). 1-37 orders per bridge, mean 15.3 |
| `BDEPT` | Bridge department number | equals chars 1-6 of the structure number on 3,043 of 3,043; 180 distinct |
| `TOWN` | Town | agrees with the bridge table on every row |
| `DATE_OPENED`, `DATE_CLOSED` | ISO dates | `DATE_CLOSED` blank on the 259 not-closed orders |
| `WORK_TYPE` | 13 maintenance task types | see table |
| `CATEGORY` | Routine 1,689, Repair 892, Preventive 396, Emergency 66 | |
| `CREW` | Assigned crew | 8 values (D6-BRG1/2/3, D6-CONTRACTOR, D1-BRG1/2/3, D1-CONTRACTOR) |
| `EST_HOURS`, `ACTUAL_HOURS` | Hours | est 3-40 (mean 8.3); actual blank on the 259 open |
| `STATUS` | Closed 2,784; Scheduled 93; Deferred - winter 89; Open 77 | |
| `SOURCE` | always SIMULATED | |

Work types (count, category, mean estimated hours): Clean deck drains and scuppers 663 (Routine, 4); Sweep deck and remove debris at joints 540 (Routine, 5); Patch potholes on bridge deck 395 (Repair, 8); Remove graffiti 206 (Routine, 3); Reseal deck joint 176 (Repair, 16); Repair guardrail / bridge railing after collision 169 (Repair, 12); Remove debris at piers / upstream face 168 (Routine, 8); Seal deck cracks 156 (Preventive, 12); Install / replace signs 152 (Repair, 4); Clean and lubricate bearings 120 (Preventive, 10); Spot-paint corroded steel 120 (Preventive, 24); Clear vegetation from abutments and wingwalls 112 (Routine, 6); Emergency shoring / temporary repair 66 (Emergency, 40).

## Computed facts
- Actual/estimated hours ratio across closed orders: **1.10** (crews run 10% over estimate). Mean time to close 18.8 days, maximum 90.
- Orders per bridge by condition: Poor 21.3 orders per bridge (830 orders, 39 bridges), Fair 15.6, Good 9.9. Emergency orders: Poor 18, Fair 35, Good 13. So poor bridges attract more work, which is the only condition signal in this file.
- **Orders on closed bridges:** 96 orders on the 6 bridges with Item 41 status K (closed). Orders on posted (P) bridges: 246.
- Open-ish backlog (Scheduled + Open + Deferred - winter): 259 orders, about 2,118 estimated hours: District 6 (Boston) about 1,710 hours, District 1 (Western) 408. In 2025, District 6 opened about 85 estimated hours per week, District 1 about 20.
- **Seasonality trap:** `Deferred - winter` orders were opened mostly in Sep-Nov (52 of 89); but 31 non-contractor crew orders for "Reseal deck joint" were **closed in Dec-Mar**, which the crew calendar says in-house crews cannot do (no joint work Dec 1 - Mar 31). Either the simulation breaks its own rule or the closing date is administrative. See [simulated-crews-calendar.md](simulated-crews-calendar.md).
- **Orphan crew:** `D1-BRG3` has 127 orders but **does not exist in the crew calendar** (only D1-BRG1, D1-BRG2, D1-CONTRACTOR). Crews map to districts consistently with `CLUSTER` (D6 only on Greater Boston, D1 only on Western MA; 0 violations).
- Storm response: orders do not cluster after floods (see [public-storm-events.md](public-storm-events.md)).

## Joins
`STRUCTURE_NUMBER_008` to `Bridge` (many-to-one, verified). `CREW` to calendar: 2,916 of 3,043 rows (7 of 8 crew names; 127 orphaned). No link to elements, inspection findings or costs.

## Owner questions
Which bridges have the most open and deferred work; how backlogged is each crew; which poor bridges have had no preventive work; are repairs recurring on the same bridge; planned vs actual hours for scheduling. See [owner-questions.md](owner-questions.md).

## Candidate object type
`WorkOrder` (key `WORK_ORDER_ID`), Link `WorkOrder -> Bridge`, `WorkOrder -> Crew`; Action `Schedule crew` creates or updates a WorkOrder.

## Open questions
- Real MassDOT work orders live in internal asset-management systems; field names and statuses will differ.
- No cost field: unit cost per work order must come from hours x rate plus materials ([derived-unit-costs.md](derived-unit-costs.md)).
- Whether `Closed` orders on closed (K) bridges are consistent (work needed to reopen?) is not modelled.
