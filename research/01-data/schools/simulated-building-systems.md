---
title: SIMULATED_building_systems.csv (18 systems per building, 2026 condition)
type: dataset
domain: schools
confidence: MEDIUM
sources: [../../../Grokathon-main/data/schools/SIMULATED_building_systems.csv]
related: [README.md, public-schools-buildbps-2015-16.md, simulated-building-attributes.md, simulated-cost-options.md, simulated-work-orders.md, data-traps.md]
updated: 2026-12-05
---

# SIMULATED_building_systems.csv

**Provenance: SIMULATED.** Synthetic 2024-25 condition assessment in the form of a facility condition assessment (FCA) register. The ratings are the real BuildBPS 2015-16 ratings "aged to 2026" by a rule plus noise (`CONDITION_BASIS`). Formats follow real practice so an agent could later run on BPS's real FCA data. **Do not present any finding as a real condition.**

- **Grain:** one row = one building system in one building. **Rows:** 2,538 = 141 x 18 exactly. **Columns:** 14. **Primary key:** (`BUILDING_ID`, `SYSTEM`), unique. FK `BUILDING_ID` 141/141 to master.
- **Candidate Object types:** `BuildingSystem` (the component, with install year and life) and `ConditionAssessment` (the rating event); in practice one Object `SystemAssessment` per row.

## Columns

| Group | Column | Meaning | Values |
|---|---|---|---|
| Key | `BUILDING_ID`, `SYSTEM` | 18 systems: Roof; Exterior walls & masonry; Windows & exterior doors; Boiler / heating plant; Heating distribution; Ventilation / air handling; Cooling; Controls / building automation; Electrical service; Lighting; Fire alarm & life safety; Fire sprinklers; Toilets & plumbing fixtures; Plumbing distribution; Elevator; Accessibility; Secure entry; Site paving, play areas & drainage | 141 each |
| Class | `SYSTEM_GROUP` | HVAC 5 systems, Envelope 3, Electrical 2, Life safety 2, Plumbing 2, and one each Conveying, Accessibility, Security, Site | 9 groups |
| Age | `INSTALL_OR_LAST_REPLACED` (1885-2025, mean 2002), `EXPECTED_LIFE_YRS` (15-75, 9 distinct) | Remaining life = install + life - 2026 | 224 null install (systems rated "not present" in 2015) |
| Condition | `CONDITION_1_TO_5`, `CONDITION_LABEL` | 1 Excellent 129, 2 Good 1,013, 3 Fair 628, 4 Poor 517, 5 Critical 251 | |
| Need | `DEFICIENCY` (86 distinct texts, e.g. "No cooling; classrooms exceed ..."), `URGENCY` | Both null exactly when condition is 1-2 (1,142 rows). Urgency: Within 5 years 628 (cond 3), Within 2 years 517 (cond 4), Immediate 251 (cond 5): **urgency is a pure function of the condition**, not independent information | |
| Cost | `REPAIR_COST_USD` (0-$40.9M, mean $438k, total $1.113B), `REPLACEMENT_COST_USD` ($17k-$68.2M, total $4.499B) | Repair never exceeds replacement; 129 rows have repair 0 | |
| Provenance | `ASSESSED_BY` (Consultant A 2024: 837; B 2024: 831; C 2025: 870), `CONDITION_BASIS`, `SOURCE` | Each building has exactly **3 consultants** (423 building-consultant pairs), one per system block | |

`CONDITION_BASIS` text: 'BuildBPS 2015 rating "Adequate" / "Minor" / "Moderate" / "Replace", aged to 2026 (simulated)' (1,671), '"; r..." suffix variants (172, truncated in the profile; a reset or replacement note)', 'BuildBPS 2015: not present' (122), and plain **'Simulated' (573, no real anchor)**. The 573 are all Cooling, Controls and Elevator (141 each, so 423; BuildBPS has no such fields) plus about 150 rows for the 10 buildings BuildBPS never assessed. Of those 573, 167 are Critical and 154 Poor: **a large share of the Critical count is invented outright, not aged from a real rating.**

## How it relates to the real 2015 ratings (roof example, verified)

| 2015 real roof rating | Simulated 2026 roof condition |
|---|---|
| Adequate (41) | Good 27, Fair 14 |
| Minor (50) | Good 31, Fair 19 |
| Moderate (17) | Poor 8, Fair 7, Excellent 1, Good 1 |
| Replace (17) | Poor 8, Excellent 3 (replaced since?), Good 2, Fair 1, Critical 3 |
| Not Present (6) | Critical 6 |

So the mapping is intentionally noisy. Across all systems, 122 rows rated "Not Present" in 2015 (85 sprinklers, 17 accessibility, 8 ventilation, 6 roof) become Poor (87) or Critical (35) in 2026, which inflates the counts: 115 of 141 buildings have at least one Critical system and the "Immediate" repair total is **$260.0M**; largest: Madison Park $25.3M, Boston Latin Academy $17.0M, English High $8.3M, Boston Green Academy $8.0M, Excel High $7.2M.

## Quirks and traps

- **Three consultants, three scales in the narrative docs** (see [docs/README.md](docs/README.md): the 30 FCA PDFs use 3 different rating scales). This CSV normalises to 1-5, hiding the scale mismatch an agent must resolve when reading the PDFs.
- `CONDITION_1_TO_5` is **higher = worse** (5 Critical). The opposite of star ratings; invert carefully.
- Cost is sum-able but includes systems at buildings that are Vacant (9 buildings) or not owned.
- `REPAIR_COST_USD = 0` occurs for exactly the 129 Excellent (condition 1) rows; Good (2) rows carry a repair cost but no deficiency text.
- Systems have **no link to work orders** in the data: boiler lockout tickets per building do not rise with a worse boiler condition (avg per building 5.4 / 7.8 / 7.4 / 9.6 / 6.3 for conditions 1-5). The two simulated files were generated independently; do not claim "work orders predict failing systems" from this data.
- Installation years run to 2025 while `CONDITION_BASIS` is a 2015 rating: a system can be "replaced 2020" yet the 2015 rating mapped to its condition.

## Joins

`BUILDING_ID` to master 141/141; (`BUILDING_ID`, `SYSTEM`) groups to `SIMULATED_cost_options` costing logic; `SYSTEM` to BuildBPS `SMMA_FA_*` columns by name (Roof to `Roof_Membrane`, Windows to `Windows`, Boiler to `Boilers`, Ventilation to `Ventilation_Distribution_Systems`, Fire sprinklers to `FP_Sprinklers`, Accessibility to `Accessibility`); no key, mapping is by convention.

## Owner questions it supports

What is failing now and what will it cost; which buildings have multiple Critical systems that justify a bundled project; compare repair vs replace per system; accelerated-repair eligibility (roof, windows, boiler). [owner-questions.md](owner-questions.md) Q1, Q2, Q5, Q8, Q14.

## Open questions

- Which rule ages 2015 ratings to 2026 (noise model not published)?
- Are repair costs scaled by GSF? (replacement costs appear to scale with area at about $892/sf for whole-building options; see [simulated-cost-options.md](simulated-cost-options.md).)
