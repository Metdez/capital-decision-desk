---
title: PUBLIC_capital_plan_fy27.csv (Boston FY27-31 capital projects)
type: dataset
domain: schools
confidence: HIGH
sources: [../../../Grokathon-main/data/schools/PUBLIC_capital_plan_fy27.csv, https://services.arcgis.com/sFnw0xNflSi8J0uh/arcgis/rest/services/capitalproj_mapdata_FY27/FeatureServer/0]
related: [README.md, capital-plan-history-fy24-fy26.md, simulated-district-context.md, derived-school-buildings.md, data-traps.md]
updated: 2026-12-05
---

# PUBLIC_capital_plan_fy27.csv

**Provenance: PUBLIC.** City of Boston FY27-31 Capital Plan project map layer (all departments). Downloaded 2026-12-03.

- **Grain:** one row = one project-to-location pair. A project at several schools repeats once per school with the same budget. **Rows:** 361. **Columns:** 24. **Primary key:** `OBJECTID` (also `OBJECTID_1`, identical). `project_number` is **not unique** (319 distinct in 361 rows).
- **Candidate Object types:** `CapitalProject` (key `project_number`), `ProjectSite` (project x location), linked to `Building`.

## Columns, grouped

| Group | Columns | Notes |
|---|---|---|
| Key | `OBJECTID_1`, `OBJECTID`, `project_number` (e.g. `CPS25133`; prefix `CPS` = BPS) | |
| Owner | `department` (15; Parks 99, Public Works 52, **Boston Public Schools 51**, Transportation 33, Fire 25), `cabinet` (Education 39 incl. BPS; 33 null), `sub_category` (91 null) | BPS sub-categories: Capital Maintenance 21, MSBA SOGR 11, Renovations & Reconfigurations 8, Studies & Planning 5, MSBA Core 3, District Wide Investments 3 |
| What | `project_title`, `project_description` (33 null), `location` (129 null overall, 16 of 51 BPS), `facility_id` (**100% null**, the intended building key is empty), `F25_ID` (100% null) | |
| Status | `publish_status`: In Design 93, In Construction 85, Annual Program 62, To Be Scheduled 50, Study Underway 25, Implementation Underway 24, New Project (rest) | BPS: Annual Program 15, In Design 15, In Construction 13, To Be Scheduled 5, Study Underway 2, New Project 1 |
| Money | `total_budget` (50,000-211,202,000), `expended`, `total_budget_separate` (copy of `total_budget`) | `expended` is cumulative to date |
| Geo | `latitude`, `longitude`, `LAT`, `LON`, `x`, `y` plus second `LAT`/`LON` | Same coordinates stored 4-5 times; the CSV has two columns literally named `LAT` and two named `LON` (sqlite renames the second `LAT.1`/`LON.1`). 132 null overall; 16 null of 51 BPS |
| Link | `project_page_link` (323 null) | boston.gov project page |

## BPS slice (department = Boston Public Schools)

- **51 rows, 39 distinct projects.** Sum of `total_budget` over rows = **$659,927,256** (this is the figure in the README and in [SIMULATED_district_context.json](simulated-district-context.md)); **deduplicated by `project_number` = $579,188,087**, i.e. $80.7M of double counting from multi-school projects. Expended (as published per row): $51.2M over rows.
- Largest: White Stadium Renovation $135M (CPS25133, in construction); Madison Park Tech Voc design $100M (study underway); MSBA ARP Reserve $50M; Bathroom Improvements at Various Schools $27M (2 rows); Security Cameras $25M; Renew Boston Trust Phase 3C $25.2M (2 rows); Adams School ARP $20.0M; Mattahunt $16M.
- 12 of 51 BPS rows have no `cabinet` and 16 have no `location` (citywide programs such as Security Cameras, Technology Infrastructure, Capital Maintenance). Those 16 rows without a location cannot be tied to a building by name; some are citywide programs, some (Ruth Batson Academy, Margarita Muñiz) have names in the title only.
- Two non-BPS rows concern school grounds (English High School Courts, Trotter School Park Playground), both Parks.

## Quirks and traps

- **Double counting by row.** Aggregate by `project_number`, not by row. Same trap in all earlier years ([capital-plan-history-fy24-fy26.md](capital-plan-history-fy24-fy26.md)).
- **No building key**, so project to building needs name or coordinates: 41 of 51 BPS rows name a master-table school (surname match); 34 of 35 BPS rows with coordinates fall within 150 m of a building. Use both and review manually.
- `total_budget` is the project's all-year total, not an FY27 appropriation; no yearly phasing is given.
- `publish_status` is the City's stage vocabulary, not MSBA's.
- Names such as "Shaw-Taylor", "Philbrick-Sumner" reflect mergers; match on aliases.

## Joins

`location`/`project_title` to `SCHOOL_NAME_BUILDBPS` (fuzzy); lat/lon to building lat/lon (haversine). `project_number` to FY24-FY26 files (exact). MSBA projects to capital projects by school name only.

## Owner questions it supports

What is already funded for each building, how much is spent, which buildings are in neither the plan nor the MSBA pipeline, what slipped. [owner-questions.md](owner-questions.md) Q3, Q13, Q15.

## Open questions

- Phasing by fiscal year (FY27-31) is not in the extract; is the FeatureServer table richer?
- Does `expended` double count for multi-site projects as `total_budget` does? (identical across rows in the examples checked, so yes)
