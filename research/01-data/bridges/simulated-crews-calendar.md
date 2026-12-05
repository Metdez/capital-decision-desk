---
title: SIMULATED_crews_calendar.csv (crew capacity and winter limits)
type: dataset
domain: bridges
confidence: MEDIUM
sources: [../../../Grokathon-main/data/bridges/SIMULATED_crews_calendar.csv, ../../../Grokathon-main/data/bridges/SIMULATED_work_orders.csv]
related: [simulated-work-orders.md, derived-bridges.md, entity-relationship.md, ontology-draft.md, owner-questions.md, README.md]
updated: 2026-12-05
---

# SIMULATED_crews_calendar.csv

**Provenance: SIMULATED.** Synthetic crew capacity and constraints. File: [SIMULATED_crews_calendar.csv](../../../Grokathon-main/data/bridges/SIMULATED_crews_calendar.csv).

- **Grain:** one crew. **Rows:** 7. **Primary key:** `CREW`. **Columns (9):** `CREW`, `DISTRICT`, `CREW_SIZE`, `HOURS_PER_WEEK_AVAILABLE`, `CAN_DO`, `CANNOT_DO`, `WINTER_RESTRICTION`, `BOOKED_THROUGH`, `SOURCE`.

| Crew | District | Size | Hours/week | Winter rule | Booked through |
|---|---|---|---|---|---|
| D6-BRG1 | District 6 (Greater Boston) | 3 | 100 | No deck concrete or joint work Dec 1 - Mar 31 | 2027-01-15 |
| D6-BRG2 | District 6 | 3 | 100 | same | 2027-01-15 |
| D6-BRG3 | District 6 | 3 | 60 | same | 2027-01-15 |
| D6-CONTRACTOR | District 6 | 6 | 120 | Concrete placement only with cold-weather protection | 2027-02-28 |
| D1-BRG1 | District 1 (Western MA) | 3 | 80 | no deck concrete or joint work Dec 1 - Mar 31 | **2026-12-20** |
| D1-BRG2 | District 1 | 3 | 60 | same | **2026-12-20** |
| D1-CONTRACTOR | District 1 | 6 | 120 | cold-weather protection | 2027-02-28 |

- **CAN_DO (in-house):** joints, deck patching, drains, railing, bearings cleaning, signs. **CANNOT_DO (in-house):** structural steel repair, bearing replacement, scour countermeasures (contract required). **Contractor crews CAN_DO:** on-call structural repairs, emergency shoring, scour countermeasures; `CANNOT_DO` blank.
- **Scheduling constraints this encodes:** (1) skill match: structural, bearing replacement and scour work must go to a `*-CONTRACTOR` crew; (2) season: no deck concrete or joint work Dec 1 - Mar 31 for in-house crews; (3) capacity: hours per week; (4) booking horizon: when a crew's calendar is full.
- Free-text constraints are not machine-readable: `CAN_DO` is a comma-separated string, `WINTER_RESTRICTION` a sentence. They must be parsed into rules (or modelled as properties of a `Crew` and `WorkType`).

## Computed with work orders
- Weekly hours capacity D6 in-house: 260 (3 crews); D1 in-house: 140 (2 crews); contractors 120 each.
- 2025 demand (estimated hours opened): about 85 per week in District 6 and 20 per week in District 1, so average capacity is not the bottleneck. The open backlog (259 orders, about 2,118 estimated hours) is a **timing and skill** problem: 89 are `Deferred - winter`.
- The dates: today in the exercise is 2026-12-05. D1 in-house crews are booked only through 2026-12-20 (two weeks away) and then enter the winter restriction (Dec 1 - Mar 31): the District 1 in-house crews cannot do deck concrete or joints until Apr 2027 anyway.
- **Data gaps:** `D1-BRG3` appears in 127 work orders but is **missing from this calendar**. No crew availability by date (holidays, leave), no travel time, no equipment, no per-crew skill by work type beyond the text.
- Violations: 31 "Reseal deck joint" orders closed in Dec-Mar by in-house crews ([simulated-work-orders.md](simulated-work-orders.md)).

## Owner questions
Can this crew do this repair now; when is the next window; which work must go to a contractor; what is deferred and why. See [owner-questions.md](owner-questions.md).

## Candidate object type
`Crew` (key `CREW`) with properties capacity, district, skills (list), restrictions (parsed), `booked_through`. Action: `Schedule crew` (human sign-off).

## Open questions
- Real crews are union, shift and territory based; the calendar is far simpler. What would a real MassDOT district export look like?
- Does `BOOKED_THROUGH` mean fully booked or simply the last scheduled date?
- What is the lead time for contractor mobilization (emergency shoring on a closed bridge)?
