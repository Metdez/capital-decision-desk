---
title: MassGIS ArcGIS server (towns, hydrography, FEMA, DEP layers)
type: dataset
domain: cross
confidence: LOW
sources: [https://arcgisserver.digital.mass.gov/arcgisserver/rest/services]
related: [../README.md, fema-nfhl-flood-zones.md]
updated: 2026-12-05
---

# MassGIS services

- Reachable without auth (HTTP 200). Folder list includes `FEMA`, `DEP`, `DCR`, `LiDAR`, `Transportation`, `GeocodeServices` (MassGIS composite geocoder), `MEMA`, `DPH`, `DOEServices`.
- **Not tested beyond the folder list.** Candidate layers (names unverified): town boundaries, DEP hydrography and wetlands, state FEMA flood layer (may fill the Western MA gap in [fema-nfhl-flood-zones.md](fema-nfhl-flood-zones.md)), 2020 LiDAR elevation.
- The hackathon already decodes town from `PLACE_CODE_004` via Census, so town boundaries add little. Value is the possible flood coverage in Western MA and the geocoder for school addresses. Effort 30-60 min of service discovery. The older host `gisprodmaps.mass.gov` no longer resolves.

## Open questions
- Which FEMA subfolder service covers District 01 bridges.
