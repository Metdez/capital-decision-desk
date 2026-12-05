---
title: SIMULATED_building_attributes.csv (capacity, use, FCI)
type: dataset
domain: schools
confidence: MEDIUM
sources: [../../../Grokathon-main/data/schools/SIMULATED_building_attributes.csv]
related: [README.md, derived-school-buildings.md, simulated-building-systems.md, simulated-cost-options.md, data-traps.md]
updated: 2026-12-05
---

# SIMULATED_building_attributes.csv

**Provenance: SIMULATED.** Synthetic stand-in for the owner's internal building register. Not real conditions of real schools. Real building identities (ids, names) are used; capacity, status and FCI are invented.

- **Grain:** one row = one building. **Rows:** 141. **Columns:** 6. **Primary key and foreign key:** `BUILDING_ID` (141/141 match master, 1:1).
- **Candidate Object type:** extra properties on `Building` (`designCapacity`, `useStatus`, `fci`); the FCI is also a derived metric.

## Columns

| Column | Meaning | Values |
|---|---|---|
| `BUILDING_ID` | Key | |
| `DESIGN_CAPACITY_SIM` | Student capacity | 60-3,720, mean 510 (81 distinct values: appears rounded to classroom multiples) |
| `BUILDING_STATUS_SIM` | Use: Occupied - school 111, Administrative/other use 12, Vacant 9, Swing space 5, Leased to partner 4 | |
| `FCI_SIM` | Facility Condition Index = repair cost / replacement cost, lower is better | 0.046-0.577, mean 0.269, quartiles 0.197 / 0.259 / 0.341; 49 buildings above 0.30, 5 above 0.50 |
| `YEAR_BUILT_IS_SIMULATED` | True for the 5 buildings whose real `YEAR_BUILT` is null | 136 False, 5 True |
| `SOURCE` | Constant `SIMULATED` | |

## How FCI was built (verified)

`FCI_SIM` equals the sum over the 18 systems of `REPAIR_COST_USD` divided by the sum of `REPLACEMENT_COST_USD` from [SIMULATED_building_systems](simulated-building-systems.md), within 0.0005 (rounding) for all 141 buildings. It is therefore **a restatement of the systems file**, not independent evidence; do not use both as two signals. The "replacement cost" denominator is the sum of 18 component replacement costs (district total $4.50B), not a whole-building replacement value, so FCI is not on the industry scale (a typical FCI of 0.10 / 0.30 / 0.60 thresholds for good, fair, poor would call 49 buildings "poor-ish" here, but the thresholds are a convention to be set by the owner).

## Profile and relationships

- Correlation FCI with building age (2026 - `YEAR_BUILT`): +0.41 (n=136). With 2015 BuildBPS overall condition: Excellent 0.17, Good 0.24, Fair 0.30, Poor 0.44, Not Assessed 0.32 mean FCI, consistent with the real ordering.
- Correlation FCI with low-income share: -0.10 (n=111), with 2023 site EUI: -0.16 (n=118). Condition is **not** concentrated in poorer schools in this synthetic data; do not tell an equity story from FCI alone.
- Top FCI: Community Academy (0.577), Dudley Street Neighborhood School (0.538, status "Leased to partner"), Henderson Inclusion (0.529), Snowden at Copley 022B (0.522, "Administrative/other use"), Kennedy Academy 11-12 (0.515).
- Utilization = `ENROLLMENT_SY2026` / `DESIGN_CAPACITY_SIM` over the 88 buildings with a unique DESE code and enrollment: median 0.86; 20 below 0.60; **34 above 1.00** (over capacity on paper). Overcapacity is partly an artefact of simulated capacity and shared codes.

## Quirks and traps

- `BUILDING_STATUS_SIM` disagrees with real `PROPERTY_STATUS_2015` in places: 3 Vacant buildings are Owned, 1 "Occupied - school" is In Construction. Real status is 2015; simulated status is "now".
- 9 Vacant buildings (e.g. Dickerman, Endicott, Hamilton, Stone, Frederick, Greenwood) still receive all four cost options and 18 system rows. Exclude by status before ranking or the agent will propose capital for buildings with no occupants.
- FCI is **recomputable**; changing a system's repair cost silently changes it. Treat as a view, not a stored fact, in the ontology.

## Joins

`BUILDING_ID` 1:1 to master (141/141). Same key as the other three building-level simulated files.

## Owner questions it supports

Rank by FCI; right-size (utilization); which vacant or swing buildings are disposition candidates; use mix. [owner-questions.md](owner-questions.md) Q1, Q6, Q8.

## Open questions

- What is the intended FCI threshold policy (Boston's own FCI definitions are not in the pack)?
- How was design capacity generated (rounding rule)? Not stated.
