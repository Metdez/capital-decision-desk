---
title: ENERGY STAR Portfolio Manager - EUI, ENERGY STAR score
type: standard
domain: schools
confidence: HIGH
sources: [https://www.energystar.gov/buildings/benchmark/understand-metrics/what-eui, https://envigilance.com/blog/school-energy-benchmarking, https://www.noda.ai/guides/energy-star-portfolio-manager, ../../../Grokathon-main/data/schools/DATA_DICTIONARY.md]
related: [./boston-berdo.md, ./mapping-to-hackathon-data.md]
updated: 2026-12-05
---

# ENERGY STAR Portfolio Manager and EUI

- **EUI** = annual energy (kBtu) / gross floor area (ft2). **Site EUI** = metered energy at the building; **Source EUI** adds generation/delivery losses. The 1-100 **ENERGY STAR score** is built on source EUI, normalised for climate, size, hours, computers, cooking, and high-school status (K-12 model).
- EPA reference values (national median by property type, ENERGY STAR page): **K-12 School site EUI 48.5, source EUI 104.4 kBtu/ft2**. (A secondary blog cites a different "114 kBtu/ft2" median; prefer the EPA page.)
- Boston BERDO reporting runs through Portfolio Manager ([boston-berdo](./boston-berdo.md)).

## Hackathon mapping
`DERIVED_school_buildings`: `SITE_EUI_KBTU_SF_2023`, `ENERGY_STAR_SCORE_2023`, `BERDO_GROSS_FLOOR_AREA_SF_2023`, fuel columns (`GAS_KBTU_2023`, `ELECTRICITY_KBTU_2023`, `FUEL_OIL_2_KBTU_2023`, `STEAM_KBTU_2023`), `GHG_MTCO2E_2023`. Raw BERDO files have changing column names per year (2023: `Site_EUI__Energy_Use_Intensity_`, `Energy_Star_Score`, `Total_Site_Energy_Usage__kBtu_`). Derived check: sum of fuels (kBtu) / GFA should equal Site EUI. `PUBLIC_energy_monthly_bps.csv` (`TotalConsumption`, `UomName`) is bill-level; units vary (kWh, therms), convert (1 kWh = 3.412 kBtu, 1 therm = 100 kBtu; conversions from memory, standard).

## Machine-readable artifacts
Portfolio Manager has a web-services API and XML schema (not verified here). BuildingSync (`BuildingSync/schema`, NOASSERTION license, pushed 2026-12-01) is the DOE XML schema for audits and Portfolio Manager exchange (repo verified; use unverified).

## Use in a 1-day build
**Adopt the metric definitions** and benchmark each school against the EPA K-12 median; flag outliers. No integration.

## Open questions
- Whether the BERDO 2023 `Energy_Star_Score` is blank for most BPS schools (many show N/A); check null rate before charting.
