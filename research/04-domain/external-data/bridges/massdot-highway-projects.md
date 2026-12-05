---
title: MassDOT Highway Projects feature service (planned and active work)
type: dataset
domain: bridges
confidence: HIGH
sources: [https://gis.massdot.state.ma.us/arcgis/rest/services/Projects/HighwayProjects/FeatureServer/0, ../samples/massdot_highway_projects_sample.json]
related: [../README.md, ../top-10.md, ../../../../Grokathon-main/data/bridges/DERIVED_projects.csv, ../../../../Grokathon-main/data/bridges/DERIVED_unit_costs.csv]
updated: 2026-12-05
---

# MassDOT Highway Projects layer

**What:** 24,026 project lines with description, status (COMPLETE 875 / DESIGN 582 / CONSTRUCTION 491 in a 200-bridge spatial sample), `EstimatedTotalContractCost`, `ScheduledAdDate`, `PrcApprovedDate`, `DesignStatus`, contractor, bid-opened date, NTP date, program. It is far larger than the 61-project design-build PDF in `DERIVED_projects.csv`.

- Format: ArcGIS REST JSON, no auth (tested).
- **Join (tested two ways):**
  1. Text: `Descriptn LIKE '%B-16-017%'` (BR. DEPT. NO. with dashes) matched **48 of 200** bridges. Precise, low recall (many descriptions name only the road).
  2. Spatial: any project line within 150 m of the NBI point matched 160 of 200; 97 of those mention "bridge". High recall, **needs human review** (a road project near a bridge is not necessarily bridge work).
- Owner question: "is this bridge already in a funded project?" Avoids recommending repairs that are already scheduled, and gives an independent cost estimate (e.g. B-16-107 Canterbury St rehab, design, about 5.17 M USD) to compare against `DERIVED_unit_costs`.
- Integrate: 25 min (text match first, spatial as a "possible" tier).

## Open questions
- `IsFunded` and `Program` semantics were not read.
- How often MassDOT refreshes it.
