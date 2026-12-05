---
title: PUBLIC_energy_monthly_bps.csv (City utility invoices, BPS accounts)
type: dataset
domain: schools
confidence: MEDIUM
sources: [../../../Grokathon-main/data/schools/PUBLIC_energy_monthly_bps.csv, https://data.boston.gov/dataset/city-of-boston-utility-data]
related: [README.md, derived-school-buildings.md, public-berdo-schools-2017-2023.md, data-traps.md, docs/README.md]
updated: 2026-12-05
---

# PUBLIC_energy_monthly_bps.csv

**Provenance: PUBLIC.** City of Boston Utility Data, every invoice for `DepartmentName = BPS`, all columns, as published (including bad dates). Downloaded 2026-12-03. Data dictionary PDF: [docs/README.md](docs/README.md).

- **Grain:** one row = one utility invoice (one account, one billing period, one commodity). **Rows:** 150,912. **Columns:** 23. **Primary key:** `InvoiceID` (unique). Billing periods 2010 to 2026-11-10 (plus two 1900 rows).
- **Candidate Object types:** `UtilityAccount` (by `AccountNumber`), `UtilityInvoice` (the row), rolled up to `Building` energy series.

## Columns, grouped

| Group | Columns | Notes |
|---|---|---|
| Identity | `InvoiceID`, `AccountNumber` (1,259 distinct), `SiteName` (150 distinct), `StreetAddress` (162 distinct), `City`, `Zip`, `StateName`, `Abbreviation`, `CountryName`, `Currency`, `DepartmentName` | State, country, currency, department are constants. `AccountNumber` is text; some contain hyphens/underscores/trailing spaces (`005145019330-06727678 `), so never cast to number (the max parses as 7.4e18). `City` mixes `Boston` 148,055, `BOSTON` 1,965, neighborhoods |
| Commodity | `EnergyTypeName`: Electric 75,267; Natural Gas 46,682; Water & Sewer 24,493; Water 4,291; #2 Oil 179. `UomName`: kWh, Therms, CF, CCF, Mlbs, Gal (blank for 195) | Mixed units inside one commodity: Natural Gas has Therms 46,272, Mlbs 181 (steam-like), MMBTU 34, blank 195; Water mixes CF and CCF (100 CF) |
| Dates | `InvoiceDate`, `FromDate`, `ToDate`, `UsagePeriodDays` | `UsagePeriodDays` ranges -45 to 1,383; 281 negative, 6 over 400. Two rows dated 1900-01-01 with 0 days (addresses 396 Northampton St, 470 Walnut Ave) |
| Money | `DeliveryCost`, `SupplyCost`, `TotalCost` | `TotalCost` -157,819 to 296,430; 102 negative (credits), 1,717 exactly 0 |
| Quantity | `TotalConsumption`, `DemandkW` | Consumption null for 195; negatives exist (rebills); `DemandkW` is 0 for most gas rows |
| Type | `CodeDescription`: Supply and Delivery 86,292; Delivery Invoice 64,617; Single Invoice 3 | Delivery-only vs full invoices coexist; mixing them mis-states cost |

## Profile

- Annual cost by commodity (millions USD, by `FromDate` year, summed `TotalCost`): 2023 electric 22.8, gas 16.7, water and sewer 2.5; 2025 electric 26.5, gas 10.5, water and sewer 2.7 (plus 1.4 "Water"); 2026 is partial (through November). Series shows the rising electricity share, but invoice mix and coverage vary by year (rows per year range 8,300 to 12,700), so year-on-year comparisons need account-level normalisation.
- 7,003 rows have `SiteName = Unknown` (top addresses 515 Hyde Park Ave, 10 Fenwood Rd, 750 Columbia Rd). Use `StreetAddress`, not `SiteName`.
- No duplicate `InvoiceID`, but 7,623 (account, period, cost) groups repeat: likely delivery and supply lines for the same bill, or re-issues. Dedupe rules need a human check.

## Quirks and traps

- **No building key.** Join on street address only. Verified: normalised street address matches 113/141 buildings exactly and 121/141 with a looser (house number + first five letters of street) rule. Unmatched buildings include renamed streets (`Cummins Hgwy`, `Amer Legion Hwy`, `Mt Vernon`), multi-address campuses (`5 Ashley St/195 Leyden St`) and in-construction or closed sites. 44 energy addresses (33,016 rows) match no BPS building (annexes, admin offices, athletic fields).
- **Cross-check against BERDO is weak.** For buildings with an exact BERDO link, city electric bills (kWh x 3.412) over BERDO electricity kBtu has median 1.27 (33 of 89 within 20%); gas (therms x 100) over BERDO gas has median 1.70 (13 of 93 within 20%). Causes: one address with several meters, campus BERDO reports, address mismatches. Use BERDO for annual intensity, this file for monthly shape and cost.
- Mixed units must be converted before summing: kWh x 3.412 = kBtu, therms x 100 = kBtu, `Mlbs` and `MMBTU` need their own factors (not applied here, check the dictionary PDF), `CF` vs `CCF` x100.
- `Water` and `Water & Sewer` are two labels for related products; the `Water` series almost vanishes from 2023 (0.02M) then returns in 2025 (1.4M): a relabel, not a real change.
- Costs are nominal dollars; the 2022 gas spike is price, not use.

## Joins

Street address to `DERIVED_school_buildings.ADDRESS` (fuzzy, 113 to 121 of 141). No join to capital plan. Link to BuildBPS 2015 consumption columns (`BPS_KWH`, `BPS_Therms`) is by building, not invoice.

## Owner questions it supports

Monthly heating-season gas curves per building; energy cost per sq ft; does a window/boiler project show up in bills (before/after); electric vs gas share for a decarbonisation plan. [owner-questions.md](owner-questions.md) Q10, Q11.

## Open questions

- Official unit factors for `Mlbs` and `MMBTU` (see PDF dictionary).
- Does `SiteName = Unknown` cover accounts that moved, or truly unknown meters?
- How are supply and delivery lines paired on one bill (`CodeDescription` semantics)?
