---
title: MassDOT road, traffic, culvert and crash layers
type: dataset
domain: bridges
confidence: MEDIUM
sources: [https://gis.massdot.state.ma.us/arcgis/rest/services/Roads, https://gis.massdot.state.ma.us/arcgis/rest/services/Assets]
related: [../README.md, massdot-live-bridge-layer.md, ../../../../Grokathon-main/data/bridges/DERIVED_bridges.csv]
updated: 2026-12-05
---

# MassDOT road network context layers

All on the same ArcGIS server as the live bridge layer, **no auth** (service lists and counts tested; spatial joins to the 200 bridges not tested).

| Layer (path) | Rows | Adds | Join |
|---|---|---|---|
| `Roads/TrafficInventoryYearEnd` | 195,469 lines | AADT, truck share (`Av_Pct_SUT`, `Av_Pct_CT`), K and D factors, year | spatial / route measure; NBI already has `ADT_029` and a truck percentage item, so it adds only freshness and directional split |
| `Roads/TrafficCountLocations` | 4,708 pts | count station metadata | spatial |
| `Roads/RoadInventory` | 505,322 lines | functional class, truck network (`Trk_Netwrk`, `Truck_Rte`), surface width, speed, city-maintained flag | spatial; supports detour/criticality scoring |
| `Roads/SnowRoutes` | 6,529 | winter priority route | spatial; ties to the winter restrictions in `SIMULATED_crews_calendar` |
| `Assets/Culverts` | 6,043 pts | shape, material, barrels, drainage area, percent bankfull | spatial; NBI culvert bridges (span over 20 ft) overlap partly |
| `Roads/CrashClusters` | 206 polygons | top crash clusters 2021-2023 | spatial; weak link to bridge condition |

- Owner question: criticality (traffic x truck share x detour) for ranking. NBI already has `DETOUR_KILOS_019` and ADT, so marginal gain is small for a one-day build. Effort 30-60 min for a spatial join.
- Not found: a public MassDOT bridge **maintenance work order** feed; those remain SIMULATED in the hackathon.

## Open questions
- Best join method from NBI point to road segment (route_id measure vs nearest).
- Whether TruckNetwork MapServer (no FeatureServer) is worth a map-only overlay.
