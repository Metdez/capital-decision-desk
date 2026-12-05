---
title: FEMA National Flood Hazard Layer point query
type: dataset
domain: bridges
confidence: MEDIUM
sources: [https://hazards.fema.gov/arcgis/rest/services/public/NFHL/MapServer/28, ../samples/fema_nfhl_zone_sample.json]
related: [../README.md, noaa-atlas14-and-storms.md, usgs-streamgages.md, ../../../../Grokathon-main/data/bridges/DERIVED_bridges.csv]
updated: 2026-12-05
---

# FEMA NFHL flood zone per bridge

**What:** Effective FEMA flood hazard polygons. Query layer 28 (Flood Hazard Zones) with the bridge lat/lon; returns `FLD_ZONE`, `ZONE_SUBTY`, `SFHA_TF`. No auth (tested). Note the hackathon `LAT_016`/`LONG_017` are DDMMSSss / DDDMMSSss, not decimal degrees; convert first.

## Tested on all 200 bridges (6 parallel threads, about 2 min)
| Result | Count |
|---|---|
| Zone X (minimal hazard) | 108 |
| Zone AE (1% annual chance, SFHA) | 26 |
| Zone AO | 1 |
| No polygon returned | 60 (**all 60 are District 01, Western MA**) |
| Timeout/error | 5 |

- 27 of the 135 bridges that returned a zone (20%) sit in a Special Flood Hazard Area. Cross with NBI `SCOUR_CRITICAL_113`: 6 SFHA bridges carry NBI Item 113 scour codes 4-7 (scour critical or susceptible; code meaning from the FHWA coding guide, unverified here), 12 have N (not over water) and 9 have 8 (stable), which is the useful "flood x scour x condition" priority list.
- **Caveat:** the 60 empty results are almost certainly "layer has no effective digital coverage at that point" for Western MA, **not** "no hazard". Do not show them as safe. Cause not verified.
- Sample: [fema_nfhl_zone_sample.json](../samples/fema_nfhl_zone_sample.json). Join key: structure number to lat/lon. Effort 15 min.

## Open questions
- Why Western MA returns no polygons (coverage gap, different layer, or points outside polygons because bridges sit over the stream centerline).
- Whether the 5 errors are rate limits (FEMA's server is slow; retry with backoff).
