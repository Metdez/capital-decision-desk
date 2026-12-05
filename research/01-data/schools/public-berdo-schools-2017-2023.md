---
title: BERDO school energy reports 2017-2023 (energy_berdo/)
type: dataset
domain: schools
confidence: MEDIUM
sources: [../../../Grokathon-main/data/schools/energy_berdo/PUBLIC_berdo_schools_2017.csv, ../../../Grokathon-main/data/schools/energy_berdo/PUBLIC_berdo_schools_2018.csv, ../../../Grokathon-main/data/schools/energy_berdo/PUBLIC_berdo_schools_2019.csv, ../../../Grokathon-main/data/schools/energy_berdo/PUBLIC_berdo_schools_2020.csv, ../../../Grokathon-main/data/schools/energy_berdo/PUBLIC_berdo_schools_2021.csv, ../../../Grokathon-main/data/schools/energy_berdo/PUBLIC_berdo_schools_2022.csv, ../../../Grokathon-main/data/schools/energy_berdo/PUBLIC_berdo_schools_2023.csv, https://www.arcgis.com/home/search.html?q=owner%3ABoston%20BERDO]
related: [README.md, derived-school-buildings.md, public-energy-monthly-bps.md, data-traps.md]
updated: 2026-12-05
---

# BERDO school energy reports, 2017-2023

**Provenance: PUBLIC.** Boston Building Emissions Reduction and Disclosure Ordinance (BERDO) annual reports, ArcGIS feature services, school-type properties only (public, charter, private, parochial), all fields, as published. Downloaded 2026-12-03. Folder: [energy_berdo/](../../../Grokathon-main/data/schools/energy_berdo/).

- **Grain:** one row = one reported property (a parcel or campus) in one reporting year. **Seven files**, one per year, **different schemas per year**.
- **Rows (true CSV rows; `wc -l` over-counts because of embedded newlines):** 2017: 147, 2018: 170, 2019: 140, 2020: 147, 2021: 163, 2022: 211, 2023: 160. Columns: 29, 24, 21, 35, 30, 90, 45.
- **Primary key:** none stable across years. Per-year candidates: 2023 `BERDO_ID` (or `Tax_Parcel_ID`, 7 duplicated parcels), 2020 `BLDG_ID`/`BID`, 2017 `OBJECTID`. Cross-year link by tax parcel (10-digit, zero-pad) works partly: parcels in 2017/2020/2021/2022 that also appear in 2023: 123/143, 122/147, 131/162, 134/197.
- **Candidate Object types:** `EnergyReport` (building-year) linked to `Building`. Only 2023 is already joined into the master table.

## Same concept, seven names (harmonisation map)

| Concept | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 |
|---|---|---|---|---|---|---|---|
| Address | `Address` | `Address` | `Address` | `Address` | `Address` | `addr1` | `Building_Address` |
| Parcel | `Tax_Parcel` | none | none | `TaxParcel`/`Parcel` | `Tax_Parcel` | `parcel_id` | `Tax_Parcel_ID` |
| Site EUI (kBtu/sf) | `Site_EUI` | `FIRST_Site` | `Site_EUI` | `SiteEUI_kBTU_sf` | `Site_EUI_kBtuft2` | `Site_EUI_k` | `Site_EUI__Energy_Use_Intensity_` |
| Gross area (sf) | `Gross_Sq_Ft` | `FIRST_Gros` | `Gross_Sq_Ft` | `GrossArea_sf` | `Gross_Area_sf` | `Gross_Ar_1` | `Reported_Gross_Floor_Area__Sq_F` |
| Total site energy | `Site_Energy_Use` | `FIRST_Si_1` | `Site_Energy_Uses` | `TotalSiteEnergy_kBTU` | `Total_Site_Energy_kBTU` | `Total_Site` | `Total_Site_Energy_Usage__kBtu_` |
| GHG | `GHG_Emissions` | `FIRST_GHG_` | `GHG_Emissions` | `GHGEmissions_MTCO2e` | `GHG_Emissions_MTCO2e` | `GHG_Emissi` | `Estimated_Total_GHG_Emissions__` |
| Energy Star | `EnergyStar_Score` | `FIRST_Ener` | `EnergyStar_Score` | `EnergyStarScore` | `ENERGY_STAR_Score` | `ENERGY_STA` | `Energy_Star_Score` |
| Fuel split | `Pct_Electr/Gas/Steam` (text with `%`) | none | none | `PerElectricity/PerGas/PerFuelOil` | `per_Electricity/...` | `per_*` | kBtu per fuel: `Natural_Gas_Usage__kBtu_`, `Electricity_Usage__kBtu_`, `Fuel_Oil_2_Usage__kBtu_` ... |
| Property type | `Property_Type` | `FIRST_Pr_1` | `Property_Type` | `PropertyType` | `Property_Type` | `property_t` | `Largest_Property_Type` |
| Compliance | `Reported` | `FIRST_Repo` | `Reported` | `Reported`, `Compliance` | `Reported` | `Reported` | `Compliance_Status`, `BERDO_Report_Status` |

Dictionary labels are auto-generated; the 2021 `BUILDING_ID` in DATA_DICTIONARY.md is a *BERDO* id (e.g. `168991`), not the hackathon `BUILDING_ID`.

## Per-year facts (measured)

| Year | Rows | Median site EUI | Notable |
|---|---|---|---|
| 2017 | 147 | 59.4 | `Year_Built` min 1028 (typo); Energy Star mean 79.8; `Reported` = Municipal 128 / Yes 19 |
| 2018 | 170 | 62.7 | Column names truncated (`FIRST_*`, from a GIS summary join); `FIRST_Site` max 48,952 and `FIRST_Si_1` max 1.65e10 (corrupt outliers); includes multifamily, office |
| 2019 | 140 | 65.3 | Cleanest schema; Energy Star mean 60 |
| 2020 | 147 | 62.8 | Property types vary (`K-12 School`, `SCHOOL`, `PRIV SCHOOL /COLLEGE`); `YearsReported` text list |
| 2021 | 163 | 53.0 | 26 null EUI; GHG intensity mean 3.4 (lower than other years) |
| 2022 | 211 | 26.0 | **Parcel-level shell with 90 columns, mostly zeros**: EUI 0 for 97 of 211 rows, `Reported` null for 82. Effectively unusable for energy |
| 2023 | 160 | 72.3 | Richest: fuel-level kBtu, compliance status, equipment flags (battery, EV, generator); **already joined in master** (108 of 160 rows linked to a BPS building; others are City of Boston, parochial, charter) |

## Quirks and traps

- **GHG unit break between 2021 and 2023.** 2017-2021: tonnes CO2e (means 330-380 per property; intensity about 4 kg/sf). 2023: values 7,448 to 5.6 million (mean 369,400), about 1,000 times larger, i.e. kg CO2e. Comparing 2021 to 2023 without dividing by 1,000 shows a fake 1000x emissions jump. (Unit inferred from intensity maths.)
- **Energy Star scores are not comparable across years** (2017 mean 79.8, 2019 60.3, 2023 54.0); a methodology/reference change is plausible (unverified).
- **2023 `Notes`** and `User_Submitted_Info` contain free text (campus reporting, area corrections) that explains many EUI anomalies; keep it with the row.
- Address strings differ in spacing, punctuation and abbreviation between years (matching the 108 normalised 2023 addresses against other years finds only 49 to 82). Use the parcel id.
- Shared reporting: several buildings roll into one BERDO property; EUI per building is the campus average.
- BERDO covers non-BPS schools. Do not treat all rows as BPS.

## Joins

- 2023 `Building_Address` to master `BERDO_ADDRESS`: 118/118 buildings with a link find their row (105 exact, 13 nearby-number matches, 23 buildings unlinked).
- Cross-year by parcel (above). Monthly bills ([public-energy-monthly-bps.md](public-energy-monthly-bps.md)) reconcile loosely.

## Owner questions it supports

Which buildings are the worst energy and carbon performers; trend since 2017; BERDO compliance risk; electrification candidates (gas-dominant: 116 of 117 linked buildings use more gas than electricity). [owner-questions.md](owner-questions.md) Q10, Q11.

## Open questions

- Official BERDO data dictionaries by year (units, definitions) are not in the pack.
- Why is 2022 a shell file, and is a better 2022 release available?
- Parcel crosswalk to the BPS buildings is not in the pack (would let 2017-2023 chain properly).
