---
title: Census ACS, UMass Donahue projections, DPH births (child population)
type: dataset
domain: schools
confidence: MEDIUM
sources: [https://api.census.gov/data/2022/acs/acs5, https://geocoding.geo.census.gov/geocoder/geographies/coordinates, https://www.umass.edu/donahue/research-and-data/massachusetts-population-estimates-program/population-projections, https://data.boston.gov/dataset/2025-boston-population-estimates-census-tract-level, https://www.mass.gov/lists/annual-massachusetts-birth-reports]
related: [../README.md, e2c-school-attending-children.md, ../../../../Grokathon-main/data/schools/SIMULATED_enrollment_projection.csv]
updated: 2026-12-05
---

# Child population: ACS, Donahue projections, births

| Source | Status in test | Notes |
|---|---|---|
| Census ACS 5-year API | **Needs a free key**: the unauthenticated request returned "Missing Key" (HTTP 200 HTML page, then 302). Key signup is instant but I did not request one. | Tract-level children (B09001), under-5 (B01001). Join: tract via the Census geocoder |
| Census geocoder (lat/lon to tract) | **Works, no key**: `geocoding.geo.census.gov/geocoder/geographies/coordinates?x=&y=&benchmark=Public_AR_Current&vintage=Current_Current` returned tract 51200 for Adams Elementary | Not needed for Boston layers, which already carry tract IDs |
| UMass Donahue Vintage 2024 projections | Page confirmed: by sex and 5-year age group for every MA city and town, 5-year steps to 2050, component-of-change method. **I did not locate the direct file URL** (download links are on the page) | Town-level only. Use as the external benchmark for the SIMULATED 10-year school projection (ages 5-14 for Boston) |
| Analyze Boston 2025 population estimates (city, tract, neighborhood) | Datasets exist (names listed in CKAN search); **not downloaded** | Neighborhood level could be spread over school catchments (BPS has no neighborhood attendance zones since choice-based assignment: unverified) |
| MA DPH Annual Birth Reports | Annual reports (DOCX, 2020-2023) listed; Boston had 6,788 births in 2021, down 2.5% from 2020 (Health of Boston 2023 PDF) | Birth counts lead kindergarten by 5 years; only 4 report files, no town series API found |

- Owner question: independent demographic check on the enrollment projection and on which neighborhoods lose children. Join is city or tract, so use it for the **district-level story**, not building ranking.
- Effort: Donahue file 20 min if the file link is found; ACS 30 min including key.

## Open questions
- Direct URL of the Donahue Vintage 2024 data file.
- Whether DPH publishes births by municipality as a machine-readable table (MassCHIP/PHIT).
