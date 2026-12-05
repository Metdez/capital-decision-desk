---
title: Boston BERDO 2.0 - emissions standards and deadlines
type: standard
domain: schools
confidence: MEDIUM
sources: [https://www.boston.gov/departments/environment/berdo, https://greencalculus.com/standards/boston-berdo, https://www.abettercity.org/assets/images/berdo%202.0%20session%20%20abc%20%20%202%205%2024.pdf, https://1stgreenchoice.com/benchmarking-laws/boston-berdo, https://bcesg.org/wp-content/uploads/2026/11/boston-berdo-2-0-building-emissions-compliance-guide-quick-card.pdf, ../../../Grokathon-main/data/schools/energy_berdo/PUBLIC_berdo_schools_2023.csv]
related: [./energy-star-eui.md, ./mapping-to-hackathon-data.md, ./facility-condition-index.md]
updated: 2026-12-05
---

# BERDO 2.0 (Building Emissions Reduction and Disclosure Ordinance)

**Authority.** City of Boston ordinance (2021 amendment, "BERDO 2.0"); regulated by the Air Pollution Control Commission / Environment Department.

**Verified on boston.gov:** covers non-residential buildings of 20,000 sf or larger and residential of 15+ units; owners report prior-year energy and water by **May 15** each year; third-party verification exists; emissions standards start in **2025 or 2030 depending on size**; net zero expected by 2050.

**From secondary sources (consistent across several, not on the official page snippet):**
- 35,000 sf or larger: standards from 2025; 20,000-34,999 sf: from 2030.
- **Education** use standard (kg CO2e per sf per year): 3.9 (2025-29), 2.4 (2030-34), 1.8 (2035-39), 1.2 (2040-44), 0.6 (2045-49), 0 (2050+). (A Better City / GreenCalculus table of ordinance Table 1.)
- Alternative Compliance Payment **$234 per tonne CO2e** over the standard.
- 2026 reporting deadline reportedly extended to Aug 15 (one source only, unverified).

## Hackathon mapping and a killer derived metric
`DERIVED_school_buildings.GHG_MTCO2E_2023` and `BERDO_GROSS_FLOOR_AREA_SF_2023`:
- intensity (kg/sf) = GHG_MTCO2E * 1000 / GFA
- excess tonnes = max(0, (intensity - 3.9) * GFA / 1000) for 2025-29
- exposure ($) = excess tonnes * 234.
Label as **derived estimate**, since BERDO uses its own emission factors and building-type use splits (BPS buildings may have mixed uses), and 2023 emissions are not 2025-29 compliance data. Raw BERDO columns: `BERDO_ID`, `Tax_Parcel_ID`, `Largest_Property_Type`, `Compliance_Status`, `BERDO_Report_Status`, `Estimated_Total_GHG_Emissions__` etc. Joins to schools use address (`BERDO_LINK_METHOD`).

## Machine-readable artifacts
Boston publishes BERDO data on Analyze Boston (CKAN); that is where our CSVs came from. No ontology.

## Use in a 1-day build
**Adopt** as a rule set: it makes the Schools track about money and law, not just condition. Ties to Actions (e.g. "approve boiler-to-heat-pump project to reduce ACP").

## Open questions
- Official ordinance Table 1 and ACP value should be re-read on boston.gov or the regulations PDF before the demo.
- Municipal-building compliance options (e.g. whether BPS gets different treatment) not checked.
