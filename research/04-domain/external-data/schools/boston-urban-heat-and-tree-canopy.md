---
title: Boston heat exposure layers (urban forest plan, heat event hours)
type: dataset
domain: schools
confidence: LOW
sources: [https://data.boston.gov/dataset/boston-urban-forest-plan, https://www.mass.gov/info-details/boston-city-of-boston-heat-resilience-planning-study, https://www.climatecentral.org/climate-matters/schools-and-urban-heat-2025]
related: [../README.md, boston-climate-ready-flood-and-vulnerability.md, ../../../../Grokathon-main/data/schools/DERIVED_school_buildings.csv]
updated: 2026-12-05
---

# Boston heat layers

- Analyze Boston "Boston Urban Forest Plan" publishes GeoJSON priority zones: `priority_zone_indicators_priority_heat_event_hours_.geojson`, low-canopy tracts, EJ tracts, HOLC boundaries (URLs listed in the dataset page). **Listed but not downloaded or joined**; geometry and attribute semantics unverified.
- The 2022-23 Heat Resilience Planning Study produced daytime and nighttime air temperature, urban heat island index and heat event duration maps (per the Mass.gov grant page); data availability as a download was **not confirmed**.
- Climate Central reports that about 76% of surveyed US public-school students attend school in extreme urban heat islands (national figure, not Boston-specific); useful as context, not as data.
- Owner question: "which buildings need cooling first" (BPS has no public AC inventory, see [boston-building-permits.md](boston-building-permits.md)). A heat-event-hours join (point in polygon, 15 min) would proxy exposure. Because the AC data gap remains, treat this as exposure only, not need.

## Open questions
- Is a gridded temperature raster available through Analyze Boston (2016 Land Cover is a raster ZIP)?
- Does the heat-event-hours layer cover the full city or only priority zones?
