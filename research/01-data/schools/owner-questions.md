---
title: Owner questions a school committee and facilities team would ask
type: concept
domain: schools
confidence: MEDIUM
sources: [../../../Grokathon-main/README.md, ../../../Grokathon-main/data/schools/SIMULATED_district_context.json, entity-relationship.md]
related: [README.md, ontology-draft.md, entity-relationship.md, data-traps.md, docs/README.md]
updated: 2026-12-05
---

# Owner questions and the exact data that answers each

Owner: Boston Public Schools facilities team and the School Committee, who must justify each renovation choice to the Committee, City Council and families. Each question lists files, columns and joins (verified in [entity-relationship.md](entity-relationship.md)), and the caveat that matters. **P = provenance of the answer**: R real, D derived, S simulated. Any answer that touches an S column must say so in the output.

Abbreviations: master = `DERIVED_school_buildings`; sys = `SIMULATED_building_systems`; attr = `SIMULATED_building_attributes`; opt = `SIMULATED_cost_options`; wo = `SIMULATED_work_orders`; bb = BuildBPS 2015.

| # | Question | Files and columns | Joins | P | Caveat |
|---|---|---|---|---|---|
| Q1 | Which buildings most urgently need capital? | sys `CONDITION_1_TO_5`, `URGENCY`, `REPAIR_COST_USD`; attr `FCI_SIM`, `BUILDING_STATUS_SIM`; master `YEAR_BUILT` | master-sys-attr on `BUILDING_ID` | S (+R year) | Exclude Vacant/Closed (9 + 5); FCI is a restatement of sys; 115 of 141 buildings have at least one Critical system, so Critical alone does not discriminate: use `Immediate` cost ($260.0M total) |
| Q2 | What did the last real assessment find about this building's roof, windows, boilers, sprinklers, accessibility? Has it changed? | bb `SMMA_FA_Roof_Membrane`, `Windows`, `Boilers`, `FP_Sprinklers`, `Accessibility`, `SMMA_FA_Overall_Building_Condition`; sys `SYSTEM`, `CONDITION_BASIS` | master-bb on `'BPS-'+SMMA_Identifier`; sys by `SYSTEM` name | R (2015) vs S (2026) | 2015 is 10 years old; 573 sys rows are "Simulated" with no real anchor |
| Q3 | Which buildings already have an MSBA project, at what phase; which are not in any pipeline? | msba `MSBA_ID`, `Project_Phase`, `Project_Type`, `Project_Scope`, `SOI`; capital FY27 `publish_status`, `total_budget` | `SUBSTR(MSBA_ID,5,8) = DESE_SCHOOL_CODE`; capital by name/coords | D, R | 44/46 Boston MSBA rows link; buildings absent from the MSBA list may never have filed an SOI; stale codes hide some |
| Q4 | For building X, which option (repair, renovate, add/renovate, replace), at what cost range and duration, and by which MSBA path? | opt `OPTION`, `COST_LOW_USD`, `COST_HIGH_USD`, `DURATION_YEARS_*`, `MSBA_PATH`; context `reimbursement_rate_assumed` (0.55); master `TOTAL_GSF` | opt-master on `BUILDING_ID` | S | Costs are flat $/sf ($892/sf for replace); show net city share; do not offer replace for closed buildings |
| Q5 | Which systems keep failing, and is repair or replacement cheaper over time? | wo `TRADE`, `DESCRIPTION`, `PRIORITY`, `DATE_OPENED`, `LABOR_HOURS`, `MATERIAL_COST_USD`; sys `REPAIR_COST_USD`, `REPLACEMENT_COST_USD`, `INSTALL_OR_LAST_REPLACED`, `EXPECTED_LIFE_YRS` | wo-sys on `BUILDING_ID` only (no system key) | S | Work orders are not generated from system condition (no correlation); the tie is a modelling assumption, say so |
| Q6 | Is the building right-sized? Do we still need it in 10 years? | master `ENROLLMENT_SY2026`; attr `DESIGN_CAPACITY_SIM`; projection `PROJECTED_ENROLLMENT`, `GRADE_BAND`, `SCHOOL_YEAR`; enrollment `total_cnt` by `sy` | master-enrollment on `DESE_SCHOOL_CODE`; projection on `DESE_SCHOOL_CODE` | R + S | De-duplicate shared codes; 34 of 88 buildings over capacity on paper; 6 projection schools lack a building |
| Q7 | Where is enrollment falling fastest, by neighborhood and grade band; how does Boston compare statewide? | enrollment `sy`, `total_cnt`, `pk_cnt`..`g12_cnt`; statewide enrollment; master `NEIGHBORHOOD` | enrollment-master; statewide by `org_code` | R | 2019 to 2026: district -14%, 20 of 104 schools down >20%; renamed schools break series |
| Q8 | Which buildings should we prioritise for a Statement of Interest, and why? (composite) | all five Committee priorities: sys (health and safety), master `LOW_INCOME_PCT_SY2026` and `YEAR_BUILT` (equity), master `GAS_KBTU_2023`, `SITE_EUI_KBTU_SF_2023` (fossil), projection and attr (right-size), msba (not already funded) | master as hub; all verified joins | D+S | Weights are a human choice; FCI correlates -0.10 with low-income share, so equity and condition conflict; output must show components, not a black box |
| Q9 | Which buildings are eligible for the Accelerated Repair Program (roof, windows/doors, boilers) and not yet in the pipeline? | sys rows where `SYSTEM` in (Roof, Windows & exterior doors, Boiler / heating plant) and `CONDITION_1_TO_5` >= 4; bb `Roof_Membrane`/`Windows`/`Boilers` = Replace; msba `Project_Type`, `Project_Scope` | sys-master, msba via school code | S + R | Eligibility rules are in the SOI guide PDFs ([docs/README.md](docs/README.md)); not encoded in data |
| Q10 | Which buildings burn the most energy and carbon per sq ft; what is the gas dependency? | master `SITE_EUI_KBTU_SF_2023`, `GAS_KBTU_2023`, `ELECTRICITY_KBTU_2023`, `GHG_MTCO2E_2023` (kg), `ENERGY_STAR_SCORE_2023`; BERDO 2017-2023 for trend | master-BERDO 2023 by address (118/141); other years by parcel | R | GHG is kg not tonnes; 23 buildings unlinked; campus-level BERDO on shared sites; 116 of 117 linked buildings use more gas than electricity |
| Q11 | Would an envelope or boiler/heat-pump upgrade pay for itself in energy cost? | utility invoices `TotalCost`, `TotalConsumption`, `UomName`, `FromDate`, `EnergyTypeName`; master `TOTAL_GSF`; sys Boiler, Windows, Roof | invoice street address to master `ADDRESS` (113 to 121/141) | R + S | Invoice-BERDO reconcile weakly (ratio 1.27 elec, 1.70 gas); mixed units; build a before/after only for matched addresses; avoid claiming payback precision |
| Q12 | Do the schools with the most low-income or English-learner students get equal maintenance response? | master `LOW_INCOME_PCT_SY2026`; enrollment `el_pct`, `swd_pct`; wo `PRIORITY`, `DATE_OPENED`, `DATE_CLOSED` | master-wo on `BUILDING_ID` | R + S | Work orders are simulated, so any equity finding on response time is an artifact; use only as a template for the real CMMS |
| Q13 | What has slipped, grown or disappeared in the capital plan since FY24? | capital FY24-FY27 `project_number`, `total_budget`, `publish_status`, `project_title`, `expended` | `project_number` across years (FY24 via `Project_Name` for 29 rows) | R | Deduplicate by project (39 in FY27); e.g. White Stadium $10.5M to $135M, Shaw/Taylor study $50M to $2.2M |
| Q14 | Which buildings have health-and-safety gaps (air quality, ventilation, sprinklers, accessibility, egress)? | bb `SMMA_EA_Building_Air_Quality`, `Ventilation`, `SMMA_FA_FP_Sprinklers`, `Means_Egress`, `Life_Safety`, `Accessibility`, `Toilets_Fixtures`; sys group HVAC, Life safety, Plumbing, Accessibility with `URGENCY` | master-bb, master-sys | R (2015) + S | Sprinklers `Not Present` in 85 of 131 assessed buildings in 2015; 10 not assessed |
| Q15 | What does the portfolio cost and does it fit the budget ($180M/yr new capacity, $900M over 5 years)? | opt `COST_LOW/HIGH`, sys `REPAIR_COST_USD`; capital FY27 `total_budget` deduplicated; context JSON | opt/sys-master; capital filter on department | S + R | Backlog repair $1.11B; Immediate $260M; FY27 BPS plan $579M deduplicated (not $660M); options are alternatives, never sum all four |
| Q16 | Can we explain this recommendation to families and the Council in plain language, with evidence? | every cited column plus `SOURCE` / filename labels; context priorities; [docs](docs/README.md) minutes and FCA PDFs for public comment | audit trail across all joins | all | Auto-label every simulated statement; show uncertainty (2015 age, simulated costs) |
| Q17 | Which vacant, swing-space or leased buildings are disposition or reuse candidates, and what do we owe on them? | attr `BUILDING_STATUS_SIM`; master `PROPERTY_STATUS_2015`, `TOTAL_GSF`, `SITE_ACRES`; sys repair total; opt | master-attr-sys | R + S | Real status is 2015 (Closed 5, Leased 5); simulated "now" status says Vacant 9 |
| Q18 | Which records are unreliable and who must correct them? | master `DESE_SCHOOL_CODE`, `LON`, `GHG_MTCO2E_2023`, `BERDO_LINK_METHOD`; capital row duplicates; see [data-traps.md](data-traps.md) | n/a | all | Feeds the `ConfirmDataCorrection` Action |

## Useful composites (verified numbers to demo)

- District real enrollment 44,416 (2026), down 14% since 2019, projected to about 41.7k by 2036 (SIMULATED trend).
- Repair backlog $1.11B across 18 systems x 141 buildings (S); Immediate $260.0M; Madison Park $25.3M and Boston Latin Academy $17.0M lead.
- 49 buildings with FCI above 0.30; correlation FCI with age +0.41, with low-income share -0.10 (S).
- FY27 BPS plan: 39 projects, $579.2M (R), of which White Stadium $135M and Madison Park design $100M.

## Open questions

- Real thresholds for FCI, EUI and "Poor" used by BPS and MSBA (not in the data; may be in the Long-Term Facilities Plan PDF, [docs/README.md](docs/README.md)).
- Which of Q1-Q18 does the pilot owner rank highest? Ask a mentor on the floor.
