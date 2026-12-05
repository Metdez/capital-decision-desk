---
title: DERIVED_msba_project_list.csv (MSBA statewide project pipeline, Oct 2026)
type: dataset
domain: schools
confidence: MEDIUM
sources: [../../../Grokathon-main/data/schools/DERIVED_msba_project_list.csv, https://www.massschoolbuildings.org/wp-content/uploads/2026/10/Consultant_Contractor_Status.pdf, ../../../Grokathon-main/data/schools/rules/DERIVED_msba_process_notes.md]
related: [README.md, derived-school-buildings.md, simulated-cost-options.md, docs/README.md, data-traps.md]
updated: 2026-12-05
---

# DERIVED_msba_project_list.csv

**Provenance: DERIVED.** The Massachusetts School Building Authority (MSBA) Consultant/Contractor Status list (report date 10/2/2026), parsed from PDF by the organizers ([source PDF](https://www.massschoolbuildings.org/wp-content/uploads/2026/10/Consultant_Contractor_Status.pdf)). Parsing could introduce errors; check the PDF for anything that matters. Downloaded 2026-12-03. Process notes: [rules/DERIVED_msba_process_notes.md](../../../Grokathon-main/data/schools/rules/DERIVED_msba_process_notes.md); PDFs in [docs/README.md](docs/README.md).

- **Grain:** one row = one MSBA project (a school can have several: a boiler project then a windows project). **Rows:** 394 statewide, **46 Boston**. **Columns:** 13. **Primary key:** `MSBA_ID` (12 digits, unique 394/394).
- **Candidate Object types:** `MsbaProject` (key `MSBA_ID`), linked to `School`; also the statuses feed the `StatementOfInterest` process object.

## Columns

| Column | Meaning | Values |
|---|---|---|
| `SOURCE` | Fixed string with report date | 1 value |
| `SOI` | Year of the Statement of Interest that started the project | 2010-2025 (2025: 104 rows, 2024: 81) |
| `MSBA_ID` | **Embeds the school**: characters 1-4 = SOI year (matches `SOI` in 394/394), characters 5-12 = 8-digit DESE school code | e.g. `202400350302` = 2024 + Adams `00350302` |
| `DISTRICT_AND_SCHOOL_AS_PRINTED` | District and school name concatenated, **in scrambled order** when names are long (`Henderson K-12 Inclusion Boston School Upper`, `O'Bryant School of Boston Science Math &`) | 362 distinct |
| `DESE_DISTRICT_CODE_FROM_MSBA_ID` | District code (Boston `00350000`; 178 districts) | the column name is accurate; the school code is in `MSBA_ID` |
| `Project_Phase` | Closeout 100, Construction 80, Schematic Design 53, Eligibility Period 38, Design Development 35, Building Complete 28, OPM Selection 20, Feasibility Study 18, Designer Selection 11, Approved Project Vote Pending 8, Final Audit Approved 3 | |
| `Project_Type` | Accelerated Repair 240; Core Program 154 | Accelerated Repair = roof, windows/doors, boiler, heat pump; Core = major renovation or new building |
| `Project_Scope` | Roof 119, New Construction 93, Windows / Doors 44, Boiler 33, Addition / Renovation 19, Heat Pump 14 (+ combos) | 41 null: all early phases (Feasibility 14, Eligibility 12, OPM Selection 10, Designer Selection 5) |
| `Procurement_Type` | DBB 186, CM@R 57 | 151 null |
| `OPM`, `Designer`, `CM_GC`, `Commissioning_Consultant` | Firms | `-` means not yet assigned (OPM 68, Designer 72, CM_GC 205, Commissioning 158); not null |

## Boston slice (46 rows, 40 schools)

SOI years 2010-2025. By phase and type: 2025 SOIs are mostly **Eligibility Period** (Hurley K-8 roof, Kilmer K-8 windows, Lyon HS windows, Mendell windows, Mildred Avenue roof) or **OPM Selection** (Madison Park Technical Vocational HS core program, Margarita Muñiz heat pump, Orchard Gardens heat pump and roof); 2024 SOIs in **Design Development** (Adams, Everett, Gardner, Kenny, Murphy, O'Donnell windows or roof); 2023 **Feasibility Study** for Shaw-Taylor; Ruth Batson Academy core program in Designer Selection. Older projects are Closeout or Building Complete (boilers 2016-18 for Channing, Condon, McKay, Quincy, Sumner, Tobin; Carter new construction).

## Quirks and traps

- **Joinable through `MSBA_ID`, not through the name.** `MSBA_ID[4:12]` = `DESE_SCHOOL_CODE`: 44 of 46 Boston rows match a master building (38 distinct buildings; 4 codes map to two buildings each). The 2 misses are Dever (`00350268`, master has stale `00075892`) and Kenny (`00350328`, no building). Name matching is unreliable because of the scrambled name order.
- `DISTRICT_AND_SCHOOL_AS_PRINTED` for Boston rows starts with or contains "Boston" in the wrong place; do not rely on string prefixes.
- **Not a status of the building**: the list tracks funded or invited projects, not all needs. A building absent here may simply never have filed a Statement of Interest.
- `Project_Phase` ordering is a process sequence (Eligibility, Feasibility, Schematic ... Closeout); build an ordinal for sorting.
- No cost, grant, reimbursement rate or dates. Those sit in the Project Overview PDFs ([docs/README.md](docs/README.md)). [SIMULATED_cost_options](simulated-cost-options.md) assumes a 55% reimbursement rate.
- Lowercase and hyphen variants (`Lt Elmer J McMahon Holyoke ...`) show OCR-like errors in other districts.

## Joins

`MSBA_ID[5..12] = derived_school_buildings.DESE_SCHOOL_CODE` (44/46). `DESE_DISTRICT_CODE_FROM_MSBA_ID = 00350000` filters Boston. Statewide comparators for the same program are in this file (394 rows, 178 districts).

## Owner questions it supports

Which buildings already have an MSBA project and at what stage; which need a Statement of Interest; what repair vs core path is typical; who the OPM/designer firms are. [owner-questions.md](owner-questions.md) Q3, Q4, Q9.

## Open questions

- SOI submission dates and the 2027 deadline: only the simulated `2027-04-09` exists ([simulated-district-context.md](simulated-district-context.md)). Real date to be confirmed on the MSBA site.
- Do `-` values in `OPM` for Closeout rows mean never assigned (ARP) or missing parse?
