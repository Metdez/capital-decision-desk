---
title: NOAA Atlas 14 design rainfall (and what the storm file already covers)
type: dataset
domain: bridges
confidence: MEDIUM
sources: [https://hdsc.nws.noaa.gov/pfds/, https://hdsc.nws.noaa.gov/cgi-bin/new/cgi_readH5.py, ../samples/noaa_atlas14_boston_sample.json, https://www.ncei.noaa.gov/pub/data/swdi/stormevents/csvfiles/]
related: [../README.md, fema-nfhl-flood-zones.md, ../../../../Grokathon-main/data/bridges/PUBLIC_storm_events.csv]
updated: 2026-12-05
---

# NOAA Atlas 14 precipitation frequency

**What:** Point rainfall depth by duration and return period. Unofficial but working endpoint (tested, no auth, 301 redirects to the path above, so use `curl -L`): `.../cgi_readH5.py?lat=42.36&lon=-71.06&type=pf&data=depth&units=english&series=pds` returns JavaScript-like text with `quantiles`, `upper`, `lower` arrays (19 durations x 10 return periods).

- Boston (42.3601, -71.0589): 24-hour depth is 2.60 in (1-yr), 5.10 (10-yr), 8.08 (100-yr). 1-hour 100-yr is 2.62 in. Sample file saved.
- Use: label each `PUBLIC_storm_events` flood event with its approximate return period (event rainfall vs Atlas 14), so post-flood inspection triggers are principled. Storm Events itself is already in the hackathon data; **Atlas 14 is the missing context, not the events**.
- Caveat: Atlas 14 is based on historic data; NOAA Atlas 15 (climate-adjusted) is in development (unverified status as of Dec 2026). The Northeast also uses the Cornell NRCC extreme precipitation tool (not tested).
- Join: bridge lat/lon (decimal conversion needed). Effort 10 min for a lookup table by town centroid; per-bridge calls are cheap but be polite.

## Open questions
- Official stable API vs this CGI script (could change without notice).
- Whether Storm Events rows carry rainfall depth (many flood rows have none).
