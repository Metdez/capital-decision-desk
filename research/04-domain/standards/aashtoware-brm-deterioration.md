---
title: AASHTOWare Bridge Management (BrM) - Markov deterioration and element health models
type: standard
domain: bridges
confidence: MEDIUM
sources: [https://www.fhwa.dot.gov/bridge/management/FHWA_BMS_workbook_1120.pdf, https://www.aashtoware.org/products/bridge/bridge-management, https://ifactoryapp.com/industries/infrastructure-management/bridge-management-system-bms-aashtoware-pontis, https://www.youtube.com/watch?v=zMFi2SURc5Y]
related: [./aashto-mbei-elements.md, ./nbi-snbi.md, ../../01-data/bridges/README.md]
updated: 2026-12-05
---

# AASHTOWare BrM (successor to Pontis) deterioration models

**What it is.** The AASHTO-licensed bridge management system most state DOTs use for element-level inventory, deterioration forecasting, life-cycle cost analysis (LCCA), and program optimization. MassDOT's handbook refers to AASHTOWare element reports and "ELBID (formerly PONTIS Core Element Data)".

**Models (FHWA BMS workshop workbook, AASHTO BrM 7.x release video):**
- Element deterioration is input as **median years in each condition state**, converted to annual transition probabilities (share of quantity moving to the next worse state each year). An optional "shaping parameter" bends the curve. Profiles can differ by environment and protective system.
- Classic **Markov chain**: transition matrix per element and environment, derived by counting condition-state changes between inspections; memoryless (ignores age).
- General Condition Rating (GCR, the 0-9 NBI ratings) has its own deterioration profiles (years per rating).
- **NBI conversion:** BrM can derive NBI 0-9 ratings from element condition states using per-element NBI relative weights.

## How we can use it (1-day)
`DERIVED_rating_history.csv` (4,814 rows, NBI years back to 1992) supports an **empirical GCR transition table**: count year-over-year moves of deck/superstructure/substructure ratings, compute the share that dropped one point per N years. That is a defensible, explainable forecast ("median time at rating 5 is X years in our 200 bridges") and is the same idea as BrM's GCR profile. Do not claim it is BrM-calibrated. `DERIVED_elements.csv` is a single snapshot, so element Markov fitting is not possible from it alone.

## Machine-readable artifacts
- None open. BrM is licensed software. Open Python Markov fitting is trivial (numpy). Existing open repos for bridge deterioration were not searched; belongs to the open-source agents.

## Use in a 1-day build
**Use the concept, not the product.** Later: calibrate to MassDOT's actual BrM profiles if obtainable.

## Open questions
- Does MassDOT use BrM or an older Pontis build? Handbook mentions "4D" for data entry; details not read.
- Default BrM weights and median-year values are not public in sources found.
