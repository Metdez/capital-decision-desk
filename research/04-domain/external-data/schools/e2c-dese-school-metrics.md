---
title: DESE Education-to-Career (E2C) Hub per-school datasets
type: dataset
domain: schools
confidence: HIGH
sources: [https://educationtocareer.data.mass.gov, https://api.us.socrata.com/api/catalog/v1?domains=educationtocareer.data.mass.gov, ../samples/e2c_attendance_sample.json, ../samples/e2c_accountability_sample.json]
related: [../README.md, ../top-10.md, ../../../../Grokathon-main/data/schools/DERIVED_school_buildings.csv, ../../../../Grokathon-main/data/schools/PUBLIC_enrollment_history.csv]
updated: 2026-12-05
---

# DESE E2C Hub: more per-school tables

The hackathon already uses E2C dataset `t8td-gens` (enrollment). The same Socrata hub has **102 datasets**, all keyed by the same `org_code` = `DESE_SCHOOL_CODE`. API: `https://educationtocareer.data.mass.gov/resource/<id>.json?$where=org_code='00350302'` (SoQL). **Tested, no key** (an app token is advisable for heavy use; rate limits not hit).

| Dataset id | What | Match to the 122 BPS buildings that have a DESE code (Boston district rows) |
|---|---|---|
| `ak6h-9k7x` Student Attendance | attendance rate, chronic absence (10%/20%), by period | **99 / 122** (SY2026) |
| `ppbc-i8t9` Accountability classification | "requiring assistance" tier, percentile | **104 / 122** |
| `i5up-aez6` School Expenditures by category (per-school indicators) | demographics, spending indicators | **111 / 122** |
| `35yv-uxv5` Class Size | average class size, number of classes, student count, % EL / low income / SWD | **116 / 122** |
| `rg9w-dkpg` PK and K Enrollment | PK/K counts, full-day share | 82 / 122 |
| `i9w6-niyt` MCAS Achievement | scores by group | 92 / 122 (SY2025) |
| `5jqj-jcbt` Student Mobility | churn | 116 / 122 |

(19 of the 141 buildings have no DESE code in the master table, so 122 is the ceiling. Unmatched codes are mostly closed, merged or special programs; not individually checked.)

- **Owner questions strengthened:** which school to fund first when two buildings are tied on condition (add chronic absence, accountability tier, English-learner share as equity signals, matching the School Committee priorities in `SIMULATED_district_context.json`); is a low-enrollment school really under-used (class size x classes vs design capacity); K and PK counts as the leading edge of enrollment.
- Example row (Adams Elementary, SY2026): attendance 0.93, chronic absence (10+ percent missed) 27.2%, accountability "Not requiring assistance or intervention", percentile 26.
- **Caveat:** the SY2026 attendance row is "End of Year" and "March" periods; filter `attend_period` and `stu_grp='All Students'`. SY2026 data in a 2026-12-05 hackathon is as published in the hub, taken at face value.
- Effort: 20 min (one pull per dataset, pivot, join on `org_code`).

## Open questions
- Which of the 19 buildings without a DESE code could be mapped by name to merged schools.
- Whether to use SY2025 for MCAS because SY2026 is partial.
