---
title: Bridges entity-relationship diagram (every join tested)
type: concept
domain: bridges
confidence: HIGH
sources: [../../../Grokathon-main/data/bridges/bridges.sqlite, ../../../Grokathon-main/data/bridges/README.md]
related: [README.md, ontology-draft.md, sqlite.md, derived-bridges.md, derived-rating-history.md, derived-elements.md, simulated-work-orders.md, simulated-crews-calendar.md, public-storm-events.md, derived-unit-costs.md, derived-projects.md, stretch-nbi-full-2025.md, stretch-elements-full-2025.md]
updated: 2026-12-05
---

# Entity-relationship diagram

Every edge below was **executed** on the data (Python csv + SQLite, 2026-12-05). Match rate = fraction of child rows (or entities) whose key found a parent. Edges drawn dotted are inferred or partial links.

```mermaid
erDiagram
    BRIDGE ||--o{ RATING_HISTORY : "CURRENT_STRUCTURE_NUMBER_008"
    BRIDGE ||--o{ ELEMENT : "STRUCTURE_NUMBER_008 (NHS only)"
    BRIDGE ||--o{ WORK_ORDER : "STRUCTURE_NUMBER_008"
    CREW ||--o{ WORK_ORDER : "CREW"
    BRIDGE ||--|| NBI_STATEWIDE : "STRUCTURE_NUMBER_008"
    NBI_STATEWIDE ||--o{ ELEMENT_STATEWIDE : "STRUCNUM"
    ELEMENT_STATEWIDE ||--|| ELEMENT : "STRUCNUM+EN+EPN (subset)"
    COUNTY }o--o{ WEATHER_EVENT : "COUNTY_CODE_003 = CZ_FIPS where CZ_TYPE=C"
    BRIDGE }o--|| COUNTY : "COUNTY_CODE_003"
    BRIDGE }o..o{ WEATHER_EVENT : "lat/long distance (county rows only)"
    PROJECT }o..o{ NBI_STATEWIDE : "BDEPT parsed from description"
    BID_ITEM_PRICE }o..o| PROJECT : "project_id (no match)"
    BRIDGE {
        text STRUCTURE_NUMBER_008 PK
        text TOWN
        text COUNTY_CODE_003
        text CLUSTER
        text BRIDGE_CONDITION
    }
    RATING_HISTORY {
        text CURRENT_STRUCTURE_NUMBER_008 FK
        text NBI_YEAR
    }
    ELEMENT {
        text STRUCTURE_NUMBER_008 FK
        text ELEMENT_NO
        text PARENT_ELEMENT_NO
    }
    WORK_ORDER {
        text WORK_ORDER_ID PK
        text STRUCTURE_NUMBER_008 FK
        text CREW FK
    }
    CREW {
        text CREW PK
    }
    WEATHER_EVENT {
        text EVENT_ID PK
        text CZ_TYPE
        text CZ_FIPS
    }
    PROJECT {
        text project_id
    }
    BID_ITEM_PRICE {
        text project_id
        text item_no
    }
```

## Verified joins with match rates

| # | Join | Result | Verdict |
|---|---|---|---|
| 1 | `DERIVED_rating_history.CURRENT_STRUCTURE_NUMBER_008` -> `DERIVED_bridges.STRUCTURE_NUMBER_008` | 4,814 of 4,814 rows; 200 of 200 bridges have history | **Clean.** (Using `STRUCTURE_NUMBER_008` of the history file instead matches only 3,465 of 4,814 rows: 0 of 546 pre-2001, 456 of 1,254 in 2001-2009, 3,009 of 3,014 from 2010.) |
| 2 | `DERIVED_elements.STRUCTURE_NUMBER_008` -> bridges | 1,278 of 1,278 rows; 104 bridges = exactly the 104 with `HIGHWAY_SYSTEM_104 = 1`; 96 bridges have no elements | **Clean, partial coverage.** Dedup key is (bridge, element, parent): bridge + element alone duplicates 70 groups |
| 3 | `SIMULATED_work_orders.STRUCTURE_NUMBER_008` -> bridges | 3,043 of 3,043 rows; 199 of 200 bridges have work orders | **Clean** |
| 4 | `SIMULATED_work_orders.BDEPT` = chars 1-6 of structure number, written `B-16-250` | 3,043 of 3,043 | **Clean**, and `TOWN` equal on 3,043 of 3,043 |
| 5 | `SIMULATED_work_orders.CREW` -> `SIMULATED_crews_calendar.CREW` | 2,916 of 3,043 rows (95.8%); 7 of 8 crews. `D1-BRG3` (127 rows) is missing from the calendar | **Broken**: orphan crew |
| 6 | `DERIVED_bridges` -> stretch NBI on `STRUCTURE_NUMBER_008` | 200 of 200; field values identical. Statewide key is not unique (`N100108PDDOTNBI` twice) | **Clean for the 200**; key trap statewide |
| 7 | stretch elements `STRUCNUM` -> stretch NBI | 2,307 of 2,310 bridges (3 orphans: `L18016BL8DOTTMP`, `L1901380VDOTNBI`, `W32013BBUDOT634`) | Mostly clean |
| 8 | `DERIVED_elements` vs stretch elements on (`STRUCNUM`, `EN`, `EPN`) | 1,278 of 1,278 rows identical on all quantities | **Clean** |
| 9 | Storm county: `PUBLIC_storm_events` where `CZ_TYPE='C'`, `CZ_FIPS` = `int(COUNTY_CODE_003)` | 200 of 200 bridges have at least one county; 1,351 county events in the 4 bridge counties | **Works only if `CZ_TYPE='C'` is filtered.** Without it 1,889 rows (538 false) |
| 10 | Storm zones: `CZ_TYPE='Z'` with county word in `CZ_NAME` | +1,143 zone events (total 2,494 of 6,992) | **Inferred crosswalk** (dotted in diagram) |
| 11 | Storm point: haversine, bridge lat/long decoded from DDMMSSss | 620 events within 5 km, 957 within 10 km of any bridge (3,615 events have coordinates) | **Partial**, coordinates only for county rows |
| 12 | Storm date to work order `DATE_OPENED` within 7 days, same county, flood or flash flood | 3 of 66 Emergency, 29 of 892 Repair | **No causal link** in the simulated data |
| 13 | `DERIVED_projects` description BDEPT -> NBI | 26 bridge projects name a BDEPT; 26 of 26 exist in stretch NBI; **0 of 26 are among the 200** | **Links to statewide only** |
| 14 | `DERIVED_unit_costs.project_id` -> `DERIVED_projects.project_id` | 0 of 3 contracts | **No link** (different programs: design-bid-build vs design-build) |
| 15 | `DERIVED_unit_costs` -> bridge | no key; bridge numbers (D-06-001, R-05-015, B-10-001, B-10-018) are in descriptions; none of the 200 | **No link** |
| 16 | Inspection reports (docs/) -> bridge via BDEPT + BIN | covered by the docs agent ([docs README](docs/README.md)); README says A-13-025 + BIN 0FJ = chars 1-6 + 7-9 | not tested here |

## Reading the diagram
- The hub is `Bridge`; rating history, work orders and elements hang off it with clean keys. Weather connects through geography, not a key. Costs and projects connect to repair actions only through curated mappings.
- For a Palantir-style ontology, links 1-5 are **Link types backed by foreign keys**; 9-11 are **derived Link types** (computed); 13-15 are **curated or absent**.

## Open questions
- Reports (docs) join was not executed here; it should be added once the docs agent confirms BDEPT/BIN extraction rate.
- Whether the orphan `D1-BRG3` crew is meant to be a data trap or a data bug.
