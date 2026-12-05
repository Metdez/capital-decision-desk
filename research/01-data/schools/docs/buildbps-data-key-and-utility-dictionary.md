---
title: BuildBPS data key and City of Boston utility data dictionary (data-dictionary PDFs)
type: document-set
domain: schools
confidence: HIGH
sources:
  - ../../../../Grokathon-main/data/schools/docs/PUBLIC_buildbps_data_key.pdf
  - ../../../../Grokathon-main/data/schools/docs/PUBLIC_city_utility_data_dictionary.pdf
  - https://data.boston.gov/dataset/buildbps-facilities-and-educational-data-for-boston-public-schools
  - https://data.boston.gov/dataset/city-of-boston-utility-data
related:
  - ./fca-extraction-schema.md
  - ./bps-long-term-facilities-plan-2023.md
  - ../README.md
updated: 2026-12-05
---

# Two small PUBLIC data dictionaries

Both are **text-layer PDFs** and explain real CSVs in the data pack. They are the "meaning of the columns" for tabular files handled in `../README.md`.

## `PUBLIC_buildbps_data_key.pdf` (9 pages, ~2.2k words)
Explains `PUBLIC_schools_buildbps_2015-16.csv` (BuildBPS, assessment by SMMA architects and educational planners of every BPS building, 2015-16).
- **Column prefixes (p.1):** `BPS_` (BPS Facilities), `SMMA_` (Symmes Maini & McKee Associates), `MSBA_`, `Tax_`, `DOE_`, `BRA_` (BPDA), `WSPPB_` (cost model), `SMMA_FA_` facility assessment, `SMMA_EA_` educational assessment (and `_ES_`, `_MS_`, `_HS712_`, `_HS912_`, `_K8_` by typology). `SMMA_Identifier` is the source of `BUILDING_ID` (= `BPS-` + identifier).
- **Overall rating values:** "Excellent, Good, Fair, Poor, Deficient" for Overall Building/Site Condition and EFE scores (p.1-2). This is the 4-level `OVERALL_BUILDING_CONDITION_2015` in the master table (Excellent/Good/Fair/Poor).
- **Four assessment categories (p.2-3):** Facilities Assessment-Building (FA-B), Facilities Assessment-Site (FA-S), Educational Facility Effectiveness-Learning Environments (EFE-LE), EFE-Spaces (EFE-S; compares room sizes to 963 CMR guidelines, "Excellent: Exceeds ... (+10% or greater)", "Good ... (-10% to +10%)", "Fair ... (-10% to -20%)", "Poor ... at least 20% less", "Deficient: Dedicated space does not exist").
- **Element rating scale for FA (p.2):** **Adequate / Minor / Moderate / Replace / Not Present**. Primary criteria: Means of egress, fire alarm, entry security, MAAB/ADA accessibility, heating, ventilation, plumbing distribution, structural. Secondary: electrical service, boilers, roof membrane, toilets, facade, sprinklers, lighting, windows. Criteria table (p.3-8) describes what the assessors looked at (e.g. Boilers: "Have boilers upgraded fuel type and heating media? ... Review of any maintenance records").
- **Why it matters:** `SIMULATED_building_systems.csv` has `CONDITION_BASIS` = 'BuildBPS 2015 rating "Moderate", aged to 2026 (simulated)'. So the simulated 1-5 condition numbers are **derived from this 4-5 level real scale plus an ageing rule**. The mapping rule is in the organizers' generator (not in this pack). Interpretation: simulated conditions inherit the real 2015 ranks. The FCA extraction ([fca-extraction-schema.md](./fca-extraction-schema.md)) can store the BuildBPS word as a separate `source_rating_2015` field to expose it.
- **Caveat:** the assessment is a 2015-16 visual survey; the data key says the dataset "will be updated on a yearly basis" but the pack contains only 2015-16.

## `PUBLIC_city_utility_data_dictionary.pdf` (1 page, ~270 words)
Column dictionary for `PUBLIC_energy_monthly_bps.csv` (City of Boston Utility Data; 150,912 rows, all BPS accounts). Columns: InvoiceID, AccountNumber, EnergyTypeName (electric, water, gas, steam), InvoiceDate, FromDate/ToDate, UsagePeriodDays, DeliveryCost, SupplyCost, TotalCost, TotalConsumption, DemandkW (electric only), UomName, StreetAddress, City, Zip, SiteName ("Asset served by given account"), DepartmentName (BPS, PWD, BPD, BFD, BPL, BCYF, BTD, ISD, PROP MGMT, PARKS, BPHC), Last_Updated, CodeDescription (delivery invoice with supply included vs separate).
- **Join:** `StreetAddress` / `SiteName` to `ADDRESS` in the master table (no ID; the tabular agent handles address normalization). The dictionary does not say whether one site can have multiple accounts (it can: `AccountNumber` per meter).
- Units differ per `EnergyTypeName` (`UomName`), so kBtu conversion is needed before comparing.

## Owner decisions informed
Prioritizing energy retrofits and electrification (heat pumps under ARP; Green New Deal for BPS), cross-checking FCA mechanical findings with actual consumption (a failing boiler plus rising gas use).

## Open questions
- The BuildBPS data key stops at the field level; the actual CSV column list (`SMMA_FA_...` names) is in the CSV, not here.
- The utility dictionary does not give the date range or whether invoices are final; `Last_Updated` exists in the CSV (data dictionary in `../README.md`).
