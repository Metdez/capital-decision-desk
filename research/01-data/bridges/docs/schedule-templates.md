---
title: MassDOT typical bridge project schedule templates (state and municipal ROW)
type: document-set
domain: bridges
confidence: MEDIUM
sources:
  - ../../../../Grokathon-main/data/bridges/templates/PUBLIC_massdot_schedule_templates/typical_bridge_state_ROW.pdf
  - ../../../../Grokathon-main/data/bridges/templates/PUBLIC_massdot_schedule_templates/typical_bridge_municipal_ROW.pdf
  - ../../../../Grokathon-main/data/bridges/SOURCES.csv
related:
  - ./README.md
  - ./public-bid-tabulations.md
  - ./rules-doc-set.md
updated: 2026-12-05
---

# MassDOT schedule templates

**Provenance: PUBLIC.** "Typical Bridge" project schedules from MassDOT, revised 03/04/2024 (SOURCES.csv gives the mass.gov URLs). Printouts of an MS Project plan, 16 pages each, native text.

## What they are
A WBS-coded task list (`WBS, ID, Task Name, Start, Finish` plus a Gantt strip) titled "BL PDS Schedule Grouped by Area of Work", with placeholders such as `<MassDOT Project Manager Name>` and `<Contract #>`. Status date 4/1/2023, report run 3/13/2024. About 450 tasks each (state 450, municipal 453 by my regex count, approximate).

Top-level work areas (WBS prefix): `CNT` contract/project management and milestones, `PD` project development, `HWY` design (survey, bank-full-width survey, wetland delineation, functional design report, design justification workbook, pre-25%, 25% and 100% design packages), `BRD` bridge design, `ENV` environmental (permits), `ROW` right of way.

## State ROW vs municipal ROW (same template, two timelines)
| Milestone | State ROW | Municipal ROW |
|---|---|---|
| PRC approval | 4/3/2023 | 4/3/2023 |
| Design contract NTP | 7/5/2023 | 7/5/2023 |
| PM submits advertising documents | 9/7/2026 | 8/17/2026 |
| Advertise | 9/19/2026 | 8/29/2026 |
| Bid opening | 10/27/2026 | 10/6/2026 |
| Construction NTP | 12/29/2026 | 12/8/2026 |
| Design phase ends | 9/18/2026 | 8/28/2026 |
| ROW phase ends | 9/2/2026 | 12/11/2025 |
| Environmental ends | 8/15/2027 | 8/15/2027 |
Roughly 3.7 years from PRC approval to construction NTP; the municipal variant runs about three weeks shorter at the end because its ROW work finishes about nine months earlier.

## Why it matters
It is the only timeline reference in the data for "how long from approval to a bridge replacement". Bid-opening dates in the 3 bid tabulations (Sep 29 and Oct 6, 2026 for Revere and Bernardston) fall on or near the template's own bid-opening milestones (10/27 and 10/6), so the template is the right shape for a project-pipeline view. It does not contain bridge IDs or costs and does not join to any table.

## Owner decisions it informs
Programming and sequencing of replacement projects (when a project can reach bid), and what a town should expect for a municipal-ROW bridge. Related Action: `ProgramProject` (assign a project to a fiscal year).

## Open questions
- Task counts are approximate (regex over layout text; some wrapped rows may be missed or merged).
- Durations were not computed per task; only milestone and phase end dates were read.
- Whether MassDOT uses these templates as published for real projects is not established by the files.
