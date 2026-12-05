---
title: Case - freight railroad turnout maintenance prioritization (Foundry)
type: case-study
domain: bridges
confidence: MEDIUM
sources:
  - https://palantir.com/docs/foundry/use-case-examples/reduce-rail-disruptions-through-intelligent-maintenance-prioritization
  - https://www.palantir.com/offerings/palantir-for-rail
related:
  - ./patterns.md
  - ./README.md
updated: 2026-12-05
---

# Case: freight railroad turnout maintenance prioritization

The closest public analogue to "hundreds of bridges, limited repair budget". Vendor-authored; the customer is unnamed.

| Field | Detail |
|---|---|
| Customer | "A major freight railroad" (unnamed) |
| Problem | Repeat failures of turnout components caused service disruptions. 50k+ turnouts, so no team could attack the whole network ([Palantir docs](https://palantir.com/docs/foundry/use-case-examples/reduce-rail-disruptions-through-intelligent-maintenance-prioritization)) |
| Data used | Track component data from several systems, maintenance history, ERP data (the page says "all systems"; exact sources not listed) |
| What was built | Unified view of turnouts (Ontology object), risk flagging, operational apps for triage, an **integrated capital planning** module with **scenario analysis** to choose repair vs replace under timeline and budget limits, and a **data-quality feedback loop** that surfaces bad manual entries and lets crews submit corrections into the ERP |
| Outcomes (as published) | Under 6 months to roll out across all geographies; "a significant percentage of failures" occurred at turnouts already flagged high risk; capital plan built "on needs instead of historical spend". **No hard percentages published for this one.** |
| Related claim | Same vendor page for rail: a railroad recovered $20M/year of warranty claims and cut locomotive material spend 13% ([Palantir for Rail](https://www.palantir.com/offerings/palantir-for-rail)). Vendor claim, unaudited |

## What we can copy

- **Bridges:** an NBI-rated bridge is the "turnout". Risk-flag it, triage it, then feed a repair-vs-replace scenario view. Plan on needs, not on last year's spend.
- **Schools:** same shape with a building as the object. Condition rating + work orders + energy use produce a risk-ranked list, and a scenario view answers "what does $X of capital buy".
- **Data quality loop:** surface suspicious inputs (e.g. a rating that jumps up with no repair record) and route to a human to fix. Cheap to copy, and it is auditable.

## Caveats

- Vendor marketing, anonymized. We could not find an independent evaluation.

## Open questions

- Which railroad? Not named in any source found.
- What was the model behind "high risk" (rules or ML)? Not stated.
