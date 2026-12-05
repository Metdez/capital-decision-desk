---
title: PUBLIC_storm_events.csv (NOAA Storm Events, Massachusetts 2015-2026)
type: dataset
domain: bridges
confidence: HIGH
sources: [../../../Grokathon-main/data/bridges/PUBLIC_storm_events.csv, https://www.ncei.noaa.gov/pub/data/swdi/stormevents/csvfiles/]
related: [derived-bridges.md, simulated-work-orders.md, nbi-code-decoder.md, entity-relationship.md, owner-questions.md, README.md]
updated: 2026-12-05
---

# PUBLIC_storm_events.csv

**Provenance: PUBLIC.** NOAA NCEI Storm Events Database, Massachusetts, as published ([source](https://www.ncei.noaa.gov/pub/data/swdi/stormevents/csvfiles/)). File: [PUBLIC_storm_events.csv](../../../Grokathon-main/data/bridges/PUBLIC_storm_events.csv).

- **Grain:** one NWS storm event per county or forecast zone. **Rows:** 6,992 (`EVENT_ID` unique). **Columns:** 51. **Span:** Jan 2015 to Aug 2026 (`BEGIN_DATE_TIME` from 2015-01-03 to 2026-08-13).
- The data dictionary labels `SOURCE` as "PUBLIC or SIMULATED". In this file `SOURCE` is the NWS **report source** (Amateur Radio 3,879, Trained Spotter 710, Law Enforcement 525, Mesonet 336, ASOS 330, Fire Department 228, Public 218, Department of Highways 12...), not a provenance label. All 6,992 rows are real. TRAP.

## Columns by meaning
| Group | Columns | Notes |
|---|---|---|
| Time | `BEGIN_YEARMONTH`, `BEGIN_DAY`, `BEGIN_TIME`, `END_*`, `YEAR`, `MONTH_NAME`, `BEGIN_DATE_TIME`, `END_DATE_TIME`, `CZ_TIMEZONE` | `BEGIN_DATE_TIME` is text `28-DEC-15 22:00:00` with a **2-digit year**; time zone EST-5 |
| Where (coarse) | `STATE`, `STATE_FIPS` (25), `CZ_TYPE`, `CZ_FIPS`, `CZ_NAME`, `WFO` | **Two geographies in one column**: see below |
| Where (point) | `BEGIN_LAT`, `BEGIN_LON`, `END_LAT`, `END_LON`, `BEGIN_LOCATION` (nearest place), range/azimuth | Populated only for `CZ_TYPE = C` rows (3,615). Blank on all 3,377 zone rows |
| What | `EVENT_TYPE` (25 types), `FLOOD_CAUSE` (886 populated), `MAGNITUDE`, `MAGNITUDE_TYPE`, `TOR_*` (39 tornado rows), `CATEGORY` (empty) | Types: Thunderstorm Wind 2,208, Strong Wind 1,025, High Wind 723, **Flood 563**, Heavy Snow 408, Winter Weather 394, Hail 334, **Flash Flood 321**, Winter Storm 240, Drought 171, Lightning 137, **Coastal Flood 127**, **Tropical Storm 68**, Blizzard 46, Tornado 39 |
| Impact | `INJURIES_*`, `DEATHS_*`, `DAMAGE_PROPERTY`, `DAMAGE_CROPS` | Damage is text like `0.50K`, `10.00K`, `1.20M` (15 rows in M, 6,225 in K, 752 blank). Must parse suffixes |
| Narrative | `EPISODE_NARRATIVE` (always), `EVENT_NARRATIVE` (441 blank) | Free text, an LLM extraction target |

Flood-type rows: Flood and Flash Flood events are **all county rows with lat/long**; Coastal Flood and Tropical Storm are **zone rows without coordinates**.

## How storm events link to bridges (tested)
There is **no bridge key** in this file. Three linking options, with measured results:

1. **County (reliable, coarse).** Bridges carry `COUNTY_CODE_003` (025 Suffolk, 017 Middlesex, 003 Berkshire, 011 Franklin; 200 of 200 bridges). Storm county rows carry `CZ_TYPE = 'C'` and `CZ_FIPS` = county number (1 Barnstable, 3 Berkshire, 5 Bristol ... 25 Suffolk, 27 Worcester). Join `CZ_TYPE='C' AND CZ_FIPS = int(COUNTY_CODE_003)`: **1,351 county events** for the four bridge counties (Berkshire 387, Franklin 305, Middlesex 534, Suffolk 125). Of these, floods and flash floods: Middlesex 139, Suffolk 51, Franklin 46, Berkshire 44 (280 events, with the heaviest years 2023: 80, 2018: 56, 2017: 35 in these four counties).
2. **Forecast zone (needs a crosswalk).** `CZ_TYPE = 'Z'` rows use **zone numbers in the same column**: `CZ_FIPS = 3` is Eastern Franklin (zone) but also Berkshire (county code 003). A naive `CZ_FIPS = county code` join without filtering on `CZ_TYPE` returns **1,889 rows instead of 1,351** (538 false matches). Zone to county works by name: zone names contain the county word (NORTHERN/SOUTHERN BERKSHIRE, EASTERN/WESTERN FRANKLIN, SOUTHEAST/WESTERN/NORTHWEST MIDDLESEX, SUFFOLK), which brings the total for the four counties to **2,494 of 6,992**. Note case variants (`Eastern Franklin`) and a zone literally named `NORTHWEST MIDDLESEX COUNTY`.
3. **Point distance (precise, partial).** Convert bridge `LAT_016`/`LONG_017` from DDMMSSss to decimal ([nbi-code-decoder.md](nbi-code-decoder.md)) and compute haversine to `BEGIN_LAT`/`BEGIN_LON`: events within 5 km of any of the 200 bridges: **620**; within 10 km: 957; within 25 km: 1,740 (of the 3,615 with coordinates). Flood or flash flood events within 10 km: 234. This works only for county rows; zone-only events (snow, coastal flood, tropical storm) cannot be placed.

Date linking: use `BEGIN_DATE_TIME` (parse with 2-digit year pivot) against inspection dates, work order `DATE_OPENED` or scour inspection windows. **Test result:** simulated work orders do not respond to storms. Only 3 of 66 Emergency work orders and 29 of 892 Repair work orders were opened within 7 days after a flood or flash flood event in the bridge's county (about what chance would give), so do not claim the simulated work-order data shows storm response. See [simulated-work-orders.md](simulated-work-orders.md).

## Quirks
- 2026 rows end in August; counts for 2026 are partial.
- `CATEGORY` (hurricane category) is empty on all rows; `TOR_*` blank except 39 tornadoes.
- Magnitude: wind speed in knots for `EG`/`MG` (measured and estimated gust), `MS` sustained; units vary by event type.
- Narratives include event dates and place names inside text that can pick out the specific river, useful for scour screening with an LLM.

## Owner questions
Which bridges should get post-flood scour inspection after a given storm; how many flood events hit each county each year; does inspection or work activity follow storms. See [owner-questions.md](owner-questions.md).

## Candidate object type
`WeatherEvent` (key `EVENT_ID`) with Link `WeatherEvent -> Bridge` computed (county or distance), and a derived Action trigger "flag scour-sensitive bridges after Flood/Flash Flood".

## Open questions
- No stream gauge or river link; "bridge over this river affected by this flood" would need USGS gauge and NHD data (outside the pack).
- A zone-to-county crosswalk file is not provided; the name match above is my inference (verified against the 26 zone names, not against NWS UGC definitions).
- Event locations for zone rows are missing, so snow-load or freeze-thaw questions are county-wide only.
