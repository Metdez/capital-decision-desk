---
title: BPS Long-Term Facilities Plan, Final Draft, December 2023
type: document-set
domain: schools
confidence: HIGH
sources:
  - ../../../../Grokathon-main/data/schools/docs/PUBLIC_bps_long_term_facilities_plan_2023-12.pdf
  - https://www.boston.gov/sites/default/files/file/2024/01/Long-Term%20Facilities%20Plan%20-%20Final%20Draft.pdf
related:
  - ./fca-public-vermont-examples.md
  - ./msba-process.md
  - ./meeting-minutes-simulated.md
  - ../README.md
updated: 2026-12-05
---

# BPS Long-Term Facilities Plan (Dec 2023)

**Provenance: PUBLIC** (Boston.gov; "Final Draft"). 80 pages, ~25.2k words, text layer present; **printed page numbers equal PDF page numbers**. Figures (utilization graphs, maps) are images; tables extract as text.

## Structure (TOC, p.2)
Executive Summary p.6; Who is the BPS Community p.9; High-Quality Student Experience p.12; **Planning Framework** p.22 (Problem of Practice, Shifting the Physical Footprint, What could BPS look like, Capital Planning and the Green New Deal for BPS p.32, **Decision-making Rubric p.35**, Decision-making Process p.44, **Financing Strategy p.48**); **Current and Planned Projects** p.51 (New Builds and Major Renovations, Infrastructure Planning p.54, Mergers and Grade Reconfigurations p.58); What's Next p.60; Appendices p.66 (A Inventory of BPS Schools p.67, B Green New Deal engagement, C educational specs/capacity/EAQ, D Regulatory requirements p.75, **E Facilities Condition Assessment p.77**, F Glossary p.78).

## What it is useful for
- **Decision rules the owner already uses** (these are the criteria an agent should explain recommendations against):
  - Utilization target (p.23): "School capacity is ideal when it is close to full capacity ... ideally between 90-104% utilization ... not ideal when the utilization of the school building is below 84% or above 115%." Applies directly to the minutes' claims (O'Bryant 1518/1158 = 131%; Community Academy 39/84 = 46%) using `SIMULATED_building_attributes.csv` (`DESIGN_CAPACITY_SIM`). These thresholds can be implemented as a Boolean flag on `Building`.
  - **Building Experience Score** (p.36-39): four categories of the High-Quality Student Experience (I read the first two: Rigorous and Culturally Affirming Learning Experiences; Wellness and Enrichment), with thresholds such as: a building must have all four public spaces (gym, library/media, cafeteria, auditorium); distribution across **115 BPS buildings** (Figure 16, p.39).
  - **Rubric inputs** (Table 3, p.35): enrollment, utilization, building age, EUI (Figure 14), social vulnerability (CDC and Climate Ready Boston, Table 6), Educational Adequacy Quotient. This justifies the minutes-schema "equity" tags.
  - Schools in buildings that cannot support the experience "will be considered for mergers ... or closures" (p.44-45).
- **Financing** (p.48-49): capital plan is 5 years; FY24-28 plan has "more than $4 billion and 433 projects"; BPS is **25.3%** of the plan (average 17.9% since FY1986); G.O. bonds 76% of project funding, state and federal 16%; loan orders need **two two-thirds Council votes two weeks apart**. Operating funds (majority vote) pay day-to-day maintenance and may fund smaller repairs. Compare with `PUBLIC_capital_plan_fy27.csv` (51 BPS projects, $659.9M per `SIMULATED_district_context.json`).
- **Phase 1 infrastructure projects (Table 8, p.56)**: Building Envelope: **Boston Latin Academy (exterior walls, brickwork)**, Murphy K-8, UP Academy Boston, Mason, Clap; Infrastructure: Lucy Stone, Murphy HVAC, Dickerman; Life safety: fire-alarm panel projects at Barron, Curley, Hamilton, Hurley, Tobin. "Funding is also reserved for other, unforeseen work; emergency and safety work ... is always prioritized outside of the plan below utilizing our maintenance budget." The BLA roof leaks in the minutes are **not** in this list (walls only), consistent with an uncovered roof.
- **Table 12 (p.60)** timeline for the 2024 capital planning proposals; Table 10/11 mergers and reconfigurations (**TechBoston Academy 6-12 -> 7-12 for SY24-25**, p.59).
- **Appendix A (p.67-71)**: inventory of BPS schools with address and construction date, a **third source for the building master** (e.g. Ellison-Parks 108 Babson St 1998, which matches `BPS-007`; Community Academy of Science and Health 11 Charles St 1928, which matches `BPS-008A`).
- **Appendix E (p.77)**: "The Boston Public Schools Operations Department contracted **Bureau Veritas** to perform a comprehensive facilities assessment of each building in the BPS portfolio ... Facilities Condition Score ..., Modernization Score, Space Sufficiency Score, Energy Efficiency Score ... The FCA Data Dashboard and summaries and full reports for each building can be found at: https://www.bostonpublicschools.org/fca". So the real BPS FCA exists and was done by the same vendor as the Vermont examples; none of the real BPS FCA reports are in the data pack (unverified whether the URL still serves them).
- p.56 also states: "Developing budgetary requests based on FCA data will support planning. Conditions and useful life information in the FCA will allow for the prioritization of addressing repairs."

## Link to tabular data
Join by **school name / address** (no building ID): Appendix A addresses match `ADDRESS` in `DERIVED_school_buildings.csv`; `SY23-24 Building Construction Date` matches `YEAR_BUILT` in the cases checked. Capacity analysis uses `SIMULATED_building_attributes.csv`. Energy (Figure 14, EUI 2022) can be reproduced from BERDO fields `SITE_EUI_KBTU_SF_2023`.

## Owner decisions informed
Close/merge/right-size vs invest (rubric); which projects to put into the next capital plan; which to hand to MSBA; communication plan (public process, Table 12). The plan's own requirement "Every recommendation must be explainable to families at a public meeting" mirrors the simulated `school_committee_priorities_sim`.

## Open questions
- This is a Dec 2023 "Final Draft"; later adopted version, updates and the 2024 proposals are not in the pack.
- Figures 5-8 and 10-12 (capacity and utilization by building) are images; the per-building numbers are not in the text, so the Appendix C capacity report is not available as data.
