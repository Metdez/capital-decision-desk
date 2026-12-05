---
title: Recurring workflows across Palantir and competitor cases that we should copy
type: concept
domain: cross
confidence: MEDIUM
sources:
  - https://palantir.com/docs/foundry/use-case-examples/reduce-rail-disruptions-through-intelligent-maintenance-prioritization
  - https://www.palantir.com/partnerships/jacobs/IRDR/
  - https://www.palantir.com/impact/disaster-response/
  - https://pal4c.com/palantir-document-intelligence
  - https://www.gao.gov/assets/gao-23-105556.pdf
related:
  - ./case-rail-turnouts.md
  - ./case-airbus-skywise.md
  - ./case-army-predictive-maintenance.md
  - ./case-water-utility-infrastructure.md
  - ./case-disaster-ishikawa.md
  - ./aip-bootcamp-examples.md
  - ./procurement.md
  - ./README.md
updated: 2026-12-05
---

# Patterns to copy

Each pattern below appears in at least two cases. Vocabulary follows the vault convention (Objects, Properties, Links, Actions).

| # | Pattern | Seen in | Schools version | Bridges version |
|---|---|---|---|---|
| 1 | **Unify assets as Objects with links** to inspections, work orders, parts/costs, events | Rail turnouts, Airbus, facility maintenance, water utility | School -> Building -> System -> Work order -> Capital project; energy meter links | Bridge -> Element -> Inspection -> Work order -> Bid item; Storm event link |
| 2 | **Prioritization queue** ranked by risk, cost and criticality, with the reasons shown | Rail (high-risk turnouts triaged), Airbus predictive alerts, Jacobs criticality analysis | Rank buildings by condition x enrollment x energy waste | Rank bridges by NBI rating trend, scour/storm exposure, repair cost |
| 3 | **Inspection triage**: new report in, structured findings out, urgency assigned, routed | Bootcamp "claims and defects triage", water early alerting | Condition assessments and work orders | Inspection reports (some scanned) -> critical findings first (BrM also has a Critical Findings module) |
| 4 | **AI document extraction with human review**: cheapest method first, VLM for scans, score quality, keep source page and box | AIP Document Intelligence; Enlaye "corroborate with sources" | Meeting minutes -> decisions and commitments | Scanned inspection PDFs -> element conditions |
| 5 | **Scenario planning for capital**: repair vs replace under budget and timeline | Rail integrated capital planning | "What does $X buy" across 141 buildings, MSBA pipeline | Network-level program with bid prices |
| 6 | **Recommend -> approve -> write back** (Action with human sign-off and audit trail) | Facility maintenance case, construction write-back, Skywise predictive work orders | Approve a project into the capital plan | Approve a work order / inspection reschedule |
| 7 | **Data-quality feedback loop**: flag suspicious values, let owners fix at source | Rail docs | Flag conflicting ratings across years or sources | Flag NBI rating jumps with no recorded work |
| 8 | **Common operating picture** (map + queue + events) | Ishikawa COP, Jacobs IRDR | Map of schools with condition and energy | Map of bridges with storms and flood exposure |
| 9 | **Reusable data model** so the second app is cheap | Ishikawa (24-hour app) | One School object powers all views | One Bridge object powers all views |
| 10 | **Context-based access and audit** | Ishikawa dynamic access control, Foundry markings and logging | No student-level data; role-based views | Role-based views for engineer vs public |
| 11 | **Measure outcomes explicitly** | GAO critique of Army predictive maintenance | Track hours saved on report review | Track days from report to work order |

## Build order suggestion (for the 1-day hackathon)

1. Objects and links on real data (pattern 1).
2. Priority queue with explanations (2, 7).
3. One AI step with citations and a human approve button, logged (3, 4, 6, 10).
4. A simple scenario slider on budget (5) if time remains.

## Open questions

- Which pattern gets the most weight with MassDOT or BPS staff? Mentors on the day can answer.
- Evidence that the queue changes real decisions (versus just displaying risk) is thin across all public cases; plan to show a measurable before/after.
