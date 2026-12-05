---
title: PUBLIC_schools_directory.csv (MassGIS Boston schools)
type: dataset
domain: schools
confidence: HIGH
sources: [../../../Grokathon-main/data/schools/PUBLIC_schools_directory.csv, https://www.mass.gov/info-details/massgis-data-massachusetts-schools-pre-k-through-high-school]
related: [README.md, statewide.md, derived-school-buildings.md]
updated: 2026-12-05
---

# PUBLIC_schools_directory.csv

**Provenance: PUBLIC.** MassGIS "Massachusetts Schools (Pre-K through High School)", filtered to Boston district `00350000`. Downloaded 2026-12-03. A small lookup; the master table already carries everything it holds except phone and grade list.

- **Grain:** one row = one school (organization), geocoded. **Rows:** 100. **Columns:** 16. **Primary key:** `SCHID` (8-digit DESE school code, text; unique).
- **Candidate Object type:** `School` (identity and contact), key `SCHID`.

## Columns

| Group | Columns | Notes |
|---|---|---|
| Key | `SCHID` | Matches `org_code` in enrollment |
| Identity | `NAME`, `ADDRESS`, `TOWN_MAIL` (neighborhood: Dorchester 22, Roxbury 15, Boston 12, East Boston 11), `TOWN` (always BOSTON), `ZIPCODE` (22 values; leading zero lost in some tools), `PHONE` (99 distinct; one number shared by 2 schools), `GRADES` (comma list `PK,K,01,...`), `TYPE` (ELE 72, SEC 26, MID 2), `TYPE_DESC`, `DIST_NAME`, `DIST_CODE`, `MA_ADDR_ID` (state address id), `TYPE_DESC2` (100% null) | |
| Geo | `LAT`, `LON` | Both populated, no sign errors |

## Quirks

- 100 schools versus 105 DESE SY2026 school rows: 99 of the 100 directory codes are in DESE SY2026, so about 6 DESE schools have no directory row (not identified here).
- Only 94 of 100 `SCHID`s equal a master `DESE_SCHOOL_CODE`. The 6 that do not are Kenny Elementary, Dearborn STEM Academy, Boston Collaborative HS, Mattahunt Elementary, Sarah Roberts Elementary and Frederick Elementary: current schools whose code is on no master building (stale or missing code on the matching building) ([derived-school-buildings.md](derived-school-buildings.md)).
- MassGIS lists the school organization at one address; the master table lists buildings. Schools on two buildings appear once here.
- `TYPE=MID` only 2: most middle grades are in K-8s (`TYPE=ELE` with grades to 08).

## Joins

`SCHID = org_code` (enrollment): 99/100. `SCHID = DESE_SCHOOL_CODE`: 94/100. Superset: [statewide directory](statewide.md) (all 100 Boston rows present).

## Owner questions it supports

Contact and grade-span lookup, an independent coordinate check on the building file, and a clean School key list. [owner-questions.md](owner-questions.md) Q4.

## Open questions

- MassGIS release date for the layer is not recorded in `SOURCES.csv`.
