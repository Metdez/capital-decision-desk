---
title: Screens to build (per track) with wireframes
type: design-ref
domain: cross
confidence: MEDIUM
sources: [../../Grokathon-main/README.md, pattern files in this folder]
related: [design-direction.md, pattern-map-with-list.md, pattern-entity-detail.md, pattern-ai-copilot-citations.md, pattern-approval-signoff.md, pattern-audit-log-version-history.md, README.md]
updated: 2026-12-05
---

# Screens to build

Shared shell on every screen: left nav, top bar with Cmd-K search, right **object drawer** (same component for School/Bridge), `SIMULATED` badge where data is simulated. Data names are from the hackathon brief only; check exact columns in `01-data`.

## Schools track (audience: school committee)

### S1. Portfolio map + ranked list  ([map pattern](pattern-map-with-list.md), [table](pattern-faceted-table-filters.md))
```
+--------------------------------------------------------------+
| [Cmd-K Search schools...]            Year: FY27  [Scenario v] |
+--------------+-----------------------------------------------+
| Facets       |  KPI: 141 bldgs | 38 poor | $412M need | 12 MSBA|
|  Condition   +----------------------+------------------------+
|  Grade band  |  Ranked list         |   MAP (MapLibre)       |
|  Energy      |  1 Hurley  FCI .62 ● |    ●  ●   pins by       |
|  MSBA stage  |  2 Orchard ...     ● |  ●   ● ●  condition     |
+--------------+----------------------+------------------------+
```
### S2. School object view (drawer or page)  ([entity](pattern-entity-detail.md))
```
| Hurley K-8  [Poor ●]  [Ask AI]                               |
| Properties        | Tabs: Overview | Condition | Energy | Plans|
|  Built 1962       | Condition by system (bar per system)        |
|  Enrollment 590   | Capital plan line items  | Work orders      |
|  FCI 0.62         | Timeline: assessments, minutes, decisions   |
```
### S3. Capital scenario builder  ([budget pattern](pattern-budget-scenario-planning.md))
```
| Budget [$ 40M slider]  Objective [Risk per $ v]  [Save scenario]|
| Chart: cumulative risk reduced        | Compare: A | B | C     |
| Table: project | cost | risk | students | [x] include         |
| AI note: "Dropping #4 funds #7 and #9" [cites]  [Send for approval]|
```
### S4. Committee brief (printable)  ([doc viewer](pattern-document-viewer-annotations.md))
```
| Title / date / prepared by AI draft  [Edit] [Export PDF]       |
| Narrative with [1][2][3] citations -> right: source list       |
| Decision box: Recommend / Alternatives / Cost / Equity impact  |
| [Approve for committee] [Request changes]  signer: ____        |
```
### S5. Copilot panel (right slide-over)  ([AI pattern](pattern-ai-copilot-citations.md))
```
| Ask: "Why is Hurley above Orchard?"                            |
| Answer with superscripts ¹ ² ³                                 |
| Agent trace v (queried 2 tables, read minutes p.4)             |
| Sources: ¹ BuildBPS rating  ² minutes 2025-03 p.4  [open]      |
| Suggested: [Compare to Orchard] [Add to brief]                 |
```
### S6. Decision & audit log  ([audit](pattern-audit-log-version-history.md))
```
| Date | Actor(human/AI) | Action | Object | Sources | Diff |
| Filters: Actor | Action | Object   [Download CSV]              |
```

## Bridges track (audience: MassDOT bridge engineers)

### B1. Triage queue + map  ([map](pattern-map-with-list.md))
```
| Filters: Rating<=4 | Scour | Storm exposure | Open WO          |
| Queue (ranked by AI risk)       | MAP pins by lowest rating     |
| 1 B-12-045 Superstructure 4 ▲   |                               |
| row: reason chips (rating drop, NOAA storm, overdue inspection) |
```
### B2. Bridge object view  ([entity](pattern-entity-detail.md))
```
| B-12-045  Rt 9 over Mill R.  [Poor]  [Ask AI]                  |
| Props: year built, ADT, last insp.| Rating history 1992-2025 chart|
| Elements table (condition states) | Bid-price benchmarks          |
| Linked: inspections, work orders, storms, reports (PDF)        |
```
### B3. Inspection report reader with extraction  ([doc viewer](pattern-document-viewer-annotations.md))
```
| PDF page (highlights)           | Extracted findings (AI, violet)|
|  [scanned, OCR]                 |  Crack, girder 3 [sev 3] [✓][✗]|
|                                 |  Conflicts with prior rating ⚠ |
| Thumbnails                      |  [Create work order]           |
```
### B4. Work orders + crew calendar  ([kanban/schedule](pattern-work-orders-scheduling.md))
```
| Board: Proposed | Approved | Scheduled | Done   | Table | Timeline|
| Crew timeline: Crew A ▓▓░░▓▓  Crew B ░▓▓▓░░  (red = overbooked) |
| AI: "Move WO-88 to Thu, avoids storm window" [Apply]           |
```
### B5. Repair recommendation + sign-off  ([approval](pattern-approval-signoff.md))
```
| Evidence (report excerpt, ratings, cost) | Decision panel      |
| Option A repair $180k | B replace $2.1M  | AI pick: A [cites]  |
|                                          | [Approve][Request ch.][Decline]|
|                                          | Reason: ________    |
```
### B6. Ontology map and audit  ([graph](pattern-graph-explorer.md), [audit](pattern-audit-log-version-history.md))
```
| Bridge --has--> Inspection --raises--> Finding --drives--> WO  |
| Click node = object drawer; 1-2 hop focus; Audit tab below     |
```

## Open questions

- Which 5-6 screens survive a 5.5-hour build? Suggest S1,S2,S4,S5 and B1,B2,B3,B5 with the audit log as a shared component.
- Whether to ship one shared shell for both tracks (likely yes).
- Exact column names for properties: take from each `DATA_DICTIONARY.md`, not from this file.
