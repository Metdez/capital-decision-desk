---
title: ASTM E1557 UNIFORMAT II building elements classification
type: standard
domain: schools
confidence: MEDIUM
sources: [https://store.astm.org/e1557-05.html, https://assetlab.ca/glossary/uniformat-classification, https://www.rsmeans.com/resources/uniformat-ii, https://www.scribd.com/document/392058146/Astm-Uniformat-Ll]
related: [./facility-condition-index.md, ./mapping-to-hackathon-data.md, ./realestatecore.md]
updated: 2026-12-05
---

# ASTM E1557 / UNIFORMAT II

**What it is.** A functional classification of building elements (what an element does, not its trade). Hierarchy: Level 1 major groups, Level 2 group elements, Level 3 individual elements, optional Level 4 sub-elements. FCAs and capital plans commonly report cost by UNIFORMAT. ASTM store page (E1557-05) states Levels 1-3 plus a suggested Level 4. Current ASTM edition year was not verified (store page found was 2005 edition; later editions likely exist, unverified).

**Level 1 codes:** A Substructure, B Shell, C Interiors, D Services, E Equipment & Furnishings, F Special Construction & Demolition, G Building Sitework.

## Proposed mapping of our 18 `SIMULATED_building_systems.SYSTEM` values
(L2/L3 codes below are from memory of the standard's structure and **unverified**; confirm against the ASTM table before publishing.)
| Our SYSTEM | Our SYSTEM_GROUP | UNIFORMAT L1 | Likely L2 |
|---|---|---|---|
| Roof | Envelope | B Shell | B30 Roofing |
| Exterior walls & masonry | Envelope | B Shell | B20 Exterior Enclosure |
| Windows & exterior doors | Envelope | B Shell | B20 Exterior Enclosure |
| Boiler / heating plant | HVAC | D Services | D30 HVAC |
| Heating distribution | HVAC | D Services | D30 HVAC |
| Ventilation / air handling | HVAC | D Services | D30 HVAC |
| Cooling | HVAC | D Services | D30 HVAC |
| Controls / building automation | HVAC | D Services | D30 HVAC |
| Plumbing distribution; Toilets & fixtures | Plumbing | D Services | D20 Plumbing |
| Fire sprinklers; Fire alarm & life safety | Life safety | D Services | D40 Fire Protection (alarm is D50 Electrical in some lists) |
| Electrical service; Lighting | Electrical | D Services | D50 Electrical |
| Elevator / vertical access | Conveying | D Services | D10 Conveying |
| Accessibility; Secure entry | Accessibility/Security | mixed (C Interiors / B Shell / D50) | cross-cutting |
| Site paving, play areas & drainage | Site | G Building Sitework | G20 Site Improvements |
Note `Accessibility` and `Security` are not UNIFORMAT concepts; they are cross-cutting concerns, so tag them as `concern` not `system`.

## Machine-readable artifacts
None official (ASTM is paywalled). Open lists of UNIFORMAT codes exist but license is unclear (unverified). Hand-build a 18-row lookup.

## Use in a 1-day build
**Adopt the L1/L2 letters as a column** (`uniformat_l1`, `uniformat_l2`) on `BuildingSystem`; cheap and recognized by FCA authors. Do not buy the standard.

## Open questions
- Verify L2 codes (e.g. is Fire alarm D40 or D50) with a licensed copy or an open FCA that cites the table.
