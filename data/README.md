# data/ — tabular seed (package A)

`load.py` (Python 3.9 stdlib) reads `../../Grokathon-main/data/schools/` and writes `seed.sql`, which replaces the contents of
`building, building_system, work_order, cost_option, capital_project, msba_project, enrollment, enrollment_projection, berdo, fact, property_def`.
It never touches document/evidence/finding/actor/action/brief/ai_call/edit_log.

## Rerun

```sh
python3 data/load.py && python3 data/test_load.py
set -a && source ../.env && set +a && npx wrangler d1 execute capital-desk --remote --file data/seed.sql
```

## What is loaded

| Table | Rows | Source |
|---|---|---|
| building | 141 | DERIVED_school_buildings + SIMULATED_building_attributes (5 featured) |
| building_system | 2,538 | SIMULATED_building_systems |
| work_order | 18,969 | SIMULATED_work_orders |
| cost_option | 564 | SIMULATED_cost_options |
| capital_project | 241 | BPS rows of capital plans FY24–FY27, one row per (fiscal_year, project_number) |
| msba_project | 394 | DERIVED_msba_project_list (statewide; 46 Boston) |
| enrollment | 4,363 | PUBLIC_enrollment_history (`low_income_pct` = `li_pct`) |
| enrollment_projection | 1,900 | SIMULATED_enrollment_projection |
| berdo | 683 | BERDO 2017–2021 + 2023 linked to buildings (2023 by master address, other years by parcel then address) |
| fact | 35 | Headline numbers computed by `facts()` in load.py |
| property_def | 42 | Provenance for every building and building_system column |

## Traps fixed (each has a one-line comment in load.py)

- GHG: `GHG_MTCO2E_2023` and BERDO 2023 GHG are kg CO2e → divided by 1000 (`ghg_t_2023`, `berdo.ghg_t`). BERDO 2022 is a shell, not loaded; 2018 EUI > 1000 nulled.
- DESE codes: 7 `missing`, Dever and Mattahunt `fixed` (enrollment/low-income/name refilled from SY2026), 21 `stale`, 111 `ok`. 9-digit codes are trimmed to 8 (they still aren't in Boston SY2026, so they stay `stale`).
- Capital plan: duplicated per location → deduped per project with `raw_rows`; FY24 alternate columns coalesced (29 BPS rows have no project number and are keyed `NOPN:<title>`). `building_id` is set only when the single location's name tokens match exactly one building (none of the 5 featured buildings is named as a single-site project; TechBoston and Community Academy appear only in multi-school program descriptions; "Quincy School" matches 3 buildings, so stays NULL).
- building_system: BuildBPS "not present" rows → `condition` NULL, label `Not present`. `has_real_anchor` = 1 only for "BuildBPS 2015 rating ..." bases.
- msba_project.building_id via `SUBSTR(MSBA_ID,5,8)` = building.dese_code (45/46 Boston after the Dever fix; shared codes pick the first building id).
- Longitude forced negative (BPS-022C).

## Key facts (fact table)

FY27 BPS: 51 rows / $659,927,256 as published vs 39 projects / $579,188,087 deduped. DESE code wrong or stale: 30 buildings.
Critical ratings: 251 published, 35 of them "not present", 216 loaded, 167 of those with no real BuildBPS anchor.
Over design capacity (simulated): 34 of 90 single-code buildings.

## Outside data (`external.py` → `external.sql`, table `external_fact`)

Live public APIs, not the hackathon pack. Rerun: `python3 data/external.py && python3 data/test_external.py`, then `npx wrangler d1 execute capital-desk --remote --file data/external.sql`. About 4 minutes (permits are one query per building).

| Source | Join | Provenance |
|---|---|---|
| DESE E2C: attendance, accountability, class size, mobility | `dese_code` = `org_code`, latest school year per dataset | PUBLIC |
| Climate Ready Boston: 36 in and 9 in sea-level rise 1% flood, tract vulnerability counts | point-in-polygon on lat/lon | DERIVED |
| Boston approved building permits | `<number> <street>*` address match, kept only within 300 m of the school | DERIVED |
| DESE School Attending Children (Boston) | city level, `building_id = '*'` | PUBLIC |
| MSBA School Survey 2025 | link only (`/docs/PUBLIC_msba_school_survey_2025.pdf`, from the hackathon pack) | PUBLIC |
