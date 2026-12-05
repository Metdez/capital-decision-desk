---
title: Case - US Army predictive maintenance and Army Vantage (Palantir)
type: case-study
domain: cross
confidence: MEDIUM
sources:
  - https://www.palantir.com/newsroom/press-releases/palantir-selected-by-army-materiel-command/
  - https://www.defensenews.com/news/2022/10/06/army-taps-palantir-for-predictive-maintenance-project
  - https://www.gao.gov/products/gao-23-105556
  - https://www.palantir.com/army-vantage
  - https://www.palantir.com/assets/xrfr7uokpv1b/LOdyBMg6DEORrraP0qiIa/fa12b95e0b65dcb864da49c0cabd1a90/Asset_Readiness_-_Case_Studies.pdf
related:
  - ./procurement.md
  - ./patterns.md
  - ./README.md
updated: 2026-12-05
---

# Case: Army predictive maintenance and Army Vantage

| Field | Detail |
|---|---|
| Customer | US Army Materiel Command (AMC); Army enterprise (Vantage) |
| Problem | Equipment availability, parts shortages, unscheduled breakdowns; readiness questions scattered across hundreds of systems |
| Data used | Maintenance, sensor and supply data; ERP and condition-based-maintenance tools (AMC); 160+ source systems and 30,000 datasets in Vantage (Palantir 2022 case-study PDF) |
| What was built | A secured environment to develop, test and deploy predictive-maintenance models on top of existing ERP/CBM tools, awarded after a competitive prototype phase ([press release](https://www.palantir.com/newsroom/press-releases/palantir-selected-by-army-materiel-command/)). Vantage is a readiness "digital twin" for 65,000+ units and 1.5M+ equipment authorizations |
| Deal size | AMC: $85.1M over 5 years (Oct 2022). Later consolidated into a $10B-ceiling, 10-year Army enterprise agreement (ceiling, not obligation) |
| Outcomes | Vantage helped contracting officers identify over $3.3B of unliquidated obligations ([Palantir](https://www.palantir.com/army-vantage), vendor claim) |

## Important honesty point on the numbers

GAO reports Army aviation predictive maintenance avoided about $24M (CH-47) and $215M (UH-60) and prevented serious accidents, **but these are Army condition-based-maintenance programs, not attributed to Palantir**. GAO also found the Army "do not have a specific metric and historical data sufficient to demonstrate a cause-and-effect relationship" with readiness ([GAO-23-105556](https://www.gao.gov/assets/gao-23-105556.pdf)). Do not quote them as Palantir results.

## What we can copy

- Keep the **existing system of record** (ERP, inspection database) and add a decision layer on top. That is also how we pitch "adoptable": nothing is ripped out.
- A **prototype-then-award** structure reduces buyer risk. Mirror it with a small pilot on 200 bridges or 141 schools.
- Measure outcomes explicitly. The GAO criticism (no cause-and-effect metric) is the lesson: ship a before/after metric (e.g. hours to triage a report) so the owner can defend it.

## Open questions

- Independent evidence that Palantir (rather than the sensors and programs) drove outcomes: not found.
- Air Force aircraft maintenance (e.g. C-5) case: not researched to a citable source here.
