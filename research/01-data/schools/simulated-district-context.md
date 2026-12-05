---
title: SIMULATED_district_context.json (budget capacity, MSBA assumptions, priorities)
type: dataset
domain: schools
confidence: HIGH
sources: [../../../Grokathon-main/data/schools/SIMULATED_district_context.json, ../../../Grokathon-main/data/schools/PUBLIC_capital_plan_fy27.csv]
related: [README.md, public-capital-plan-fy27.md, simulated-cost-options.md, derived-msba-project-list.md, ontology-draft.md]
updated: 2026-12-05
---

# SIMULATED_district_context.json

**Provenance: SIMULATED**, anchored to the real FY27-31 capital plan for one number. A single small JSON object (26 lines). Not in `schools.sqlite`.

- **Grain:** one document (one district, one planning horizon). **Candidate Object types:** `PlanningContext` (budget and assumptions) and `Policy`/`Priority` objects (the five School Committee priorities); these drive scoring and explanations.

## Contents (every key)

| Key | Value | Meaning |
|---|---|---|
| `SOURCE` | "SIMULATED planning context, anchored to the real FY27-31 Boston Capital Plan where noted" | |
| `district` | Boston Public Schools | |
| `planning_horizon` | FY2028-FY2032 | One fiscal year after the FY27-31 capital plan; the two horizons overlap by 4 years |
| `real_anchor` | `file` = PUBLIC_capital_plan_fy27.csv; `bps_projects_in_fy27_31_plan` = **51**; `bps_total_budget_usd` = **659,927,256** | Matches the row count and row-sum of the BPS slice exactly (verified). **51 is rows, not projects: there are 39 distinct projects and the deduplicated budget is $579,188,087** ([public-capital-plan-fy27.md](public-capital-plan-fy27.md)) |
| `new_capital_capacity_usd_per_year_sim` | 180,000,000 | Assumed new borrowing capacity per year |
| `total_new_capacity_5yr_usd_sim` | 900,000,000 | 5 x $180M; "New school borrowing above $900M over five years would need a new City Council vote." (`borrowing_note_sim`) |
| `msba_assumptions_sim.reimbursement_rate_assumed` | 0.55 | Real rates are formula-based per district (963 CMR 2.00) |
| `msba_assumptions_sim.next_soi_deadline_sim` | 2027-04-09 | Simulated SOI deadline |
| `school_committee_priorities_sim` | 1 Student health and safety first (heat, air quality, water, fire safety); 2 Equity: oldest buildings and most low-income; 3 Reduce fossil fuel use (Green New Deal for BPS); 4 Right-size to enrollment, avoid investing in buildings likely to close; 5 Every recommendation explainable to families at a public meeting | The scoring rubric for any prioritisation |
| `decision_audiences` | School Committee, City Council, Families and community | Who the agent must explain to |

## How the priorities map to data

| Priority | Columns to compute it |
|---|---|
| Health and safety | `SIMULATED_building_systems` where `SYSTEM_GROUP` in HVAC, Life safety, Plumbing and `URGENCY` in (Immediate, Within 2 years); BuildBPS `SMMA_EA_Building_Air_Quality`, `Ventilation` |
| Equity | master `YEAR_BUILT`, `LOW_INCOME_PCT_SY2026` (note: correlation of FCI with low-income is -0.10 in the data, so "oldest" and "most low-income" pull in different directions) |
| Fossil fuel reduction | master `GAS_KBTU_2023`, `SITE_EUI_KBTU_SF_2023`, `GHG_MTCO2E_2023` (kg, see [derived-school-buildings.md](derived-school-buildings.md)); gas > electricity at 116 of 117 linked buildings |
| Right-size | `SIMULATED_enrollment_projection`, `DESIGN_CAPACITY_SIM`, `BUILDING_STATUS_SIM` |
| Explainability | the audit trail (every figure carries file, column, provenance label) |

## Quirks and traps

- The 51 / $659.9M anchor double counts; an agent quoting "$660M already in the plan" overstates by $80.7M.
- `*_sim` suffix marks simulated values, but `real_anchor` is real. Keep both labels.
- `$900M` 5-year capacity vs the district's simulated total repair backlog $1.11B vs "Immediate" $260M vs the plan's $579M: the agent must reason about these portfolio-level constraints.
- JSON, not CSV: loaders that glob `*.csv` skip it.

## Owner questions it supports

Budget fit, affordability, SOI timing, priority weighting. [owner-questions.md](owner-questions.md) Q15, Q16.

## Open questions

- Do the real City Council borrowing limits and the real next SOI deadline differ (verify on MSBA website; the pack only has the simulated date)?
- Priority weights are not given (only ordering is implied).
