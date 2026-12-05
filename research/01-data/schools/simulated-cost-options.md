---
title: SIMULATED_cost_options.csv (repair / renovate / add-renovate / replace)
type: dataset
domain: schools
confidence: MEDIUM
sources: [../../../Grokathon-main/data/schools/SIMULATED_cost_options.csv, ../../../Grokathon-main/data/schools/SIMULATED_district_context.json]
related: [README.md, simulated-building-systems.md, simulated-district-context.md, derived-msba-project-list.md, owner-questions.md]
updated: 2026-12-05
---

# SIMULATED_cost_options.csv

**Provenance: SIMULATED.** `COST_BASIS` says it plainly: "Assumed 2026 $/sf ranges for the exercise; not BPS or MSBA estimates." The file models the school committee's core choice (what to do with a building), mapped to the MSBA funding path.

- **Grain:** one row = one option for one building. **Rows:** 564 = 141 buildings x 4 options. **Columns:** 9. **Primary key:** (`BUILDING_ID`, `OPTION`), unique. FK `BUILDING_ID` 141/141 to master.
- **Candidate Object type:** `CostOption` (an alternative of a `Project` or `RenovationScenario`). **Action:** `ChooseCostOption` is the human decision.

## Columns

| Column | Meaning | Values |
|---|---|---|
| `OPTION` | Repair: Poor/Critical systems only; Renovate in place; Addition / renovation; Replace (new building) | 141 each |
| `COST_LOW_USD`, `COST_HIGH_USD` | Planning range, 2026 dollars | $1.06M-$599M (low); $1.6M-$776M (high); low is never above high |
| `DURATION_YEARS_LOW`, `DURATION_YEARS_HIGH` | Delivery time range | Repair 1-2; Renovate 2-3; Add/reno 3-4; Replace 4-5 (constant by option) |
| `MSBA_PATH` | Funding program | Repair uses "Accelerated Repair Program (roof, windows, boilers)"; the other three "Core Program" |
| `COST_BASIS`, `SOURCE` | Constants | |

## Profile (medians of the 141 buildings)

| Option | Low | High | Years | District sum of low |
|---|---|---|---|---|
| Repair: Poor/Critical systems only | $4.87M | $7.31M | 1-2 | $1.00B |
| Renovate in place | $24.5M | $34.8M | 2-3 | $5.48B |
| Addition / renovation | $36.5M | $48.2M | 3-4 | $8.14B |
| Replace (new building) | $45.6M | $59.1M | 4-5 | $10.19B |

Replace low cost per gross sq ft is **$892 +/- 1**, essentially constant ($892.1-$892.9): costs are `GSF x flat rate`, with no regional, site or program variation. Cost is therefore a function of building size only.

## Relationship to the systems file (verified)

The Repair option low cost is a median **1.34x** the sum of `REPAIR_COST_USD` over Poor and Critical (condition 4-5) systems from [SIMULATED_building_systems](simulated-building-systems.md). The two files are consistent in order of magnitude but not equal (the option adds a soft-cost or contingency factor). Total repair across all systems is $1.11B; sum of the Poor and Critical repair is smaller.

## Quirks and traps

- **Every building gets every option**, including 9 vacant, 4 leased and 5 swing-space buildings and buildings already under construction (e.g. `BPS-074` Gardner, `BPS-024` Eliot upper). A "replace" row for a closed school is noise. Filter on `BUILDING_STATUS_SIM` and capital-plan status.
- **No MSBA reimbursement netting.** Costs are gross. The assumed rate (55%) lives only in [SIMULATED_district_context.json](simulated-district-context.md); the real rate is set per district by formula (963 CMR 2.00, see [docs/README.md](docs/README.md)). Net city cost = cost x (1 - rate) for Core and ARP, if eligible.
- Costs in "Replace (new building)" ignore enrollment right-sizing: a building with 30% utilization is still costed at its current GSF.
- Ranges are wide and nested: Renovate high can overlap Add/reno low; never compare high of one option to low of the next as if a decision threshold.
- Sum of all four low costs for all buildings ($24.8B) is meaningless; options are alternatives.

## Joins

`BUILDING_ID` to master; `MSBA_PATH` text to `DERIVED_msba_project_list.Project_Type` (Accelerated Repair vs Core Program) by convention (no key).

## Owner questions it supports

For this building, compare the four choices by cost, duration and funding path; what does the district need if every building took the repair path vs the replace path; does the portfolio fit the $180M/yr new capital capacity. [owner-questions.md](owner-questions.md) Q4, Q8, Q15.

## Open questions

- No escalation, swing-space cost or soft-cost factors are modeled; are there guidelines in the MSBA Module 3 feasibility PDF to add them (see [docs/README.md](docs/README.md))?
- Should scenarios net MSBA reimbursement and show city share by default?
