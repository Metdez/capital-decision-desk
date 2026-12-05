---
title: Facility Condition Index (FCI) definition and thresholds
type: standard
domain: schools
confidence: MEDIUM
sources: [https://zenithsoftware.ca/facility-condition-assessment-municipal, https://www.schoolleaders.com/insights/facility-condition-index-california-school-district-fci-guide, https://portfoliq.ai/blog/fci-facility-condition-index, https://canada.corenetglobal.org/Go.aspx?c=BlogViewer&BlogKey=b37c5bbb-26ed-4797-aaed-d69e44d75dcb, ../../../Grokathon-main/data/schools/DATA_DICTIONARY.md]
related: [./astm-e1557-uniformat-ii.md, ./msba-963-cmr-2.md, ./mapping-to-hackathon-data.md]
updated: 2026-12-05
---

# Facility Condition Index

**Definition.** FCI = cost of deferred maintenance (repair/renewal needs) / current replacement value (CRV). Lower is better. Traced to a 1991 NACUBO publication; APPA uses the same bands.

| FCI | Band (common convention) |
|---|---|
| 0-5% | Good |
| 5-10% | Fair |
| 10-30% | Poor |
| over 30% | Critical (often a replace-vs-renovate trigger) |
These are conventions, not law. The **numerator varies**: classic = deferred maintenance only; many public bodies also include 5-year renewal needs. Always state which one. MSBA does not (as verified) define an FCI threshold in 963 CMR 2.00; unverified.

## Hackathon mapping
- `SIMULATED_building_attributes.FCI_SIM` is a **simulated** FCI: label it so on screen.
- We can recompute a derived FCI from `SIMULATED_building_systems`: numerator = sum of `REPAIR_COST_USD` for systems where `CONDITION_1_TO_5 >= 4` (or all deficiencies, state the choice); denominator = sum of `REPLACEMENT_COST_USD` over systems (note: a system-level sum is not whole-building CRV; true CRV is $/GSF x `TOTAL_GSF`). Show the formula in the UI. Compare derived vs `FCI_SIM` as a data-quality check.
- `SIMULATED_cost_options` gives renovate vs replace cost ranges: the standard FCI-vs-new-construction cost comparison (rule of thumb, unverified: replacement considered when renovation cost exceeds a large share of new-build cost).

## Machine-readable artifacts
None needed.

## Use in a 1-day build
**Adopt now:** one transparent function plus bands; document the numerator choice.

## Open questions
- BPS or MSBA preferred numerator and any adopted thresholds: not found.
- CRV source for BPS buildings (cost per GSF) is not in the data.
