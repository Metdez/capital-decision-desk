---
title: schools.sqlite (what is in the database vs the CSVs)
type: dataset
domain: schools
confidence: HIGH
sources: [../../../Grokathon-main/data/schools/schools.sqlite, ../../../Grokathon-main/data/schools/README.md]
related: [README.md, entity-relationship.md, data-traps.md]
updated: 2026-12-05
---

# schools.sqlite

[schools.sqlite](../../../Grokathon-main/data/schools/schools.sqlite) is a 37.8 MB convenience copy of the CSVs, opened read-only for this audit. The README says "one table per CSV"; that is almost true.

## Structure (inspected with `sqlite3 -readonly`)

- **22 tables, 0 views, 0 indexes, 0 triggers, 0 declared primary or foreign keys.**
- **Every column is `TEXT`**, including counts, money, lat/lon, years. `typeof(LAT)` is `text`. `ORDER BY FCI_SIM` or `SUM(total_budget)` on raw columns silently sorts or sums as text; always `CAST(col AS REAL)` (or `INTEGER`).
- Table name = lowercased CSV file name without extension; the BuildBPS table keeps its hyphens, so quote it: `"public_schools_buildbps_2015-16"`.
- Row counts equal the CSVs for all 22 tables (compared by the csv module, not `wc -l`: 7 BERDO files and several others contain embedded newlines, so `wc -l` over-counts).
- Column names equal the CSV headers, with one exception: the two CSVs that have duplicate `LAT`/`LON` header names (`PUBLIC_capital_plan_fy27`, `PUBLIC_capital_plan_fy26`) have the second pair renamed `LAT.1`/`LON.1`. Quote them (`"LAT.1"`).
- Empty CSV cells are real SQL `NULL` (checked: `YEAR_BUILT IS NULL` for 5 buildings, `= ''` for none). Whitespace-only strings and the literal `N/A` (BuildBPS `MSBA_Year_Reno`) and `-` (MSBA firms) are NOT null.

## Table to CSV map

| Table | Rows | Source file |
|---|---|---|
| `derived_school_buildings` | 141 | [derived-school-buildings.md](derived-school-buildings.md) |
| `derived_msba_project_list` | 394 | [derived-msba-project-list.md](derived-msba-project-list.md) |
| `public_schools_buildbps_2015-16` | 141 | [public-schools-buildbps-2015-16.md](public-schools-buildbps-2015-16.md) (251 columns) |
| `public_enrollment_history` | 4,363 | [public-enrollment-history.md](public-enrollment-history.md) |
| `public_energy_monthly_bps` | 150,912 | [public-energy-monthly-bps.md](public-energy-monthly-bps.md) |
| `public_schools_directory` | 100 | [public-schools-directory.md](public-schools-directory.md) |
| `public_capital_plan_fy27` | 361 | [public-capital-plan-fy27.md](public-capital-plan-fy27.md) |
| `public_capital_plan_fy24`, `_fy25`, `_fy26` | 591 / 473 / 453 | [capital-plan-history-fy24-fy26.md](capital-plan-history-fy24-fy26.md) |
| `public_berdo_schools_2017` ... `_2023` | 147, 170, 140, 147, 163, 211, 160 | [public-berdo-schools-2017-2023.md](public-berdo-schools-2017-2023.md) |
| `simulated_building_attributes` | 141 | [simulated-building-attributes.md](simulated-building-attributes.md) |
| `simulated_building_systems` | 2,538 | [simulated-building-systems.md](simulated-building-systems.md) |
| `simulated_cost_options` | 564 | [simulated-cost-options.md](simulated-cost-options.md) |
| `simulated_work_orders` | 18,969 | [simulated-work-orders.md](simulated-work-orders.md) |
| `simulated_enrollment_projection` | 1,900 | [simulated-enrollment-projection.md](simulated-enrollment-projection.md) |

## In the CSV folders but NOT in sqlite

| Not loaded | Why it matters |
|---|---|
| `statewide/PUBLIC_enrollment_statewide.csv` (78,717 rows) and `statewide/PUBLIC_schools_directory_statewide.csv` (2,412) | peer comparisons need the CSV ([statewide.md](statewide.md)) |
| `SIMULATED_district_context.json` | budget capacity and priorities ([simulated-district-context.md](simulated-district-context.md)) |
| `SOURCES.csv` | provenance and download dates; **load it yourself** to keep a provenance table in the ontology |
| `docs/`, `rules/`, `context/` | PDFs and notes, see [docs/README.md](docs/README.md) |

## Verified queries (all returned results against this file)

```sql
-- BPS capital plan deduplicated by project (39 projects, $579,188,087)
SELECT COUNT(*), ROUND(SUM(b)) FROM (
  SELECT project_number, MAX(CAST(total_budget AS REAL)) b
  FROM public_capital_plan_fy27 WHERE department='Boston Public Schools' GROUP BY project_number);

-- FCI ranking (all-TEXT columns need CAST)
SELECT b.BUILDING_ID, b.SCHOOL_NAME_BUILDBPS, a.FCI_SIM
FROM derived_school_buildings b JOIN simulated_building_attributes a USING (BUILDING_ID)
ORDER BY CAST(a.FCI_SIM AS REAL) DESC LIMIT 3;

-- buildings with SY2026 enrollment (111)
SELECT COUNT(*) FROM derived_school_buildings b
JOIN public_enrollment_history e ON e.org_code=b.DESE_SCHOOL_CODE AND e.sy='2026';

-- Boston MSBA projects to buildings via the school code embedded in MSBA_ID (48 joined rows = 44 projects)
SELECT COUNT(*) FROM derived_msba_project_list m
JOIN derived_school_buildings b ON SUBSTR(m.MSBA_ID,5,8)=b.DESE_SCHOOL_CODE
WHERE m.DESE_DISTRICT_CODE_FROM_MSBA_ID='00350000';

-- BuildBPS key (141)
SELECT COUNT(*) FROM derived_school_buildings b
JOIN "public_schools_buildbps_2015-16" s ON b.BUILDING_ID='BPS-'||s.SMMA_Identifier;
```

## Recommendation for the build

Load CSVs into DuckDB or Postgres with explicit types, add the three statewide/JSON/SOURCES items, create typed views for the traps (deduplicated capital plan, one-row-per-school enrollment, harmonised BERDO), and add real PK/FK constraints from [entity-relationship.md](entity-relationship.md). Do not build on the all-TEXT SQLite as the system of record.

## Open questions

- Who generated the SQLite (the missing `generator/01_schools_master.py` in `SOURCES.csv`), and will a corrected copy be issued if DESE codes are fixed?
