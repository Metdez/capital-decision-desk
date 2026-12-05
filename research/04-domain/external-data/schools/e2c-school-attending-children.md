---
title: DESE "School Attending Children" (where Boston-resident children go to school)
type: dataset
domain: schools
confidence: HIGH
sources: [https://educationtocareer.data.mass.gov/d/rdxw-mfv3]
related: [../README.md, ../../../../Grokathon-main/data/schools/SIMULATED_enrollment_projection.csv, ../../../../Grokathon-main/data/schools/PUBLIC_enrollment_history.csv]
updated: 2026-12-05
---

# School Attending Children (town-level)

**What:** Dataset `rdxw-mfv3`: for each town, resident school-age children split by sector (local public, charter, out-of-district, vocational, collaborative, home school, private). Tested, no key: `?$where=town='Boston'&$order=sy DESC`.

| SY | Boston resident children | In Boston district schools (`loc_pub_cnt`) | Charter (`chart_cnt`) | Private in-state |
|---|---|---|---|---|
| 2024 | 66,220 | 45,608 | 9,808 | 7,694 |
| 2025 | 62,844 | 40,048 | 11,081 | 8,305 |
| 2026 | 58,164 | 38,323 | 10,140 | 7,219 |

- Resident children fell about 12% in two years and the district-school share fell faster. This is the **real-world check on `SIMULATED_enrollment_projection`**: if the simulation grows or holds flat while residents and district enrollment fall, flag it. Also shows the charter and private leakage that capital planners must model.
- Join: city-level only (town `Boston`, code `00350000`); not per building. Effort 10 min. Strengthens: "right-size or close vs renovate" decisions.
- Companion datasets (not tested): `vxt3-k35x` Where Residents Go to School (Sending), `8xyg-59b2` Reasons for Student Enrollment by Town (Receiving).

## Open questions
- Whether SY2026 is a partial or October-1 count and how comparable it is to earlier years.
- Methodology for assigning residents (DESE SIMS address data) and how it treats private-school counts.
