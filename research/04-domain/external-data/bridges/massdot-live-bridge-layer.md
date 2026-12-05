---
title: MassDOT live Bridges layer (ArcGIS feature service)
type: dataset
domain: bridges
confidence: HIGH
sources: [https://gis.massdot.state.ma.us/arcgis/rest/services/Roads/Bridges/FeatureServer/0, ../samples/massdot_bridges_join_sample.json]
related: [../README.md, ../top-10.md, ../../../../Grokathon-main/data/bridges/DERIVED_bridges.csv]
updated: 2026-12-05
---

# MassDOT live Bridges layer

**What:** MassDOT's own bridge point layer: 8,465 records (more than NBI's about 5,300 because it includes municipal and small structures). Fields include overall condition, structurally deficient flag, deck/super/sub/culvert condition, inspection date, **posting status** (Open, Posted, Closed), owner, NHS, 5/3/2-axle postings, years old. `dateModified` was 2026-12-03 at test time, so it is fresher than the 2025 NBI snapshot.

- URL: `https://gis.massdot.state.ma.us/arcgis/rest/services/Roads/Bridges/FeatureServer/0/query`
- Format: ArcGIS REST JSON/GeoJSON, 2,000 records per page. **Tested: no auth, no key.** Rate limits not documented; 8,465 rows pulled in 5 requests without trouble.
- **Join key (tested):** `bridgeDepartmentNumber` (e.g. `B16017`) + `bridgeIdentificationNumber` (BIN, e.g. `4WY`) equals `STRUCTURE_NUMBER_008` characters 1-6 and 7-9. **Match rate: 200 of 200** hackathon bridges.
- Owner question strengthened: "which bridges need action now". It is the live state a MassDOT owner trusts.

## What the test found (real, DERIVED from our join)
- Condition code mapping looks like NBI condition class: `6` = 115 bridges, `9` = 47, `4` = 38. This matches the hackathon mix of 50 Good / 111 Fair / 39 Poor only roughly; **the code meaning is not documented in the layer, so verify before use** (unverified).
- `structurallyDeficient` = YES for 38 bridges, NO for 162.
- Posting status vs NBI Item 41 (`OPEN_CLOSED_POSTED_041`): about 10 of 200 bridges disagree (e.g. NBI "A" open but live layer "Closed" or "Posted For Load"). That is a concrete "NBI snapshot is stale" finding for the demo. Counts: live layer shows 6 Closed and 22 Posted of 200.
- Sample: [massdot_bridges_join_sample.json](../samples/massdot_bridges_join_sample.json).

## Integrate (about 15 min)
Page the layer, build key = `dept + BIN`, left-join to `DERIVED_bridges`. Add columns `LIVE_POSTED`, `LIVE_OVERALL_CONDITION`, `LIVE_INSPECTION_DATE`. Raise an Action ("verify posting") when live and NBI disagree.

## Open questions
- Exact meaning of `overallCondition` codes 4/6/9 (a MassDOT coding, not NBI 0-9 rating?).
- Whether the layer is the public view of MassDOT's internal system of record or a periodic export (dateModified is identical on all sampled rows, suggesting a bulk refresh).
