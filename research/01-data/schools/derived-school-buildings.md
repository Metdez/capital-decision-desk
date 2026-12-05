---
title: DERIVED_school_buildings.csv (master building table)
type: dataset
domain: schools
confidence: HIGH
sources: [../../../Grokathon-main/data/schools/DERIVED_school_buildings.csv, ../../../Grokathon-main/data/schools/DATA_DICTIONARY.md, ../../../Grokathon-main/data/schools/SOURCES.csv]
related: [README.md, entity-relationship.md, public-schools-buildbps-2015-16.md, simulated-building-attributes.md, data-traps.md]
updated: 2026-12-05
---

# DERIVED_school_buildings.csv

**Provenance: DERIVED.** Organizers joined real BuildBPS 2015-16, real BERDO 2023 and real DESE SY2026. Every value is real, but the joins (especially DESE code and BERDO address) are heuristic and some are wrong (see Quirks). File: [DERIVED_school_buildings.csv](../../../Grokathon-main/data/schools/DERIVED_school_buildings.csv).

- **Grain:** one row = one BPS *building record* (a campus or a leased annex can be its own row). Not one row per school.
- **Rows:** 141. **Columns:** 33. **Primary key:** `BUILDING_ID` (unique, 141/141; format `BPS-` + BuildBPS `SMMA_Identifier`; 20 ids carry a letter suffix such as `BPS-045A`, `BPS-022C`, so keep it a string).
- **Candidate Object type:** `Building` (the hub object; `School` is a separate Object type keyed by DESE code, see [ontology-draft.md](ontology-draft.md)).

## Columns, grouped

| Group | Column | Plain English | Nulls / range |
|---|---|---|---|
| Identity | `BUILDING_ID` | Hackathon building key | 0 null |
| | `SCHOOL_NAME_BUILDBPS` | 2015-16 school name, "Last, First Type" style; 16 names end in `*` (shared campus) | 0 null |
| | `TYPOLOGY` | Elementary School 48, K-8 37, High School 35, Special 8, Middle School 7, Early Learning 6 | 0 null |
| | `GRADES_2015` | Grades offered, text like `K1-5` | 7 null |
| | `PROPERTY_STATUS_2015` | Owned 127, Closed 5, Leased 5, In Construction 3, Part Leased 1 | 0 null |
| Location | `ADDRESS`, `NEIGHBORHOOD` (20 values; Dorchester 27, Roxbury 18, Jamaica Plain 14, East Boston 11) | free text address with city and ZIP | 137 distinct addresses of 141 |
| | `LAT`, `LON` | point | 0 null; `BPS-022C` has LON `+71.07` (sign error, see below) |
| Physical | `YEAR_BUILT` | 1872-2020, median age about 94.5 years in 2026 | 5 null |
| | `MSBA_YEAR_RENOVATED` | last MSBA-funded renovation, 1950-2016 | 110 null (BuildBPS wrote `N/A`) |
| | `ERA` | 1900-1939 (75), 1960-1984 (33), 1985-Present (11), -1899 (10), 1940-1959 (9) | 3 null |
| | `TOTAL_GSF` | gross square feet, 8,930-671,701 (mean 81k) | 2 null (`BPS-024`, `BPS-022B`) |
| | `SITE_ACRES` | 0.12-44.5 | 3 null |
| 2015 condition (real) | `OVERALL_BUILDING_CONDITION_2015` | Fair 59, Good 57, Excellent 12, Not Assessed 10, Poor 3 | 0 null |
| | `OVERALL_SITE_CONDITION_2015` | Fair 72, Good 43, Poor 12, Not Assessed 10, Excellent 4 | |
| | `BUILDING_SUITABILITY_2015` | Yes 125, No 5 | 11 null |
| | `EDUCATIONAL_ENVIRONMENT_OVERALL_2015` | Poor 87, Fair 33, Not Assessed 14, Deficient 4, Good 3 | |
| Enrollment | `ENROLLMENT_2015` | BuildBPS DOE total, 0-2,439 | 0 null |
| | `DESE_SCHOOL_CODE` | 8-digit DESE org code (text, leading zeros) | 7 null, 4 nine-digit values, 23 stale (see below) |
| | `DESE_SCHOOL_NAME_SY2026`, `ENROLLMENT_SY2026`, `LOW_INCOME_PCT_SY2026` | SY2026 school name, headcount (27-2,382), low-income share (0.194-0.927) | 30 null each |
| Energy (BERDO 2023) | `BERDO_ADDRESS`, `BERDO_LINK_METHOD` | matched BERDO row; `exact address` 105, `same street, nearby number` 13, blank 23 | 23 null |
| | `BERDO_GROSS_FLOOR_AREA_SF_2023` | BERDO-reported area, 13,011-1,091,720 | 23 null |
| | `SITE_EUI_KBTU_SF_2023` | site energy use intensity, 38.4-147.6 (mean 77.7) | 23 null |
| | `ENERGY_STAR_SCORE_2023` | 8-97 | 25 null |
| | `GAS_KBTU_2023`, `ELECTRICITY_KBTU_2023` | annual use | 24 / 29 null |
| | `FUEL_OIL_2_KBTU_2023`, `STEAM_KBTU_2023` | **100% null** (columns carry no data even though some BPS sites burn #2 oil) | 141 null |
| | `GHG_MTCO2E_2023` | **mislabelled unit**, see below | 24 null |

## Quirks and traps (all measured)

1. **`GHG_MTCO2E_2023` is not metric tons.** Median value divided by `BERDO_GROSS_FLOOR_AREA_SF_2023` is 4.33, which matches the BERDO kgCO2e per sq ft intensity range (BERDO 2017-2021 files report 3-4 kgCO2/sf and tons of 300-400 per building). Example: Adams, 41,336 sf, shows 178,702. Treat as **kg CO2e**; divide by 1,000 for tonnes. (Unit inferred from the ratio, not from a BERDO data dictionary; flag as inference.)
2. **`DESE_SCHOOL_CODE` is wrong or stale for 30 of 141 buildings.** (7 null + 23 absent; the 4 nine-digit codes are counted inside the 23, per [council verification](../../06-council/verification.md).) 7 null (closed or leased annexes). 4 have 9 digits (`004110305`, `004070405`, `004520505`, `004520504`; should be 8 digits `04110305` etc.: charter and Horace Mann codes padded one zero too many). 23 point to codes absent from SY2026 DESE, some because the school closed or was renamed (Edwards, Irving, Mission Hill), some because the code is simply wrong: `BPS-069` Dever has `00075892` (BuildBPS `DOE_ID` 75892) but the SY2026 Dever code is `00350268`; `BPS-003` Mattahunt has legacy `00350226` while SY2026 Mattahunt is `00350016`. 6 SY2026 schools therefore link to no building: Mattahunt, Sarah Roberts, Dearborn STEM, Dever, Kenny, Boston Collaborative HS.
3. **Enrollment double counts.** 11 DESE codes are shared by 2-3 buildings (e.g. `00350363` Melvin H. King South End Academy on `BPS-097`, `-125`, `-131`). Summing `ENROLLMENT_SY2026` over rows gives 47,703; summing distinct schools gives 41,711; DESE district total is 44,416. Never `SUM()` enrollment across building rows without de-duplicating on `DESE_SCHOOL_CODE`.
4. **Longitude sign error.** `BPS-022C` (Snowden at Copley, Leased 2) has `LON = 71.074564` (should be negative). The same error is in the raw BuildBPS file. Plotting puts it in Asia.
5. **BERDO link is address-based and shared.** 9 BERDO addresses link to 2-3 buildings (`50 School St.` x3). BERDO area vs `TOTAL_GSF`: median ratio 1.00, but 20 of 118 differ by more than 25% and one is 12.5x (campus-level BERDO report on one building). Energy per sq ft is therefore unreliable on shared campuses.
6. **Five buildings have null `YEAR_BUILT`** (`BPS-038`, `-010`, `-022B`, `-022C`, `-096B`); [SIMULATED_building_attributes](simulated-building-attributes.md) flags exactly these five as `YEAR_BUILT_IS_SIMULATED=True`, but no replacement year appears in this file.
7. **Closed and not-assessed rows are in the denominator.** 10 buildings have `Not Assessed` 2015 condition (8 high schools, 2 K-8); 5 are `Closed`. Filter before ranking.
8. In `schools.sqlite` every column is TEXT, so cast numerics ([sqlite.md](sqlite.md)).

## Joins (all verified in [entity-relationship.md](entity-relationship.md))

- `BUILDING_ID` to the four simulated building files: 141/141 each, zero orphans.
- `BUILDING_ID` = `'BPS-' || SMMA_Identifier` to [PUBLIC_schools_buildbps_2015-16](public-schools-buildbps-2015-16.md): 141/141; name, GSF, year built and condition equal in all 141.
- `DESE_SCHOOL_CODE` to enrollment `org_code` (sy=2026): 111/141 buildings (99 distinct schools).
- `DESE_SCHOOL_CODE` to MSBA project list via `MSBA_ID[5:12]`: 44 of 46 Boston MSBA rows (38 buildings).
- No key to the capital plan (`facility_id` is 100% null); link by name or coordinates.

## Owner questions it supports

Oldest or biggest buildings, 2015 condition vs today, who is in each building and how poor the families are, energy intensity ranking, which buildings to bundle. See [owner-questions.md](owner-questions.md) Q1, Q4, Q8, Q11.

## Open questions

- Which DESE code is authoritative for the 23 stale rows (who maintains the crosswalk)?
- Confirm the GHG unit against the BERDO 2023 data dictionary (not in the pack).
- Should campus splits (`022A/B/C`, `096A/B`, `110A/B`) be one Building or several?
