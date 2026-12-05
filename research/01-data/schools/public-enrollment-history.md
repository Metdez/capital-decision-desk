---
title: PUBLIC_enrollment_history.csv (DESE enrollment, Boston, 1992-2026)
type: dataset
domain: schools
confidence: HIGH
sources: [../../../Grokathon-main/data/schools/PUBLIC_enrollment_history.csv, https://educationtocareer.data.mass.gov/d/t8td-gens]
related: [README.md, derived-school-buildings.md, simulated-enrollment-projection.md, statewide.md, data-traps.md]
updated: 2026-12-05
---

# PUBLIC_enrollment_history.csv

**Provenance: PUBLIC.** DESE "Enrollment by Grade, Race/Ethnicity, Gender, and Selected Populations" (E2C Hub dataset `t8td-gens`), filtered to Boston district `00350000`. Downloaded 2026-12-03.

- **Grain:** one row = one organization (a school, or the whole district) in one school year. `sy=2026` means school year 2025-26.
- **Rows:** 4,363 (4,328 `School` + 35 `District`). **Columns:** 44. **Primary key:** (`org_code`, `sy`), unique. 178 distinct orgs, 35 years (1992-2026).
- **Candidate Object types:** `School` (org identity, from `org_code`) and `EnrollmentRecord` (one per school-year; time series).

## Columns, grouped

| Group | Columns | Meaning |
|---|---|---|
| Key | `sy`, `dist_code`, `dist_name`, `org_code` (8 digits, text), `org_name`, `org_type` | `org_type` = School or District; `org_code=00350000` is the district roll-up |
| Headcount | `total_cnt`, `pk_cnt`, `k_cnt`, `g1_cnt` ... `g12_cnt`, `sp_cnt` | Total and per grade; `sp_cnt` = special/ungraded (1,385 null) |
| Race and sex shares | `aian_pct`, `as_pct`, `baa_pct`, `hl_pct`, `mnhl_pct`, `nhpi_pct`, `wh_pct`, `nb_pct`, `fe_pct`, `ma_pct` | Fractions 0-1. `nb_pct` mostly null (3,462), `mnhl_pct`/`nhpi_pct` null in 1,803 rows (presumably years before the category existed, not checked) |
| Need groups | `el_cnt/pct` English learners, `flne_cnt/pct` first language not English, `swd_cnt/pct` students with disabilities, `li_cnt/pct` low income (the pre-2015 measure), `ecd_cnt/pct` economically disadvantaged (newer measure), `hn_cnt/pct` high needs | `li_*` null 852; `ecd_*` null 3,533 (only recent years); `hn_*` null 2,745 |

## Profile

- District total: 62,950 (2000), 55,371 (2010), 51,433 (2019), 46,001 (2023), **44,416 (2026)**; about -29% since 2000, -14% since 2019.
- Schools reporting per year rose to 145 in 2002 then fell to **105 in 2026** (closures and mergers). Of the 104 schools present in both 2019 and 2026, 20 lost more than 20% of enrollment.
- District row equals the sum of school rows for 2000, 2010, 2019, 2026 (verified).
- `total_cnt` null for 238 rows: 1992 and 1993 are entirely null (118 rows each), plus one each in 2004 and 2012. Use sy >= 1994.

## Quirks and traps

- **`org_code` changes when a school is renamed, merged or reopened.** Of the 141 master buildings, 129 have a code that appears in some year; 23 are absent from 2026 (e.g. `00350226` Mattahunt last appears 2017, now `00350016`). Time series for a building can therefore break; chain through name and address.
- Codes are 8-digit text with leading zeros. Reading as integer loses them and breaks every join.
- Charter and Horace Mann schools use `0411...`, `0407...` style codes (8 digits); the master table pads some of these to 9 ([derived-school-buildings.md](derived-school-buildings.md)).
- Percent columns are 0-1 fractions, not 0-100.
- `li_pct` and `ecd_pct` are different definitions across eras; do not splice them into one series without a note.

## Joins

- `org_code = DERIVED_school_buildings.DESE_SCHOOL_CODE` (sy=2026): 111/141 building rows, 99 distinct schools, 6 SY2026 schools unlinked.
- `org_code = SIMULATED_enrollment_projection.DESE_SCHOOL_CODE`: 105/105.
- `org_code = PUBLIC_schools_directory.SCHID`: 99/100 directory rows are in sy=2026.
- Subset of [statewide enrollment](statewide.md): Boston rows are identical, 4,363 = 4,363.

## Owner questions it supports

How fast is the district shrinking and where; which schools are below a viable size; equity (low-income and English-learner share by school); which grade bands are leaving. [owner-questions.md](owner-questions.md) Q6, Q7, Q12.

## Open questions

- Which schools merged into which (needed to stitch time series)? DESE publishes no succession table in the pack.
- Are SY2026 numbers October 1 headcounts or final? (not stated in the file)
