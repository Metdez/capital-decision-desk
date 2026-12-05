---
title: Top 10 extra data sources ranked by value over effort (one-day build)
type: document-set
domain: cross
confidence: MEDIUM
sources: [bridges/massdot-live-bridge-layer.md, schools/e2c-dese-school-metrics.md]
related: [README.md]
updated: 2026-12-05
---

# Top 10: value divided by effort

Value = how much it changes an owner decision, scaled by tested match rate. Effort = minutes to integrate. All endpoints below were **called live on 2026-12-05 without credentials** unless noted.

| # | Source | Track | Tested match | Effort | Why it ranks |
|---|---|---|---|---|---|
| 1 | [MassDOT live Bridges layer](bridges/massdot-live-bridge-layer.md) | Bridges | 200/200 | 15 min | Live posting/closure and deficiency flags; about 10 bridges disagree with the NBI snapshot. Cleanest join in the whole set |
| 2 | [Climate Ready Boston flood + social vulnerability](schools/boston-climate-ready-flood-and-vulnerability.md) | Schools | 12 schools in 1% flood zone; 140/141 tract hits | 20 min | Real resilience flag and equity weight per building, both visual and defensible |
| 3 | [DESE E2C per-school metrics](schools/e2c-dese-school-metrics.md) | Schools | 99-116 of 122 | 20 min | Chronic absence, accountability tier, class size: equity and utilisation signals that tie-break repairs |
| 4 | [MassDOT Highway Projects](bridges/massdot-highway-projects.md) | Bridges | 48/200 exact, 160/200 near | 25 min | "Already in a funded project?" plus independent cost estimates; prevents duplicate recommendations |
| 5 | [Boston building permits](schools/boston-building-permits.md) | Schools | 124/141 fuzzy | 20 min | Real work history to audit the simulated backlog; also the honest finding that no AC data is public |
| 6 | [FEMA NFHL flood zone](bridges/fema-nfhl-flood-zones.md) | Bridges | 135 resolved, 27 in SFHA, 60 empty (Western MA) | 15 min | Flood x scour x condition priority list. Must not treat the empty Western MA rows as safe |
| 7 | [School Attending Children](schools/e2c-school-attending-children.md) | Schools | city level | 10 min | Real decline in Boston resident children (-12% in 2 years) versus the SIMULATED projection |
| 8 | [FHWA replacement unit costs](bridges/fhwa-unit-costs-and-infobridge.md) | Bridges | statewide numbers | 10 min | Top-down cost sanity check (MA about 607 and 807 USD per ft2; verify alignment) |
| 9 | [NOAA Atlas 14](bridges/noaa-atlas14-and-storms.md) | Bridges | any lat/lon | 10 min | Gives the storm-event file a return-period meaning for post-flood triggers |
| 10 | [Donahue projections and births](schools/census-acs-and-population-projections.md) | Schools | town level | 20-30 min | Defensible external benchmark for any enrollment projection; direct file URL not located yet |

## Skip for a one-day build
USGS gages (30+ min, uncertain gage proximity), MassDOT road/traffic layers (marginal over NBI ADT), NTAD NBI service (duplicates the CSV), NCES CCD (duplicates DESE), InfoBridge (no API found), EJScreen (removed from EPA), Boston heat layers (not downloaded). See each file.

## Suggested one-day order
Morning: 1, 4, 6 for bridges; 2, 3, 5 for schools (about 2 hours total). Afternoon: 7 and 8 as narrative checks on the SIMULATED data; demo slide of "real vs simulated disagreement".

## Open questions
- Value weights are my judgment, not measured against judges' rubric.
- Match rates are fuzzy or spatial for #4, #5, #6; manual review of a sample is advised before showing numbers.
