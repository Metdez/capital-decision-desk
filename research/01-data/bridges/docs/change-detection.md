---
title: Change detection, current vs prior inspection ("what got worse")
type: concept
domain: bridges
confidence: HIGH
sources:
  - ../../../../Grokathon-main/data/bridges/docs/SIMULATED_inspection_reports/
  - ../../../../Grokathon-main/data/bridges/docs/SIMULATED_inspection_reports_prior/
  - ../../../../Grokathon-main/data/bridges/DERIVED_rating_history.csv
  - ../../../../Grokathon-main/data/bridges/docs/PUBLIC_inspection_reports/
related:
  - ./simulated-prior-reports.md
  - ./simulated-inspection-reports.md
  - ./public-inspection-reports.md
  - ./inspection-extraction-schema.md
  - ./inspection-rules.md
  - ../derived-rating-history.md
updated: 2026-12-05
---

# Change detection

Goal: for every `Bridge`, compare the latest `Inspection` with the previous one and surface what got worse, so the DBIE reviews the changes first. Handbook 4.10.3 item 6 already asks the reviewer to "check that there is consistency of information between the current Inspection Report and previous Inspection Reports" (p4-22); this automates it. Handbook 4.6.10 even tells inspectors to write bullets "to allow the ease of comparison between successive inspection cycles" (p4-16).

## Data available
- 29 current/prior pairs (simulated). Pair key = BR. DEPT. NO. + BIN (equal to Item 8 in all 29). Gaps are 23 to 25 months.
- For the other 32 simulated bridges, and for every bridge generally, [DERIVED_rating_history](../derived-rating-history.md) gives yearly NBI ratings (rating deltas only, no findings).
- PUBLIC: real 2025 Ashfield reports vs the 2023-dated NBI snapshot (rating deltas only).

## Algorithm
1. Extract both reports with [the schema](./inspection-extraction-schema.md).
2. **Rating delta** per item 58-62: `current - prior`; flag any decrease; flag any decrease that crosses 4 (structurally deficient threshold) or 3.
3. **Deficiency match key** = `(group, element, normalised description)`. In the simulated set the key is exact because only 25 distinct description strings exist; for real reports use an LLM or embedding match on `(element, location, description)` with a human-checkable `quote`.
4. Classify each current deficiency: `NEW`, `PERSISTENT` (same key), `WORSENED` (quantity up or severity up), `IMPROVED`; classify each prior deficiency absent now as `RESOLVED_OR_REMOVED`.
5. Flag: any `NEW` with severity Severe or Critical; any `PERSISTENT` with Severe/ASAP older than one cycle; any rating drop; any new Critical; and **"ratings flat, findings worse"** (rating unchanged but at least one new Severe or Critical).
6. Interval check: months between inspections vs `frequency_months` (rule R7 in [inspection-rules](./inspection-rules.md)).
7. Output a ranked `ChangeSummary` per bridge with citations (file, page, quote) for every claim.

## Result over the 29 simulated pairs (computed)
| Pattern | Pairs |
|---|---|
| Rating dropped on at least one of 58-62 | 8 (A-13-014, A-13-027, C-10-003, C-18-036, P-10-060, S-03-002, S-17-039, W-09-009) |
| Ratings flat but new Severe or Critical findings | 9 (B-16-044, 052, 061, 080, 129, 181, 365, C-01-039, C-15-003) |
| Nothing changed except dates and people | 7 |
| Matched deficiencies (same key) | 76, with 0 quantity or severity changes |
| New deficiencies | 76 |
| Resolved or removed | 0 |
The "ratings flat, findings worse" class is the headline: a rating-only dashboard would show **nothing** for 9 bridges that gained 1 to 9 new Severe findings. C-10-003 is the one pair where 3 ratings fall at once (deck 6 to 4, superstructure 6 to 5, substructure 6 to 5) and 6 new Severe findings appear.

## Worked example: B-16-080 (4RQ), Boston, Item 8 `B160804RQDOTNBI`
Prior `B-16-080_4RQ_Boston_routine_2019-11-15.pdf` vs current `B-16-080_4RQ_Boston_routine_2021-11-23.pdf` (both SIMULATED; deficiency tables on page 1 of each).
| | Prior 2019-11-15 | Current 2021-11-23 |
|---|---|---|
| Item 58 / 59 / 60 / 61 / 62 | 4 / 6 / 4 / N / N | 4 / 6 / 4 / N / N (no change) |
| Frequency | 12 months | 12 months |
| Interval | | 24 months, double the 12-month frequency |
| Deficiencies | 1: Diaphragm connections with rusted-through bolts, 27 EA, Minor/Schedule | 7 rows (below) |
| Recommendations | none (priors carry none) | six "ASAP: address ..." bullets (wearing surface, deck, joints, piers, abutments x2) |
New in the current report, all Severe/ASAP: wearing surface potholes and delaminated patches 217 SF; deck map cracking and efflorescence 565 SF; joint seal torn, debris-filled, leaking onto bearings 218 LF; pier cap spalling with exposed rebar 75 SF; abutment spalled bridge seat, bearing area reduced 160 SF; abutment vertical cracks with efflorescence 473 LF. Persistent and unchanged: the diaphragm bolts (27 EA, Minor). Remarks in the current report for the deck read "Potholes ... Map cracking ... Joint seal torn", while the prior says "Overall the deck is in poor condition. No significant changes since the previous inspection."
Read-out for the DBIE: six new Severe findings across deck, joints, piers and abutments; no rating moved (deck and substructure already 4); the bridge went 24 months between inspections on a 12-month cycle; Severe/ASAP items now need an owner decision. A rating-only view shows nothing.

## Second example: W-09-009 (BU0), culvert
Prior 2021-11-27: Item 62 = 6, two Minor findings. Current 2023-11-13: Item 62 = 3, same two Minor rows persist and a new Critical/ASAP row appears ("Invert rusted through over 12 LF; voids forming in the roadway embankment above", p1). The current NBI table in DERIVED_bridges still has Item 62 = 7. This is detection of a **new Critical** and of an **inconsistency between report and tabular rating**; it also triggers the critical-finding rules (R3, R4).

## Real example: A-13-024 and A-13-020 (PUBLIC)
Report (2025) vs DERIVED_bridges (inspection `0323` / `0723`): Item 59 fell from 6 to 4 on both; A-13-015 and A-13-023 dropped by one on 58 and 59 ([table](./public-inspection-reports.md)). The delta comes from comparing a PDF against a table, which the same algorithm handles by setting `prior = tabular rating`.

## Caveats
- Simulated change is purely additive and quantities never drift; real reports describe the same defect in free prose with locations and dimensions (for example A-13-025 beams, pedestals and railing posts), so the real matching step needs an LLM and human confirmation.
- Prior-report ratings do not always match the NBI history for the same year (see [simulated-prior-reports](./simulated-prior-reports.md)); never gate on exact equality with the history file.
- Count and severity are comparable only if the same template and vocabulary were used. Simulated vs public vocabularies differ ([schema](./inspection-extraction-schema.md)).

## Owner decisions it informs
`PrioritizeReviewQueue` (DBIE reviews changed bridges first), `RequestFollowUpInspection`, `EscalateCriticalDeficiency`, `ApproveRepairWorkOrder`. The change summary is the evidence attached to each Action, with a quote and page.

## Open questions
- What threshold turns "new Severe/ASAP" into a recommended action vs a watch item? Not defined in the data or handbook.
- For bridges with no prior (32 of 61), is the NBI rating history an acceptable baseline?
