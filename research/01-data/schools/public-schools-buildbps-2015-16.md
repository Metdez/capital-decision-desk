---
title: PUBLIC_schools_buildbps_2015-16.csv (BuildBPS facilities and educational assessment)
type: dataset
domain: schools
confidence: HIGH
sources: [../../../Grokathon-main/data/schools/PUBLIC_schools_buildbps_2015-16.csv, ../../../Grokathon-main/data/schools/SOURCES.csv, https://data.boston.gov/dataset/buildbps-facilities-and-educational-data-for-boston-public-schools]
related: [README.md, derived-school-buildings.md, simulated-building-systems.md, data-traps.md, docs/README.md]
updated: 2026-12-05
---

# PUBLIC_schools_buildbps_2015-16.csv

**Provenance: PUBLIC.** City of Boston / BuildBPS consultant (SMMA) facilities and educational assessment, site visits April-June 2016 (`SMMA_FA_Visit_Date`). Downloaded 2026-12-03 from Analyze Boston ([source](https://data.boston.gov/dataset/buildbps-facilities-and-educational-data-for-boston-public-schools)). It is the **only real, system-by-system condition data** in the pack and it is now about 10 years old. The data key is a PDF covered in [docs/README.md](docs/README.md).

- **Grain:** one row = one BPS building as assessed in 2015-16. **Rows:** 141 (DATA_DICTIONARY says 145; the file has 141, matching the master table). **Columns:** 251. **Primary key:** `SMMA_Identifier` (text with leading zeros and suffixes: `031`, `045A`).
- **Candidate Object types:** `Building` (identity, size), `ConditionAssessment` (the `SMMA_FA_*` ratings, one per building per assessment year), `EducationalAdequacy` (the `SMMA_EA_*` ratings).
- **Encoding:** not valid UTF-8 (byte `0xCA`, a non-breaking space from Excel); read with `encoding="latin-1"` or `errors="replace"`. Column names have stray spaces (`BPS_Year_Founded `, ` BPS_Electric_Bill `).

## Column families (251 columns)

| Prefix / group | Count (about) | Meaning | Value vocabulary |
|---|---|---|---|
| `SMMA_Identifier`, `BPS_School_Name`, `BPS_Historical_Name`, `SMMA_Abbreviated_Name`, `BPS_Address`, `BRA_Neighborhood`, `SMMA_latitude/longitude`, `SMMA_Typology`, `SMMA_Educational_Program`, `BPS_Grades_Offered`, `BPS_Property_Status` | 14 | Identity and location | Typology: Elementary 48, K-8 37, High 35, Special 8, Middle 7, Early Learning 6 |
| `BPS_Total_GSF`, `BPS_GSF`, `SMMA_Site_SF`, `SMMA_Site_Acres`, `BPS_Year_Founded`, `BPS_Year_Built`, `MSBA_Year_Reno`, `SMMA_Era` | 8 | Size and age | `BPS_Total_GSF` 8,930-671,701; `BPS_GSF` differs from Total in some rows (two different areas, keep Total); `MSBA_Year_Reno` is `N/A` for 110 |
| `BPS_Plans`, `BPS_Principal`, `BPS_Open`, `BPS_Close` | 4 | Operations. Principal names are personal data in a public file; omit from any agent output | 11 null principals |
| `DOE_ID`, `DOE_Total`, `DOE_PK` ... `DOE_12`, `DOE_SP`, `GSF / Student Value` | 19 | 2015 DESE enrollment by grade at the building | `DOE_ID` is numeric without leading zeros (`350302`); zero-pad to 8 to match DESE (137/141 equal master `DESE_SCHOOL_CODE`; the 4 misses are the nine-digit charter codes) |
| `BPS_KWH`, ` BPS_Electric_Bill `, `BPS_Therms`, ` BPS_Gas_Bill `, `BPS_Water_ft_cubic`, ` BPS_Water_Bill `, ` BPS_Total_Energy_Cost ` | 7 | One year of utility use and cost (circa FY2015). Money columns are strings like `" $58,339.00 "` and `" $-   "` | 12 null |
| `Climate_Priority`, `Climate_Risk` | 2 | Climate resilience flag: priority H 4, M 33, L 6; risk text (`3 - SLR`, `Flooding`, `Comm Center`) | 97 / 99 null; one `Climate_Priority` value is the junk string `128398` |
| `SMMA_FA_*` (facilities assessment) | about 63 | Building systems: `Roof_Membrane`, `Facade`, `Windows`, `Boilers`, `Heating_Distribution_Systems`, `Ventilation_Distribution_Systems`, `Electrical_Service`, `Means_Egress`, `FP_Sprinklers`, `Life_Safety`, `Security_Entry`, `Lighting_Quantity_Control`, `Toilets_Fixtures`, `Plumbing_Distribution_Systems`, `Accessibility`; `Deterioration_*` (Yes / Not Observed); site items (`Parking_Quality`, `Drainage`, `Fencing`, `Play_Areas` ...); heritage, climate, shelter flags; three overall ratings | **System scale (action language):** Adequate, Minor, Moderate, Replace, Not Present. **Overall scale:** Excellent, Good, Fair, Poor, Not Assessed |
| `SMMA_EA_*` (educational assessment) | about 130 | Educational suitability: environment (`Ventilation`, `Air_Quality`, `Acoustical`, `Natural_Daylighting`), space adequacy by program type (`ES_Adequacy_*`, `MS_*`, `HS712_*`, `HS912_*`, `K8_*`: Classroom, Science, SPED, Art, Music, Gym, Cafeteria ...), swing-space and 85-115% utilization flags, best-fit grade configuration | Scale Excellent / Good / Fair / Poor / Deficient. Only one `*_Adequacy_*` block is filled per school, others are null by design |
| `SMMA_FA_Status`, `SMMA_ES_Status`, `Visit_Date_Date`, `SMMA_FA_Visit_Date`, `SMMA_Only_For_Map` | 5 | Assessment phase: Phase 3 108, Phase 2 19, Not Assessed 10, Phase 1 4 | 10 `Not Assessed` (`074`, `024`, `120`, `010`, `126`, `025`, `022A/B/C`, `096B`) |

### Distributions worth knowing (real 2015 ratings)

- Overall building condition: Fair 59, Good 57, Excellent 12, Not Assessed 10, **Poor 3**. The real 2015 file rated almost nothing "Poor" overall, yet system-level flags are harsher: Windows `Replace` 33, Roof `Replace` 17, Boilers `Replace` 19, Ventilation `Replace` 28 plus `Not Present` 8, Sprinklers `Not Present` 85 of 131, Accessibility `Replace` 40 plus `Not Present` 17.
- Educational environment overall: Poor 87 of 141 (62%). Ventilation Poor 67, Air Quality Poor 61.
- `SMMA_FA_Building_suitability_school`: Yes 125, No 5.

## Quirks and traps

- **Overall rating hides system risk.** Do not rank on `SMMA_FA_Overall_Building_Condition` alone; 3 Poor vs 33 Windows needing replacement.
- **Two scales in one file** (action words for systems, adjectives for overall). Map to an ordinal explicitly.
- **Positive longitude** on `022C` (`71.074564`).
- `SMMA_Only_For_Map` is TRUE for 3 rows only (map placeholders).
- `SMMA_EA_Building_Environment_inviting_stimulating_comfortable` and a colon in `SMMA_EA_Building_Technology:_Power` make awkward column names; `HS712_Adequacy_Small_Group` has `"Poor "` with a trailing space (also `K8_..._Small_Group` `"Good "`): trim before grouping.
- Assessment is 2015-16. [SIMULATED_building_systems](simulated-building-systems.md) "ages" these ratings to 2026; real conditions today are unknown.

## Joins

`'BPS-' || SMMA_Identifier = DERIVED_school_buildings.BUILDING_ID` (141/141, all key fields identical). Same key reaches every `SIMULATED_*` building file through the master. Verified in [entity-relationship.md](entity-relationship.md).

## Owner questions it supports

What did the last real assessment say about roofs, windows, boilers per building; which buildings failed educational adequacy (art, music, science, SPED); which are expandable on-site; which double as emergency shelters. See [owner-questions.md](owner-questions.md) Q2, Q5, Q9, Q14.

## Open questions

- Is a later BuildBPS refresh published (2015-16 is 10 years old)?
- What do `Phase 1/2/3` mean precisely (data key PDF, see [docs/README.md](docs/README.md))?
- Why do `BPS_Total_GSF` and `BPS_GSF` differ for some rows?
