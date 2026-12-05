---
title: FHWA bridge replacement unit costs and LTBP InfoBridge
type: dataset
domain: bridges
confidence: MEDIUM
sources: [https://www.fhwa.dot.gov/bridge/nbi/sd2025.cfm, https://infobridge.fhwa.dot.gov/, https://infobridge.fhwa.dot.gov/Content/Documents/Asset_Valuation_Calculation.pdf]
related: [../README.md, ../../../../Grokathon-main/data/bridges/DERIVED_unit_costs.csv]
updated: 2026-12-05
---

# FHWA replacement unit costs and InfoBridge

## Unit costs (HTML table, per state)
- Page: <https://www.fhwa.dot.gov/bridge/nbi/sd2025.cfm> (fetched). National average replacement cost is **$393/ft2 for NHS** and **$410/ft2 for non-NHS** bridges. The Massachusetts rows read **$607/ft2 (NHS, 214 Poor bridges, 3,672,183 ft2)** and **$807/ft2 (non-NHS, 287 Poor bridges, 1,445,334 ft2)**. I read these from a text strip of the page and could not fully verify the column alignment (MEDIUM). Rehabilitation is assumed at 68% of replacement.
- Use: a top-down cost check on any "replace" recommendation: `DECK_AREA` (in the bridge file) times unit cost. Compare to the 553 real bid items in `DERIVED_unit_costs`. Effort 10 min (hard-code two numbers with citation).

## InfoBridge
- Web portal with historical NBI, deterioration models (base, ML, survival), asset valuation, bridge deck preservation tool. **No public documented REST API found**; data are downloadable through the UI (not tested). The deterioration curves would strengthen "predicted year to Poor", but the hackathon already ships 1992-2025 rating history, so you can fit your own model in less time than scraping.
- Effort: portal exploration 30+ min; low priority.

## Open questions
- Column mapping of the MA rows (verify on the page before citing).
- Whether InfoBridge has any export endpoint usable by script.
