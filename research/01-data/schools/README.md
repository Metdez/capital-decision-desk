---
title: Schools track, tabular data (hub)
type: hub
domain: schools
confidence: HIGH
sources: [../../../Grokathon-main/data/schools/README.md, ../../../Grokathon-main/data/schools/DATA_DICTIONARY.md, ../../../Grokathon-main/data/schools/SOURCES.csv]
related: [docs/README.md, ../../../Grokathon-main/README.md]
updated: 2026-12-05
---

# Schools (Boston Public Schools): tabular data

Owner: Boston Public Schools facilities team and School Committee. Problem: aging buildings, limited capital, every renovation choice must be justified in public. Raw data: [Grokathon-main/data/schools/](../../../Grokathon-main/data/schools/) (profiled 2026-12-05 with Python `csv` and `sqlite3`; data never modified). Documents and PDFs (FCA reports, meeting minutes, MSBA rules, facilities plan) are covered in [docs/README.md](docs/README.md).

**Provenance labels:** PUBLIC (real, as published), DERIVED (built from public by organizers), SIMULATED (synthetic; **not real conditions**). The label is in each file name and on every page below.

## Start here

1. [entity-relationship.md](entity-relationship.md): mermaid ER diagram with 21 verified joins and match rates.
2. [data-traps.md](data-traps.md): 22 measured traps (stale DESE codes, double-counted budgets, GHG unit, invented systems).
3. [ontology-draft.md](ontology-draft.md): Object types, Link types, derived properties, Actions with human sign-off.
4. [owner-questions.md](owner-questions.md): 18 questions with exact files, columns and joins.
5. [sqlite.md](sqlite.md): `schools.sqlite` vs the CSVs (22 tables, all TEXT, no keys).

## Dataset profiles (one file per dataset)

| File | Dataset | Label | Grain | Rows |
|---|---|---|---|---|
| [derived-school-buildings.md](derived-school-buildings.md) | `DERIVED_school_buildings.csv` | DERIVED | building | 141 |
| [public-schools-buildbps-2015-16.md](public-schools-buildbps-2015-16.md) | `PUBLIC_schools_buildbps_2015-16.csv` | PUBLIC | building (251 columns) | 141 |
| [public-enrollment-history.md](public-enrollment-history.md) | `PUBLIC_enrollment_history.csv` | PUBLIC | school x year | 4,363 |
| [public-energy-monthly-bps.md](public-energy-monthly-bps.md) | `PUBLIC_energy_monthly_bps.csv` | PUBLIC | utility invoice | 150,912 |
| [public-berdo-schools-2017-2023.md](public-berdo-schools-2017-2023.md) | `energy_berdo/PUBLIC_berdo_schools_2017..2023.csv` | PUBLIC | property x year | 147 to 211 per year |
| [public-capital-plan-fy27.md](public-capital-plan-fy27.md) | `PUBLIC_capital_plan_fy27.csv` | PUBLIC | project x location | 361 (51 BPS) |
| [capital-plan-history-fy24-fy26.md](capital-plan-history-fy24-fy26.md) | `capital_plan_history/PUBLIC_capital_plan_fy24..26.csv` | PUBLIC | project x location | 591 / 473 / 453 |
| [derived-msba-project-list.md](derived-msba-project-list.md) | `DERIVED_msba_project_list.csv` | DERIVED | MSBA project | 394 (46 Boston) |
| [public-schools-directory.md](public-schools-directory.md) | `PUBLIC_schools_directory.csv` | PUBLIC | school | 100 |
| [statewide.md](statewide.md) | `statewide/*.csv` | PUBLIC | school; school x year | 2,412; 78,717 |
| [simulated-building-attributes.md](simulated-building-attributes.md) | `SIMULATED_building_attributes.csv` | SIMULATED | building | 141 |
| [simulated-building-systems.md](simulated-building-systems.md) | `SIMULATED_building_systems.csv` | SIMULATED | building x system | 2,538 |
| [simulated-cost-options.md](simulated-cost-options.md) | `SIMULATED_cost_options.csv` | SIMULATED | building x option | 564 |
| [simulated-work-orders.md](simulated-work-orders.md) | `SIMULATED_work_orders.csv` | SIMULATED | ticket | 18,969 |
| [simulated-enrollment-projection.md](simulated-enrollment-projection.md) | `SIMULATED_enrollment_projection.csv` | SIMULATED | school x band x year | 1,900 |
| [simulated-district-context.md](simulated-district-context.md) | `SIMULATED_district_context.json` | SIMULATED | one document | 1 |

## Headline findings

- The master table links 141 buildings to everything by `BUILDING_ID` (141/141 on all four simulated building files and BuildBPS), but **DESE school codes are wrong or stale for 30 buildings** (7 null + 23 absent from SY2026; the 4 nine-digit codes are among the 23), so 111/141 get SY2026 enrollment.
- The FY27 BPS capital plan is **39 projects and $579.2M**, not the 51 rows and $659.9M quoted in the pack and in the district-context JSON.
- The only real system-level condition data is from **2015-16**; the 2026 condition data is simulated, and 3 of 18 systems (cooling, controls, elevator) have no real anchor at all.
- Energy files do not tie out (utility bills vs BERDO), the GHG column is in kg not tonnes, and utility invoices have no building key.

## Open questions

- Which parts of the DESE-code crosswalk and the BERDO unit assumption will the organizers confirm?
- What thresholds (FCI, EUI) does BPS use in practice? Not in the pack.
- Docs-side questions are tracked in [docs/README.md](docs/README.md).
