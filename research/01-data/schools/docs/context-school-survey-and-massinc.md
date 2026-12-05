---
title: Context reports: MSBA 2025 School Survey and MassINC "Fixing the Foundation" (Oct 2025)
type: document-set
domain: schools
confidence: MEDIUM
sources:
  - ../../../../Grokathon-main/data/schools/context/PUBLIC_msba_school_survey_2025.pdf
  - ../../../../Grokathon-main/data/schools/context/PUBLIC_massinc_fixing_the_foundation_2025-10.pdf
related:
  - ./msba-process.md
  - ./bps-long-term-facilities-plan-2023.md
  - ./fca-reports-simulated.md
  - ../README.md
updated: 2026-12-05
---

# Context reports

Both **PUBLIC** reference-pack documents (not tied to a single table). They give the statewide view that frames Boston's capital planning and how the MSBA scores buildings. Neither contains owner-internal data.

## 1. MSBA 2025 School Survey Report (`context/PUBLIC_msba_school_survey_2025.pdf`)
187 pages, ~28.8k words. **Narrative pages have a text layer; Appendix III (district/school findings tables, PDF p.~88-187) is images** (the text extraction of those pages contains only captions). I viewed PDF p.98 as an image: it is a Boston list (Chittick ... Kenny) with columns **Building Condition Rating (BCR 1-4), Building Condition Score, Site Condition, General Environment Rating (GER), GE Score, Learning Environment, Capacity, Building Safety, Universal Accessibility, Program Sufficiency, Instructional Technology, Capacity Rating, 2024-25 PK-12 enrollment, MSBA Capacity, Capacity Util %**, plus year built/renovated and GSF. That is **real, building-level, 2025 condition data for Boston schools**, but it is trapped in images; it needs OCR/vision extraction to be used. Boston pages appear to start around PDF p.96; only p.98 was verified.
- Structure (TOC p.7-9): Executive Summary p.9; Background p.15; Changing Enrollment Landscape p.19; Methodology p.33; Findings p.39 (General Environment p.51, Building Condition p.61); Appendix I Evaluation Criteria p.69; **Appendix II System Assessment Questions and Business Rules p.71-86**; Appendix III District/School Summaries p.87+.
- Method (p.38): assessor rates each site element/system on a **5-level scale: General Maintenance Only 0.00, Minor Repairs 0.20, Moderate 0.50, Major 0.90, Replace 1.10**, multiplied by weights into the Building Condition Score (lower is better) -> rating 1-4. A **fifth rating taxonomy** in the vault: BuildBPS (Adequate/Minor/Moderate/Replace/Not Present), simulated A (1-5), B (Good/Fair/Poor/Failed), C (% life), MSBA (GMO/Min/Mod/Maj/Rep). Appendix II gives the **business rules** per item, e.g. roofing surface: "Minor leaks evident throughout facility" = Moderate; "Leaks prevalent throughout facility creating hazardous situations" = Replace (p.72). That is a ready, public rubric for translating FCA deficiency text into a rating.
- Findings (p.10-12): statewide 1,556 schools assessed; BCR 1 rose from 50.2% to 67.4% of schools (848 to 1,048); BCR 3: 247 to 148; BCR 4: 21 to 19 (1.2%). 167 schools remain at BCR 3 or 4 (p.15). Half of schools are underutilized; ~88,000 fewer students vs 20 years ago (p.13).
- **ARP and heat pumps** (p.14): "the MSBA introduced heat pump conversion projects to its Accelerated Repair Program in 2025"; the annual cap was raised $500M (2004) to $800M (2020) to $1.2B (2023) and ARP grants can now sit outside the cap (p.15). Corroborates the ARP scope in [msba-process.md](./msba-process.md).
- Boston Appendix III rows I could see conflict with the simulated FCA in a useful way: Ellison-Parks Early Education School shows BCR **1** in 2025 (real survey), while the **simulated** FCA for BPS-007 reports $1.9M deferred maintenance and a "Failed" controls system. Another reminder that SIMULATED FCAs are not real conditions.

## 2. MassINC / WRRB "Fixing the Foundation" (Oct 2025) (`context/PUBLIC_massinc_fixing_the_foundation_2025-10.pdf`)
52 pages, ~19k words, **text layer present**. Policy report by MassINC Policy Center and the Worcester Regional Research Bureau (Joe Kriesberg; Paul Matthews). Structure (TOC): Executive Summary p.1; Section 1 How school building policies underserve urban communities p.13 (Overview of the MSBA process p.13, local approval p.15-16, reimbursement rate calculation p.18); Section 2 Regressive funding p.20; Section 3 Disparities in access p.25; Section 4 Price and pace of progress p.33; Section 5 Blueprint for a more equitable future p.35; Appendix A facility condition ratings (BCR, GER, Capacity rating) p.39; B scenario modeling p.42; C reimbursement analysis p.43.
- Key numbers (executive summary, p.2-5): Boston and Gateway Cities are 32% of schools but received under **19%** of Core Program invitations 2015-2024 (suburban 57% of invitations, 43% of schools); schools with the best BCR (Levels 1-2) got 65% of invitations; **"Boston and the Gateway Cities saw average reductions of 34 and 19 percentage points, respectively"** below the statutory reimbursement rate (2008-2024), vs 12 points for other communities; 276 high-need schools cost ~$14 billion, ~50 years at the current pace; a stricter list of 46 high-need schools costs ~$2.1 billion.
- Definition (p.7): "statutory reimbursement rate" = the maximum under state law; "actual reimbursement rate" = state funding awarded as % of total project cost. MSBA cost-control policies typically lower the actual rate.
- **Relevance for the owner:** the `SIMULATED_district_context.json` assumes a **55% reimbursement** rate "for the exercise"; MassINC's finding (Boston's actual rate runs far below its statutory rate) is a reason to model the rate as a range, not a constant. The Boston actual rate is not in this pack.

## Link to tabular data
- **School Survey:** join by school name/address and `Year Built` to `DERIVED_school_buildings.csv`; there is no BUILDING_ID. MSBA Capacity/Utilization can validate `SIMULATED_building_attributes.csv` capacity (an external real benchmark for the simulated `DESIGN_CAPACITY_SIM`).
- **MassINC:** no table join; supports assumptions and narratives.

## Owner decisions informed
Equity-weighted prioritization (School Committee priority 2 in `SIMULATED_district_context.json`); whether to count on MSBA money; Core vs ARP; use of public ratings alongside internal FCA.

## Open questions
- Extract the Boston block of Appendix III with vision/OCR and compare 2025 BCR to `OVERALL_BUILDING_CONDITION_2015` (not done).
- MSBA pages p.38 scoring thresholds that map weighted scores to ratings 1-4 were not read.
- MassINC Section 1 statements about local approval requirements (p.15-16) were not read in full.
