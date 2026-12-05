---
title: External data that joins to the hackathon data
type: hub
domain: cross
confidence: MEDIUM
sources: [top-10.md]
related: [top-10.md, ../README.md]
updated: 2026-12-05
---

# External data (beyond the hackathon files)

Public sources found and **tested by live call on 2026-12-05**, with join keys, tested match rates against the hackathon bridge and school tables, and integration effort. Hackathon baseline: [bridges](../../../Grokathon-main/data/bridges/README.md), [schools](../../../Grokathon-main/data/schools/README.md). Labels: everything here is real public data; any join result is DERIVED by this research, not by the organizers.

Start with [top-10.md](top-10.md).

## Bridges
- [massdot-live-bridge-layer.md](bridges/massdot-live-bridge-layer.md): MassDOT live bridge points, 200/200 join, posting drift vs NBI.
- [massdot-highway-projects.md](bridges/massdot-highway-projects.md): 24k project lines with cost and status.
- [fema-nfhl-flood-zones.md](bridges/fema-nfhl-flood-zones.md): flood zone per bridge, Western MA gap.
- [noaa-atlas14-and-storms.md](bridges/noaa-atlas14-and-storms.md): design rainfall to contextualise storm events.
- [usgs-streamgages.md](bridges/usgs-streamgages.md): stream gage peaks.
- [massdot-road-network-context.md](bridges/massdot-road-network-context.md): AADT, road inventory, culverts, snow routes.
- [fhwa-unit-costs-and-infobridge.md](bridges/fhwa-unit-costs-and-infobridge.md): replacement cost per ft2, InfoBridge.
- [ntad-nbi-arcgis.md](bridges/ntad-nbi-arcgis.md): federal NBI feature service (duplicates the CSV).
- [massgis-statewide-services.md](bridges/massgis-statewide-services.md): MassGIS server, untested layers.

## Schools
- [e2c-dese-school-metrics.md](schools/e2c-dese-school-metrics.md): attendance, accountability, class size by DESE code.
- [e2c-school-attending-children.md](schools/e2c-school-attending-children.md): resident children by sector (Boston).
- [boston-climate-ready-flood-and-vulnerability.md](schools/boston-climate-ready-flood-and-vulnerability.md): flood and social vulnerability per school.
- [boston-building-permits.md](schools/boston-building-permits.md): permits, plus the no-AC-data finding.
- [boston-urban-heat-and-tree-canopy.md](schools/boston-urban-heat-and-tree-canopy.md): heat layers (not downloaded).
- [census-acs-and-population-projections.md](schools/census-acs-and-population-projections.md): ACS (key needed), Donahue, births.
- [nces-ccd-urban-institute.md](schools/nces-ccd-urban-institute.md): NCES CCD (low value).
- [msba-and-other-dead-ends.md](schools/msba-and-other-dead-ends.md): MSBA, EJScreen removal, data that does not exist publicly.

## Samples
[samples/](samples/): eight tiny JSON responses (all under 3 KB) from the tests.

## Open questions
- No source was found for per-school HVAC/AC, roof age or lead-in-water; confirm with BPS.
- A common lat/lon converter (NBI DDMMSSss to decimal) should live in one shared helper for all spatial joins.
