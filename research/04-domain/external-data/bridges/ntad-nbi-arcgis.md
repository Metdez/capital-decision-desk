---
title: BTS/NTAD National Bridge Inventory feature service
type: dataset
domain: bridges
confidence: MEDIUM
sources: [https://geo.dot.gov/server/rest/services/Hosted/National_Bridge_Inventory/FeatureServer/0]
related: [../README.md, massdot-live-bridge-layer.md, ../../../../Grokathon-main/data/bridges/stretch/PUBLIC_nbi_massachusetts_full_2025.txt]
updated: 2026-12-05
---

# BTS NTAD NBI feature service

**What:** Nationwide NBI points on the federal geo.dot.gov ArcGIS server. Massachusetts filter `state_code='25'` returned **5,281** rows vs 5,311 in the hackathon `stretch/` file (30 fewer: likely a different NBI year or filtering, unverified).

- URL: `https://geo.dot.gov/server/rest/services/Hosted/National_Bridge_Inventory/FeatureServer/0/query` (tested, no token). Note the sibling `National_Bridge_Inventory_DS` path requires a token.
- Field names are **truncated shapefile-style** (`structure_`, `adt_029`, `scour_crit`, `lowest_rat`, `deck_area`), so the SQL column map differs from the hackathon CSV. `structure_` = `STRUCTURE_NUMBER_008` (tested for `B160174WYDOTNBI`, returned the same ADT 41,951 and year built 1950).
- Value: **adds nothing the hackathon CSV does not already have**, except spatial querying and future years. Useful only if you want a live "pull any MA bridge" demo or to extend beyond MA. Effort 10 min.

## Open questions
- NBI vintage in this service (the `date` field exists but was not read).
- Why 5,281 vs 5,311.
