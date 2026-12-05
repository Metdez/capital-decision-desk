---
title: SIMULATED_work_orders.csv (maintenance tickets, Dec 2021 to Nov 2026)
type: dataset
domain: schools
confidence: MEDIUM
sources: [../../../Grokathon-main/data/schools/SIMULATED_work_orders.csv]
related: [README.md, simulated-building-systems.md, derived-school-buildings.md, data-traps.md]
updated: 2026-12-05
---

# SIMULATED_work_orders.csv

**Provenance: SIMULATED.** Synthetic CMMS-style tickets, shaped like real maintenance data. `WORK_ORDER_ID` prefix `WO-S-` marks them as synthetic. No real BPS ticket is represented.

- **Grain:** one row = one maintenance ticket. **Rows:** 18,969. **Columns:** 11. **Primary key:** `WORK_ORDER_ID` (unique). FK `BUILDING_ID` 141/141, min 1 ticket per building.
- **Candidate Object type:** `WorkOrder` (key `WORK_ORDER_ID`; link `occursAt` Building). **Action:** `ApproveWorkOrder`, `PrioritizeWorkOrder`.

## Columns

| Group | Column | Meaning | Values |
|---|---|---|---|
| Key | `WORK_ORDER_ID`, `BUILDING_ID` | | |
| When | `DATE_OPENED` (2021-12-01 to 2026-11-29), `DATE_CLOSED` | Tickets per year: 2022 3,780, 2023 3,792, 2024 3,866, 2025 3,905, 2026 (11 months) 3,354; 2021 only December (272) | `DATE_CLOSED` null for 909 open |
| What | `TRADE` (HVAC 6,858; Plumbing 3,648; Electrical 2,581; Carpentry 2,431; Grounds 1,088; Roofing 1,079; Life safety; Elevator), `DESCRIPTION` (3,193 free texts, e.g. "Boiler lockout - reset needed" 1,082) | Template text with room numbers |
| Urgency | `PRIORITY` Normal 8,827, High 4,718, Emergency 2,993, Low 2,431 | Emergency tickets: HVAC 1,761, Plumbing 338, Roofing 286 |
| State | `STATUS` Closed 18,060, Open 450, Waiting on parts 230, Assigned 229 | |
| Effort | `LABOR_HOURS` (0-19.6, mean 3.2), `MATERIAL_COST_USD` (0-$1,863, mean $270) | Null for the 909 not closed; total labor 57,177 h, material $4.87M |

## Profile

- Median days to close: 12 (p90 46, max 235). By priority: Emergency 1, High 6, Normal 19, Low 39 (median). Closed never precedes opened.
- Heavy buildings: Madison Park Technical Vocational (`BPS-116`) 1,262 tickets (671,701 gsf, the largest building); Boston Latin School 706; Boston Latin Academy 630; Quincy Elementary 613; East Boston High 510; TechBoston 455. Volume tracks building size, so use **tickets per 1,000 sq ft** for comparisons.
- 214 tickets sit at Vacant buildings.
- Only labor and material are recorded: **no labor rate, no contractor cost, no asset or system id**.

## Quirks and traps

- **Stale open tickets.** 10 tickets open since Dec 2021 and 116 from 2022 still "Open", "Assigned" or "Waiting on parts". 427 of the 909 open tickets were opened in 2026. A "backlog age" metric is dominated by a long tail of probably-forgotten tickets.
- **No causal link to the simulated condition data.** Count of boiler-lockout tickets per building by simulated boiler condition (1 to 5): 5.4, 7.8, 7.4, 9.6, 6.3 on 9/65/38/20/9 buildings. There is no meaningful correlation. Do not build a story that work-order frequency validates the systems ratings.
- Dates are ISO text; descriptions are templated, so NLP gains are fake; the useful signal is trade, priority, building and timing (Snow/ice in winter, boiler in heating season).
- Ticket volume is flat year to year (~3,800), so trend lines show nothing; seasonality is the only dynamic.
- `LABOR_HOURS` is 0 for some closed tickets.

## Joins

`BUILDING_ID` to master 141/141. To systems by inference only (trade HVAC to HVAC group; roofing to Roof). No system id, so any link is a modelling assumption, to be labelled as such.

## Owner questions it supports

Where does maintenance effort go; recurring failures at one building (repeat problem, supports replace over repair); response times by priority; deferred maintenance signal; emergency ticket share per building. [owner-questions.md](owner-questions.md) Q5, Q12.

## Open questions

- How were tickets distributed across buildings (size-weighted or condition-weighted)? The generator is not in the pack (`generator/01_schools_master.py` is mentioned in `SOURCES.csv` but absent).
- Is there a real BPS CMMS (Facilities Management) export format to mirror?
