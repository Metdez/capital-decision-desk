---
title: SIMULATED prior-cycle inspection reports (29 PDFs)
type: document-set
domain: bridges
confidence: HIGH
sources:
  - ../../../../Grokathon-main/data/bridges/docs/SIMULATED_inspection_reports_prior/
  - ../../../../Grokathon-main/data/bridges/docs/SIMULATED_inspection_reports/
  - ../../../../Grokathon-main/data/bridges/DERIVED_rating_history.csv
related:
  - ./README.md
  - ./simulated-inspection-reports.md
  - ./change-detection.md
  - ../derived-rating-history.md
updated: 2026-12-05
---

# SIMULATED prior-cycle inspection reports

**Provenance: SIMULATED.** Same template, watermark and page layout as [the current set](./simulated-inspection-reports.md), so the same parser works.

## What it is
29 previous-cycle routine reports, each paired with exactly one current routine report for the same Item 8 structure number (29 of 29 pair up on BR. DEPT. NO. + BIN; the structure number string is identical in all 29). Naming: `{BRDEPT}_{BIN}_{Town}_routine_{prior date}.pdf`. The two special reports (A-13-001, B-16-117) have no prior.

## What differs from a current report
- **No recommendations section.** The Recommendations block holds only the frequency bullet ("Continue inspections at the current frequency of N months."). Priors never carry an "ASAP: address ..." bullet.
- Remarks for components with no findings say "No significant changes since the previous inspection" (even though the prior has no prior).
- One prior (B-16-052, 2022-07-27) states "No deficiencies requiring action were noted." as a table row. The parser must handle a deficiency table with zero real rows.
- Prior deficiency counts are small (median 3, max 3); current counts reach 10.

## Pairing facts (computed over all 29 pairs)
- Gap between prior and current is 23 to 25 months in every pair, **including the 12-month and 6-month bridges** (see [inspection-rules](./inspection-rules.md): 8 pairs show a 23 to 25 month gap against a 12-month frequency and B-16-129 shows 23 months against 6).
- Matched deficiencies (same component + same description): 76. New in the current report: 76. Resolved or removed: **0**. Quantity changes on matched rows: 0. Severity changes on matched rows: 0. The generator only ever adds findings.
- 8 pairs have a rating change (all downward). 9 pairs have **no rating change but new Severe or Critical findings** (B-16-044, 052, 061, 080, 129, 181, 365, C-01-039, C-15-003). 7 pairs are identical in everything but dates and people.
- Prior ratings do not reliably equal [DERIVED_rating_history](../derived-rating-history.md) for the prior year. Example: B-16-129 prior report dated 2018-05-11 shows 6/3/6 for Items 58-60, which equals the NBI 2022-2025 rows, while the NBI 2018 row is 4/4/6. Do not use the history file to "validate" a prior report.

## Join and extraction
Same keys as the current set. Prior is just another `Inspection` object of the same `Bridge` with an earlier `inspection_date`. The linking rule used for change detection is in [change-detection](./change-detection.md).

## Owner decisions it informs
- "What got worse since last time" triage for the District Bridge Inspection Engineer (DBIE), before sign-off.
- Evidence of repair follow-through: since nothing is ever resolved between prior and current, an agent that expects resolved items will find none, and should treat "still present after 24 months with Severe/ASAP" as an overdue-repair signal.

## Open questions
- Is "no resolved deficiencies" a generator limitation or intended (repairs happen via work orders that are not reflected in the next report)? SIMULATED_work_orders has no structural repair type, so the loop cannot close in this data.
- Only 29 of 61 bridges have a prior. For the other 32, change detection can only fall back on [DERIVED_rating_history](../derived-rating-history.md).
