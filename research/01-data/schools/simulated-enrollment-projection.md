---
title: SIMULATED_enrollment_projection.csv (10-year school projections)
type: dataset
domain: schools
confidence: MEDIUM
sources: [../../../Grokathon-main/data/schools/SIMULATED_enrollment_projection.csv, ../../../Grokathon-main/data/schools/PUBLIC_enrollment_history.csv]
related: [README.md, public-enrollment-history.md, derived-school-buildings.md, simulated-building-attributes.md]
updated: 2026-12-05
---

# SIMULATED_enrollment_projection.csv

**Provenance: SIMULATED, built from real data.** `METHOD` = "Damped linear trend of real SY2019-2026 enrollment". The baseline (`ACTUAL_SY2026`) is real DESE data; the projections are a simple extrapolation, not a demographic cohort model, and not BPS's own forecast.

- **Grain:** one row = one school, one grade band, one future school year. **Rows:** 1,900. **Columns:** 8. **Primary key:** (`DESE_SCHOOL_CODE`, `GRADE_BAND`, `SCHOOL_YEAR`), unique (verified).
- **Candidate Object type:** `EnrollmentProjection` linked to `School`. Property on `School`: `projectedEnrollment(year)`.

## Columns

| Column | Meaning | Values |
|---|---|---|
| `DESE_SCHOOL_CODE`, `SCHOOL_NAME` | School key (8-digit text) | 105 schools (= all SY2026 DESE school rows, 105/105) |
| `GRADE_BAND` | `PK_5` 780 rows, `G6_8` 810, `G9_12` 310 | A school has 1 to 3 bands: 24 schools 10 rows, 77 schools 20 rows, 4 schools 30 rows |
| `SCHOOL_YEAR` | 2027-2036 | 190 rows per year |
| `PROJECTED_ENROLLMENT` | Headcount in that band | 5-1,596 |
| `ACTUAL_SY2026` | Real SY2026 headcount in that band | **equals the DESE band sum in 190/190 checked rows** (PK-5 = pk + k + g1..g5; 6-8; 9-12) |
| `METHOD`, `SOURCE` | Constants | |

## Profile

District sum of projections by year: 2027 43,797; 2028 43,504; 2029 43,125; 2030 42,836; 2031 42,548; 2032 42,283; 2033 42,085; 2034 41,979; 2035 41,781; **2036 41,719**, against real 2026 of 44,210 across the bands (district total 44,416 including ungraded). The model shows a **decline of about 6% over ten years, damped**, from a real series that fell 14% in the last seven years. Because it is damped, it understates continued decline (and cannot show a closure or a rebound).

## Quirks and traps

- **Coverage:** 105 schools map to DESE, but only **99 map to a master building** (6 are the unlinked SY2026 schools: Mattahunt, Sarah Roberts, Dearborn STEM, Dever, Kenny, Boston Collaborative HS). Buildings with stale codes get no projection.
- Projection is **by school, not by building**. For schools in 2-3 buildings the whole-school number must be allocated to buildings by an owner rule.
- Grade bands lose PK-only and special programs: bands cover PK-12 grades only, and `sp_cnt` (ungraded) is dropped (district real 44,416 vs 44,210).
- **No uncertainty, no cohort feeders, no housing or birth data, no charter or policy shifts** (Boston is in a school-assignment and facilities-plan process; see [docs/README.md](docs/README.md) for the Long-Term Facilities Plan). Say "trend extrapolation" in any user-facing text.
- Rows start 2027; there is no 2026-to-2027 bridge row in this file.

## Joins

`DESE_SCHOOL_CODE = enrollment org_code` (105/105); to master 99/105; comparison against design capacity requires summing bands and then allocating to buildings ([simulated-building-attributes.md](simulated-building-attributes.md)).

## Owner questions it supports

Will this school still be needed in 10 years; is it a candidate for consolidation; do we right-size a replacement; which grade band is shrinking. [owner-questions.md](owner-questions.md) Q6, Q7.

## Open questions

- Does the 10-year horizon match the SOI/feasibility enrollment-projection method MSBA requires (cohort survival, typically)? See [docs/README.md](docs/README.md); the MSBA method is not verified here.
- Which school-to-building allocation does BPS use?
