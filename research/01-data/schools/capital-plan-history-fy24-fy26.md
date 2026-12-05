---
title: Capital plan history FY24 to FY26 (capital_plan_history/)
type: dataset
domain: schools
confidence: MEDIUM
sources: [../../../Grokathon-main/data/schools/capital_plan_history/PUBLIC_capital_plan_fy24.csv, ../../../Grokathon-main/data/schools/capital_plan_history/PUBLIC_capital_plan_fy25.csv, ../../../Grokathon-main/data/schools/capital_plan_history/PUBLIC_capital_plan_fy26.csv]
related: [README.md, public-capital-plan-fy27.md, data-traps.md]
updated: 2026-12-05
---

# Capital plan history: FY24, FY25, FY26

**Provenance: PUBLIC.** Earlier City of Boston capital plan layers (ArcGIS feature services), all departments. Purpose: track BPS projects that slipped, grew or vanished before FY27 ([public-capital-plan-fy27.md](public-capital-plan-fy27.md)). Downloaded 2026-12-03.

- **Grain:** one row = project-to-location pair (as FY27). **Rows / columns:** FY24 591 / 24; FY25 473 / 18; FY26 453 / 21. **Key:** `OBJECTID`; business key `project_number` (`Project_Number` in FY24), not unique.
- **Candidate Object type:** `CapitalProject` snapshots (`CapitalProjectVersion`, one per plan year), same type as FY27.

## Schemas differ

| Concept | FY24 | FY25 | FY26 | FY27 |
|---|---|---|---|---|
| Department | `Department` **or** `Department1` | `department` | `department` | `department` |
| Project number | `Project_Number` | `project_number` | `project_number` | `project_number` |
| Status | `Status` | `publish_status` | `publish_status` | `publish_status` |
| Budget | `Total_Budget` **or** `Budget_Every` | `total_budget` | `total_budget` | `total_budget` |
| Title | `Project_Title__` **or** `Project_Name` | `project_title` | `project_title` | `project_title` |

## FY24 is half-empty in its main columns

174 of 591 rows have **null** `Department`, `Project_Number`, `Status`, `Total_Budget`, `Latitude`: the data for those rows lives in the alternates (`Department1`, `Project_Name`, `Cabinet1`, `Budget_Every`). Using `Department` alone finds 152 BPS rows; using `Department1` finds **181**. 29 BPS rows have only the alternates, and those have no `Project_Number`, so they cannot be matched to later years by number. Joining on `Project_Name` is required.

## BPS slice per plan year (measured)

| Plan | BPS rows | Distinct BPS projects | Sum over rows | Sum deduplicated by project | Status mix (deduplicated) |
|---|---|---|---|---|---|
| FY24 (using `Department`) | 152 | 54 | $2.67B | $0.895B | In Construction 16, In Design 13, To Be Scheduled 9, Annual 8, Study 5, New 3 |
| FY25 | 81 | 72 | $1.46B | $1.28B | In Construction 23, To Be Scheduled 20, In Design 12, Annual 10 |
| FY26 | 73 | 47 | $2.00B | $1.15B | Annual 13, To Be Scheduled 12, In Construction 10 |
| FY27 | 51 | 39 | $0.66B | $0.579B | Annual 14, In Construction 9, In Design 8, To Be Scheduled 5 |

Row-sums are inflated (a project listed at 30+ schools repeats its full budget 30+ times: FY24 `CPS24980` appears in 34 rows). The deduplicated totals are the defensible ones. The BPS plan total fell from about $1.28B (FY25) to $0.58B (FY27), partly because completed or restructured projects dropped out.

## Continuity

BPS `project_number` overlap: FY24 to FY25: 45; FY25 to FY26: 42; FY26 to FY27: 31; present in all four: 14.

- **Dropped between FY26 and FY27 (examples):** Carter School ($111.4M), Implementation of Long-Term Facilities Plan ($125M), Philbrick-Sumner Merger at Irving Building ($90.8M), P.J. Kennedy Renovation ($22.8M), King K-8 Renovation ($5M), Bradley School Envelope ($5.3M).
- **New in FY27:** several ARP (MSBA Accelerated Repair) packages (Adams $20.0M, Lyndon & Gardner $11.0M, Everett & Murphy $6.4M, Kenny & O'Donnell $3.0M), South Boston Education Complex $15M, Frederick $5.3M.
- **FY24 to FY27 budget changes:** White Stadium $10.5M to $135M (+$124.5M); Madison Park $45.6M to $100M; Mattahunt $4.2M to $16M. **Shrinks:** Shaw and Taylor Study and Design $50M to $2.2M; Mel King Academy Design $20.3M to $0.5M; Blackstone School Renovation $20M to $0.5M.

These are exactly the "slipped, grew or disappeared" signals the owner needs to explain to a school committee ([owner-questions.md](owner-questions.md) Q13).

## Quirks and traps

- `facility_id` is empty in FY24, FY25 and FY27, and populated in only 1 of 453 FY26 rows (the data dictionary example shows description text in that column, so FY26 may have a column shift; not investigated).
- FY26 header contains duplicate `LAT`/`LON` names (sqlite renames `LAT.1`, `LON.1`).
- `Expended` in FY24 can be negative (min -18,400).
- Project numbers are stable across years; project **titles and scope** change (restructures), so number is the safer link.

## Joins

`project_number` across the four plan years (exact); to buildings as in FY27 (name or coordinates).

## Owner questions it supports

Which promised projects were deferred or defunded; cost growth on current projects; is a school repeatedly "to be scheduled". [owner-questions.md](owner-questions.md) Q13.

## Open questions

- FY24's 29 alternate-only BPS rows lack project numbers; is there an official crosswalk?
- Do budget reductions reflect MSBA reimbursement being taken out of the city number? (not stated)
