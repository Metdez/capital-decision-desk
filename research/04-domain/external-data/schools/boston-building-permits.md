---
title: Analyze Boston approved building permits (and violations, 311)
type: dataset
domain: schools
confidence: MEDIUM
sources: [https://data.boston.gov/dataset/approved-building-permits, https://data.boston.gov/dataset/311-service-requests, https://data.boston.gov/dataset/building-and-property-violations1, ../samples/boston_permits_sample.json]
related: [../README.md, ../top-10.md, ../../../../Grokathon-main/data/schools/DERIVED_school_buildings.csv, ../../../../Grokathon-main/data/schools/SIMULATED_work_orders.csv]
updated: 2026-12-05
---

# Boston permits, violations and 311

**What:** Analyze Boston CKAN with a working SQL endpoint (tested, no key): `https://data.boston.gov/api/3/action/datastore_search_sql?sql=SELECT ... FROM "6ddcd912-32a0-43df-9908-63574f8c7e77" WHERE "address" ILIKE '165 Webster%'`. Permits: 671,356 rows, fields include `address`, `description`, `worktype`, `issued_date`, `declared_valuation`, `total_fees`, `occupancytype`, lat/lon.

- **Match test (street number + first word of street, fuzzy):** **124 of 141** BPS buildings have at least one permit; 3,421 permits in total; the heaviest school has 310. Includes worktype `COB` (City of Boston) entries, e.g. Adams Elementary (165 Webster St) with 2021-2022 permits of 35,000 and 20,000 USD. False positives are possible (same number and street in another neighborhood), so confirm with the permit lat/lon.
- Owner question: **real completed-work history** to check against the SIMULATED work-order and repair backlog (a boiler job that has a permit should not be in the open backlog). Declared valuations give an independent cost sanity check. A keyword search for "boiler" with occupancy "Inst" returned 0 rows, so permit text is thin for mechanical work.
- 311 (`resource ids per year, e.g. 2025 = 9d7c2214-...`) and Building and Property Violations are available the same way; **not joined or tested** against schools. 311 is mostly street-level, so expect low value for building condition.
- **Honest negative:** Assessing data (`property-assessment`) has `HEAT_TYPE`, `AC_TYPE`, `ROOF_COVER` fields but for the 125 `SCHOOL` land-use rows 0 had an `AC_TYPE`, so **there is no public per-school air conditioning or heating dataset in these sources**. HVAC needs the BPS internal data (the SIMULATED systems file stands in).
- Effort 20 min.

## Open questions
- A proper address normalizer (or parcel `GIS_ID` via the Boston Parcels dataset) to remove false positives.
- Whether permits issued by BPS itself are all captured under worktype `COB`.
