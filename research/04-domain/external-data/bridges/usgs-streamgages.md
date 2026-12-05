---
title: USGS streamgages and peak flows
type: dataset
domain: bridges
confidence: MEDIUM
sources: [https://waterservices.usgs.gov/nwis/site/, https://nwis.waterdata.usgs.gov/nwis/peak]
related: [../README.md, fema-nfhl-flood-zones.md, noaa-atlas14-and-storms.md]
updated: 2026-12-05
---

# USGS NWIS streamgages

**What:** Station list and annual peak discharge/stage by gage. Tested, no auth:
- Sites: `https://waterservices.usgs.gov/nwis/site/?format=rdb&bBox=-71.2,42.2,-70.9,42.45&siteType=ST&siteStatus=active&hasDataTypeCd=pk` (a bounding box cannot be combined with `stateCd`; the API returns HTTP 400).
- Peaks: `https://nwis.waterdata.usgs.gov/nwis/peak?site_no=01104500&agency_cd=USGS&format=rdb` returned annual peaks through 2025-05-27 (e.g. 1,520 cfs on 2021-07-09).
- Join: nearest gage to a bridge on a river (`FEATURES_DESC_006A` = WATER). Spatial only, **not tested at scale**; no key in the bridge data names a gage. Many urban small streams have no gage.
- Value: medium-low for a one-day build. Best use: a "recent flood peak at nearest gage" badge for post-flood triggers on Poor waterway bridges. Effort 30+ min including nearest-site logic.
- Legacy NWIS services are being migrated to the newer USGS Water Data APIs (unverified timeline); expect URL changes.

## Open questions
- Which of the 200 bridges have a gage within 5 km.
- Replacement endpoint and its rate limits.
