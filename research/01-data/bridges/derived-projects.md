---
title: DERIVED_projects.csv (MassDOT design-build project list)
type: dataset
domain: bridges
confidence: MEDIUM
sources: [../../../Grokathon-main/data/bridges/DERIVED_projects.csv, ../../../Grokathon-main/data/bridges/SOURCES.csv]
related: [derived-unit-costs.md, derived-bridges.md, entity-relationship.md, README.md]
updated: 2026-12-05
---

# DERIVED_projects.csv

**Provenance: DERIVED** (converted from PDF) from the MassDOT Highway Division Design-Build Project List (updated 2026-08-11, [source](https://www.mass.gov/doc/highway-division-design-build-projects-listing/download)). File: [DERIVED_projects.csv](../../../Grokathon-main/data/bridges/DERIVED_projects.csv).

- **Grain:** one design-build project row. **Rows:** 61 (60 distinct `project_id`; `605276` appears twice, Beverly Bridge Street and Beverly-Salem Kernwood Avenue, so `project_id` is **not unique**).
- **Columns (12):** `source`, `project_id`, `description` (starts with town names, contains the BDEPT bridge number for 26 bridge projects), `project_type` (17 values; Bridge Replacement 29, Bridge Reconstruction/Rehab 14), `project_status` (Completed 28, Construction 16, Preliminary Design 13, Preliminary Design/Procurement 4), `rfloi_advt_date` and `ad_date_rfp_issued` (text like `Jan-24`, `-` or `TBD`), `district` (District 4: 18, 5: 13, 6: 9, 2: 8, 3: 7, 1: 3, plus `HQ`, `District 2 & 3`), `location`, `design_builder` (blank on 19), `contract_bid_or_estimate_usd` ($3.1M to $2.15B; mean $176M; bid for completed, estimate otherwise), `is_bridge` (52 True, 9 False).
- Dates are month-year strings, not ISO dates. `contract_bid_or_estimate_usd` mixes actual bids and estimates; do not sum without splitting by `project_status`.

## Does it link to the 200 bridges?
**No.** I extracted BDEPT numbers (pattern `X-NN-NNN`, after removing stray spaces, since descriptions contain `B-16- 009`) from all 61 descriptions: **0** match any of the 200 bridges. All 26 BDEPT numbers that do appear exist in the full statewide NBI, so the project list is joinable to the 5,311-bridge file ([stretch-nbi-full-2025.md](stretch-nbi-full-2025.md)) by BDEPT (chars 1-6 of the structure number, formatted `B-16-009`). A town-level overlap exists (Boston, Cambridge, Somerville, Sheffield, Egremont culverts) but not a bridge-level one. Treat this file as context for "what big projects exist nearby" and as a template of project phases.

## Owner questions
Is a poor bridge already covered by a design-build project; what is a realistic budget order of magnitude for replacement (compare with bid items in [derived-unit-costs.md](derived-unit-costs.md)). See [owner-questions.md](owner-questions.md).

## Candidate object type
`Project` (key `project_id` + row discriminator), with Link `Project -> Bridge` (many-to-many, built from BDEPT in the description).

## Open questions
- Several rows list multiple bridges (CSX design-build packages with six or seven BDEPT numbers); a bridge-project link table needs parsing of those lists.
- The list covers only design-build; ordinary design-bid-build projects, and the federal-aid STIP, are not here.
