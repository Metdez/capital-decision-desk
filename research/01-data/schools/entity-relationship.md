---
title: Schools entity-relationship diagram with verified join rates
type: concept
domain: schools
confidence: HIGH
sources: [../../../Grokathon-main/data/schools/README.md, ../../../Grokathon-main/data/schools/schools.sqlite]
related: [README.md, ontology-draft.md, data-traps.md, sqlite.md]
updated: 2026-12-05
---

# Entity-relationship diagram (every join was run)

Every number below comes from actually executing the join against the CSVs (Python `csv` module) or `schools.sqlite`, on 2026-12-05. "141" is the number of rows in `DERIVED_school_buildings.csv`.

```mermaid
erDiagram
    BUILDING ||--|| BUILDBPS_2015 : "BPS-+SMMA_Identifier 141/141"
    BUILDING ||--|| BUILDING_ATTR : "BUILDING_ID 141/141"
    BUILDING ||--|{ BUILDING_SYSTEM : "BUILDING_ID 141/141 x18"
    BUILDING ||--|{ COST_OPTION : "BUILDING_ID 141/141 x4"
    BUILDING ||--|{ WORK_ORDER : "BUILDING_ID 141/141"
    BUILDING }o--o| SCHOOL_ENROLLMENT : "DESE_SCHOOL_CODE 111/141 (sy2026)"
    SCHOOL_ENROLLMENT ||--o{ ENROLLMENT_PROJECTION : "org_code 105/105"
    SCHOOL_ENROLLMENT ||--o| SCHOOL_DIRECTORY : "SCHID 99/100"
    SCHOOL_DIRECTORY ||--|| STATEWIDE_DIRECTORY : "SCHID 100/100"
    SCHOOL_ENROLLMENT ||--|| STATEWIDE_ENROLLMENT : "Boston rows 4363/4363"
    BUILDING }o--o| BERDO_2023 : "BERDO_ADDRESS 118/141 (108 of 160 BERDO rows)"
    BERDO_2023 }o--o{ BERDO_2017_2022 : "tax parcel 122-134 of 143-197"
    BUILDING }o--o{ UTILITY_INVOICE : "street address 113/141 exact, 121/141 loose"
    BUILDING }o--o{ MSBA_PROJECT : "MSBA_ID chars 5-12 = school code, 44/46 Boston rows"
    BUILDING }o--o{ CAPITAL_PROJECT_FY27 : "name 41/51, coords 34/35 BPS rows (fuzzy)"
    CAPITAL_PROJECT_FY27 }o--o{ CAPITAL_PROJECT_HISTORY : "project_number 45/42/31 carried"
    DISTRICT_CONTEXT ||--|| CAPITAL_PROJECT_FY27 : "51 rows, $659,927,256 anchor"
    BUILDING {
        text BUILDING_ID PK
        text DESE_SCHOOL_CODE "stale or wrong for 30"
        text ADDRESS
        real LAT
        real LON
    }
    BUILDBPS_2015 {
        text SMMA_Identifier PK
        text DOE_ID "numeric, zero-pad to 8"
    }
    BUILDING_SYSTEM {
        text BUILDING_ID FK
        text SYSTEM
        int CONDITION_1_TO_5
    }
    COST_OPTION {
        text BUILDING_ID FK
        text OPTION
    }
    WORK_ORDER {
        text WORK_ORDER_ID PK
        text BUILDING_ID FK
    }
    SCHOOL_ENROLLMENT {
        text org_code PK
        int sy PK
    }
    MSBA_PROJECT {
        text MSBA_ID PK
    }
    CAPITAL_PROJECT_FY27 {
        text project_number "not unique per row"
        int OBJECTID PK
    }
    UTILITY_INVOICE {
        int InvoiceID PK
        text StreetAddress
    }
```

## Join register

| # | Join | Left to right | Method | Result | Quality notes |
|---|---|---|---|---|---|
| J1 | Building to attributes | `BUILDING_ID` | exact key | 141/141, 0 orphans | 1:1 |
| J2 | Building to systems | `BUILDING_ID` | exact key | 141/141, exactly 18 rows each | |
| J3 | Building to cost options | `BUILDING_ID` | exact key | 141/141, exactly 4 each | |
| J4 | Building to work orders | `BUILDING_ID` | exact key | 141/141 (1 to 1,262 tickets) | |
| J5 | Building to BuildBPS 2015 | `'BPS-'+SMMA_Identifier` | derived key | 141/141; name, GSF, year built, overall condition all equal | master = BuildBPS subset of columns |
| J6 | BuildBPS `DOE_ID` to master code | `LPAD(DOE_ID,8,'0')` | derived | 137/141 equal | 4 misses = 9-digit codes |
| J7 | Building to DESE enrollment | `DESE_SCHOOL_CODE = org_code`, `sy=2026` | exact key | **111/141** buildings (99 distinct schools); 134 non-null codes; 129 appear in any year; 23 stale; 7 null | 6 current schools have no building |
| J8 | Enrollment to projection | `org_code = DESE_SCHOOL_CODE` | exact key | 105/105 | projection to building 99/105 |
| J9 | Enrollment to directory | `org_code = SCHID` | exact key | 99/100 | directory to building 94/100 |
| J10 | Boston directory to statewide | `SCHID` | exact key | 100/100 | |
| J11 | Boston to statewide enrollment | org rows | filter `dist_code=00350000` | 4,363 = 4,363 | identical |
| J12 | Building to BERDO 2023 | `BERDO_ADDRESS` lower-case equality | provided in master | 118/141 buildings have an address; 118/118 found; 108 of 160 BERDO rows used; 13 are "nearby number" matches; 9 BERDO addresses shared by 2-3 buildings | area differs >25% for 20 of 118 |
| J13 | BERDO 2023 to other years | 10-digit tax parcel | derived | 2017 123/143; 2020 122/147; 2021 131/162; 2022 134/197 | address matching only 49-82 |
| J14 | Building to utility invoices | normalised street address | fuzzy | 113/141 exact, 121/141 loose; 44 of 162 invoice addresses match no building | 7,003 invoices have `SiteName=Unknown` |
| J15 | MSBA list to building | `SUBSTR(MSBA_ID,5,8) = DESE_SCHOOL_CODE`, Boston rows | derived | 44/46 Boston rows; 38 distinct buildings; 48 joined rows | misses: Dever, Kenny |
| J16 | BPS capital project (FY27) to building | school name in title or location | fuzzy | 41/51 rows name a building; 34 of 35 rows with coordinates are within 150 m of one | `facility_id` is 100% null; no key |
| J17 | Capital plan years | `project_number` | exact key | FY24 to FY25 45; FY25 to FY26 42; FY26 to FY27 31; all four 14 | FY24 needs `Project_Name` for 29 rows |
| J18 | District context to capital plan | filter | exact | 51 BPS rows, $659,927,256 = JSON anchor | 39 projects, $579.2M deduplicated |
| J19 | Systems to BuildBPS 2015 columns | `SYSTEM` name to `SMMA_FA_*` column | by convention | roof, windows, boilers, ventilation, sprinklers, accessibility, electrical, plumbing map 1:1 | no key; cooling, controls, elevator have no 2015 source |
| J20 | Master `ENROLLMENT_SY2026` to DESE total | code | equal | 111/111 equal | summing over buildings double counts (47,703 vs 41,711 distinct) |
| J21 | Utility invoices to BERDO 2023 totals | via building | derived | electric ratio median 1.27 (33/89 within 20%); gas 1.70 (13/93) | weak; do not reconcile as equal |

## Keys to normalise before any join

- `BUILDING_ID` (text, suffix letters) and all DESE codes: keep as **text, 8 digits**.
- `project_number` for capital projects; `MSBA_ID` embeds year and school code.
- A `School` Object keyed by DESE code, and a `Building` Object keyed by `BUILDING_ID`, with a many-to-many link (11 DESE codes cover 2-3 buildings; buildings 022A/B/C and 096A/B share names). See [ontology-draft.md](ontology-draft.md).

## Not joinable (no key)

Work orders to systems; capital project to building (fuzzy only); utility invoice to BERDO (via building only); simulated FCA PDFs and meeting minutes to buildings ([docs/README.md](docs/README.md), by name).

## Open questions

- Who can confirm the DESE-code crosswalk for the 23 stale rows (BPS Facilities or DESE)?
- Is there a parcel id for each building (would make J12/J13/J14 deterministic)? Tax parcel appears only on the BERDO side.
