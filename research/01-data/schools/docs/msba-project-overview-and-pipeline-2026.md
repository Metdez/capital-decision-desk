---
title: MSBA Project Overview Report, Capital Pipeline Status Chart and Estimated Bid Dates (Oct 2026)
type: document-set
domain: schools
confidence: MEDIUM
sources:
  - ../../../../Grokathon-main/data/schools/docs/PUBLIC_msba_project_overview_2026-10.pdf
  - ../../../../Grokathon-main/data/schools/docs/PUBLIC_msba_capital_pipeline_status_chart_2026-10.pdf
  - ../../../../Grokathon-main/data/schools/docs/PUBLIC_msba_estimated_bid_dates_2026-10.pdf
  - ../../../../Grokathon-main/data/schools/DERIVED_msba_project_list.csv
related:
  - ./msba-process.md
  - ./meeting-minutes-simulated.md
  - ../README.md
updated: 2026-12-05
---

# MSBA Oct 2026 status documents

**Provenance: PUBLIC.** Three MSBA documents, all dated October 2026 (the pipeline chart carries the render date "Tuesday, November 3, 2026").

| File | Pages | Text layer? | Notes |
|---|---|---|---|
| `PUBLIC_msba_project_overview_2026-10.pdf` | 55 (text splits to 56) | **Yes**, ~22.7k words | MSBA Board report "Capital Planning Project Overview Report, October 2, 2026". Tables extract as aligned columns. |
| `PUBLIC_msba_capital_pipeline_status_chart_2026-10.pdf` | 11 | **Broken**: text is extracted as garbled characters (font encoding). Page 1 is a chart image; the "Project Index" tables render correctly as images. **Use a vision/OCR model, or use `DERIVED_msba_project_list.csv`.** | I read pages 1-2 visually. |
| `PUBLIC_msba_estimated_bid_dates_2026-10.pdf` | 3 | **No text at all (0 words); image-only.** | I read all 3 pages visually: Gantt charts of 2026, 2027, 2028 estimated bid dates. |

## Project Overview Report: structure (printed page = PDF page - 1)
Capital Pipeline Overview (printed 2-4); Statements of Interest (5); **Core Program** (6-22: Eligibility Period, Consultant Selection, Feasibility Study, Schematic Design, Commissioning, Design Development, bid data, Construction, Closeout, Post Occupancy Evaluation); **Accelerated Repair Program** (23-27); Project Variances (28-30); Appendices A project status list, B 2026-28 estimated bid dates, C school construction costs vs economic indicators, D construction status.

Key facts (PDF page in brackets):
- **394 projects** invited and in the Eligibility Period/pipeline: 154 Core, 240 ARP; two Core projects removed at the August 2026 Board meeting [3].
- **SOI history table 2008-2026** [6]: e.g. 2024: 119 total SOIs (47 Core, 22 ARP), 2025: 126 (27 Core, 15 ARP), 2026: 34 Core SOIs. **2023: ARP paused** (Board memo Oct 26, 2022). ARP biennial since 2025; next opening January 2027. 2026 Core deadline Fri Apr 17, 2026.
- **Eligibility Period** [7-8]: 12 districts; table with columns Ed Profile Questionnaire, Maintenance, Enrollment, local authorization and day-count headers 30/60/90/180/270 days; "An agreed-upon enrollment is a key pre-requisite for the MSBA to commence a Feasibility Study."
- **ARP** [24-25]: 240 ARP projects in pipeline plus 309 already final-audited (549 in 166 districts). Invitations by year: 2025: 45 districts, 93 projects (44 roofs, 14 windows/doors, 10 roof+windows, 9 heat pumps, 16 roof+heat pump); 2024: 70 projects (roof/windows only); **2022: 33 projects incl. 16 boilers**; 2021: 28 incl. 8 boilers. So boilers disappear from ARP after 2022.
- **Boston rows in the narrative** [9-11]: Ruth Batson Academy (OPM selection Sept 2026; Designer TBD), Madison Park High (OPM selection Jan 2027), Shaw-Taylor Elementary (preferred schematic Board date Feb 2027).
- **Appendix A** (PDF p.33+) is the project status list that became `DERIVED_msba_project_list.csv`.

## Pipeline Status Chart (visual, Nov 3, 2026)
Page 1: stacked bars of **376 projects** (Core 144, ARP 232) by phase: OPM Selection 32, Designer Selection 11, Feasibility Study 14, Schematic Design 47, Approved Project Vote Pending 24, Design Development 37, Construction Completion 2028+ 50, 2027 8, 2026 11, up to 2025 5, Building Complete 24, Closeout 104, Final Audit Approved 9. Page 2 onward: "Project Index" by phase. Boston ARP in OPM Selection includes Ellis Mendell, Joseph J Hurley, Kilmer K-8, Lyon Upper 9-12, Margarita Muniz Academy, Mildred Avenue K-8, Orchard Gardens; Core: Madison Park High.
**Count mismatch:** 376 (chart, Nov 3) vs 394 (overview, Oct 2); the 18 difference (10 Core, 8 ARP) is plausibly Eligibility Period projects not in the chart's phases, but that is my guess, not stated.

## Estimated Bid Dates (image-only, Oct 2, 2026)
3 pages: 2026 (12 projects, 9,615 students, total project budget $2,303.3M, construction $1,808.4M; e.g. Revere High School $497.5M, South Shore Vocational $276.4M), 2027 (12 projects, $2,257.1M, e.g. Lexington High School $659.7M), 2028 (10 projects, $983.2M, e.g. Salem High, Needham Pollard MS, Brockton HS, Medford HS). **No Boston project appears on any of the 3 pages** (my reading of the images). Footnote: "Project Budget denotes total District costs, not the basis of the MSBA Total Facilities Grant."

## Link to tabular data
`DERIVED_msba_project_list.csv` is the structured version of Appendix A (SOURCE says "MSBA Project Status List (Consultant/Contractor Status), report date 10/2/2026"). Key: `MSBA_ID` (12 digits; digits 5-12 = DESE district + school stub; Boston = `00350000`) and `DISTRICT_AND_SCHOOL_AS_PRINTED` (free text, e.g. "Boston Quincy Elementary School"). **There is no BUILDING_ID in the MSBA data**; joining to `DERIVED_school_buildings.csv` needs fuzzy name matching (name mismatches expected: "Quincy Elementary School" vs "Quincy, Josiah Elementary"; "O'Bryant School of Boston Science Math &" is a wrapped/truncated string). My check: 46 rows have Boston's district code, split as 15 ARP boiler, 14 windows/doors, 9 roof, 3 new construction, 3 core with no scope, 2 heat pump; by phase Closeout 19, Design Development 7, Eligibility Period 6, Construction 5, Building Complete 4, OPM Selection 3, Designer Selection 1, Feasibility Study 1. TechBoston Academy has **no row** in the MSBA list.

## Owner decisions informed
Which Boston buildings already got MSBA money (check before drafting a new SOI), which Boston Core projects are already in the pipeline (Ruth Batson, Madison Park High, Shaw-Taylor), and realistic timelines for a Core project (feasibility to bid takes years; see the sample schedule in [msba-module3-feasibility.md](./msba-module3-feasibility.md)).

## Open questions
- The pipeline chart's garbled text layer: confirm vision extraction of all 11 pages if needed (pages 3-11 not read).
- Bid-date chart: only reading from images; numbers (budgets, dates) should be double-checked before use.
- Whether "Boston" rows with a null `Project_Scope` (Core Program, 3 rows) are early-phase projects with no scope yet: likely, not verified.
