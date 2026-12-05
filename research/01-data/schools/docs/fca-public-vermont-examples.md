---
title: Public FCA examples (Vermont, Bureau Veritas, 2023) and comparison with the simulated BPS FCAs
type: document-set
domain: schools
confidence: HIGH
sources:
  - ../../../../Grokathon-main/data/schools/docs/PUBLIC_other_fca_examples/vermont_south_burlington_hs_fca.pdf
  - ../../../../Grokathon-main/data/schools/docs/PUBLIC_other_fca_examples/vermont_woodstock_ms_hs_fca.pdf
  - ../../../../Grokathon-main/data/schools/SOURCES.csv
  - https://outside.vermont.gov/agency/aoe/schoolfacilitiesassessment/
related:
  - ./fca-extraction-schema.md
  - ./fca-reports-simulated.md
  - ./bps-long-term-facilities-plan-2023.md
  - ../README.md
updated: 2026-12-05
---

# Public FCA examples: Vermont (Bureau Veritas)

**Provenance: PUBLIC**, real reports, kept as published (`SOURCES.csv`: Vermont Agency of Education, School Facility Condition Assessment 2023; URL above, downloaded 2026-12-03). They are included as reference for what a **real** FCA contains, so an extraction pipeline built on the simulated BPS reports also works on real ones. Both PDFs have a full **text layer** (not scanned); the tables extract as columns with `pdftotext -layout`. Charts (needs-by-year, plan-type distribution) are images and have no text.

| File | Building | Report date | Pages | Words |
|---|---|---|---|---|
| `vermont_south_burlington_hs_fca.pdf` | South Burlington High School Main Building (PS272), 157,000 sf (verified), site developed 1960, renovated 1995 | 2023-09-21 (site visit 2023-08-22) | 83 | ~23k |
| `vermont_woodstock_ms_hs_fca.pdf` | Woodstock Middle/Senior campus (PS356-SU012): Main Building 1956 (60,000 sf) + Addition 1968 (70,000 sf) | 2023-05-01 (site visit 2023-01-04) | 103 | ~23k |

Both prepared by **Bureau Veritas** (BV Project #158982.22R000-303.379 and -382/383.379) for Vermont Agency of Education FCA Phase Two. Note that the BPS Long-Term Facilities Plan says BPS contracted **Bureau Veritas** for its own FCAs (Appendix E, printed p.77), so the real BPS FCAs are likely close to this format (inference; the real BPS reports are not in this data pack). See [bps-long-term-facilities-plan-2023.md](./bps-long-term-facilities-plan-2023.md).

## Structure (table of contents, South Burlington, printed page numbers)
1 Executive Summary p.2 (Property overview p.2; Significant/Systemic Findings p.3; Facility Condition Index p.4; Facility-level FCI p.5; Plan Types p.7; Immediate Needs p.8) | 2 Building and Site Information p.15 | 3 Supplemental Evaluations p.17 (square-foot verification, PCB air testing, school educational capacity and programming space) | 4 Property Space Use p.19 | 5 ADA Accessibility p.20 | 6 Purpose and Scope p.21 | 7 Opinions of Probable Costs p.23 | 8 STEM/STEAM p.25 | 9 Energy Audit p.26 | 10 Historical Energy and Water p.27 | 11 Energy Conservation Measures p.32 | 12 Certification p.35 | 13 Appendices p.36: A Photographic Record, B Site Plans, C STEM/STEAM, D Educational Capacity, E Accessibility Review, **F Component Condition Report, G Replacement Reserves, H Depleted Value Report**. Woodstock has the same layout but per-building sections (Main Building, Addition) plus campus roll-ups.

## Fields a real FCA gives (and the simulated ones do not)
- **Facility Condition Index (FCI)**, defined p.4: "the ratio of the cost of current needs divided by current replacement value (CRV)". Bands: 0-5% new/well maintained, 5-10% serviceable, 10-30% "nearing the end of its useful or serviceable life", 30%+ "Renewal is now necessary". Also **3-, 5- and 10-year FCI** (needs in that window divided by CRV). South Burlington p.4: replacement value $39,250,000 ($250/sf), current FCI $73,400 = **0.2%**, 3-year $4,061,300 = 10.3%, 5-year $11,653,600 = 29.7%, 10-year $22,255,600 = **56.7%**. The immediate-only FCI hides the problem; the multi-horizon FCIs are the signal. `SIMULATED_building_attributes.csv` carries only one `FCI_SIM` number per building.
- **Needs-by-year table** (p.6): reserve, escalation, recurrence, deferred, cumulative FCI by year 2023-2042 (e.g. FCI 0.30 by 2028 with zero capital spend).
- **Immediate Needs table** (p.8): ID, location, UniFormat code (e.g. B1080, D1010), description, condition (Poor/Failed/NA), **Plan Type**, cost. Total $73,400.
- **Plan Types** (p.7, six): Safety; Performance/Integrity; Accessibility; Environmental; Retrofit/Adaptation; Lifecycle/Renewal. One plan type per line item.
- **Key Findings cards** (p.9+): "Balcony Structure in Poor condition ... Uniformat Code: B1010, Recommendation: Replace in 2025, **Priority Score: 88.7**, Plan Type: Performance/Integrity, Cost Estimate: $1,100 ... AssetCALC ID: 6959014". Priority scores run about 81-90 on the cards read.
- **Component Condition Report** (Appendix F, after the p.36 appendix list; page number not recorded): row per asset: UF L3 code, location, category, condition (Good/Fair/Poor/Failed), asset/component/repair, quantity, unit, **RUL** (remaining useful life in years, e.g. 0, 2, 5, 28), asset ID. Hundreds of rows per building.
- **Depleted Value Report / Depleted Value Index** (Woodstock p.17): "estimated percentage of collective system life left ... Remaining Useful Life (RUL) ... The sum of Depleted Value FCI and RUL will equal 100%"; Woodstock Main Building index 71.0%. **System Expenditure Forecast** table by system group (Structure, Facade, Roofing, Interiors, Conveying, Plumbing, HVAC, Fire Protection, Electrical, Fire Alarm & Electronic, Equipment, Special Construction, Site) by horizon (Immediate, 1-2 yr, 3-5 yr, 6-10 yr, 11-20 yr). Woodstock total $21,766,100.
- **Supplemental:** PCB air testing status, educational capacity and programming space, STEM assessment, energy audit with utility history and energy conservation measures. For BPS this overlaps `PUBLIC_energy_monthly_bps.csv` and BERDO.
- **Narrative:** "Significant/Systemic Findings" by discipline (Architectural; MEPF; Site) with text like "The mechanical equipment is end of life or nearing the end of life" (South Burlington p.3), plus "Recommended Additional Studies".

## Comparison: simulated BPS FCAs vs these
| Aspect | Simulated BPS (3 formats) | Real Vermont (BV) |
|---|---|---|
| Length | 2 pages, 18 systems | 83-103 pages, hundreds of components |
| Granularity | System level | Component level with UniFormat codes, quantities, units |
| Condition | 1-5 (A); Good/Fair/Poor/Failed (B); % life (C) | Good/Fair/Poor/Failed per component |
| Remaining useful life | Only format C (percent) | Per component RUL in years; plus Depleted Value Index |
| Cost | Repair cost per system (A); total (B); none (C) | Per line item, by year; FCI at 0/3/5/10 yr |
| Priority | Urgency words (B: None/Plan/Soon/Now); CSV: Immediate / Within 2 yrs / Within 5 yrs | Numeric **Priority Score** + Plan Type + recommended year |
| Replacement cost / CRV | In CSV `REPLACEMENT_COST_USD` only | Explicit replacement value and cost/sf |
| Assessor identity | Fictional consultant | Named firm, project number, certification section |
| Hazmat, ADA, capacity | Mentioned as findings only | Dedicated sections (PCB, asbestos, ADA Level III study, capacity) |

The schema in [fca-extraction-schema.md](./fca-extraction-schema.md) is the union: it has optional fields (`priority_score`, `plan_type`, `uniformat_code`, `remaining_useful_life_years`, `recommended_year`, `fci_horizons`) that are empty for the simulated reports and filled for real ones.

## Owner decisions informed
Prioritize repairs across the portfolio using needs-by-year and Priority Score; decide which buildings to repair vs. rebuild (compare 5- and 10-year FCI to replacement value); build a capital plan with a deferred-maintenance reserve; decide where to spend on hazmat. These are exactly the Actions in the BPS plan's rubric (see the Long-Term Facilities Plan note).

## Open questions
- Are the Bureau Veritas BPS FCAs published at `bostonpublicschools.org/fca` still online and in this format? Not checked (no web access was used); the URL comes from the BPS plan, Appendix E.
- The `Priority Score` formula is not defined in the pages read; it may be in Section 7 (Opinions of Probable Costs, Methodology). Not read in full.
- Text-layer page offsets: printed page numbers above come from the report footers; the PDF page index is likely offset by 1 for the cover (not verified for every page).
