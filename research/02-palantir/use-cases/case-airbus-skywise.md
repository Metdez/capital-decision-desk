---
title: Case - Airbus A350 and Skywise (Foundry)
type: case-study
domain: cross
confidence: MEDIUM
sources:
  - https://www.palantir.com/assets/xrfr7uokpv1b/7uEHPTEM0MkKtBFcx2zh63/9d75da5b76439717ac95135b5012479e/Palantir-Airbus-Partnership_Overview.pdf
  - https://www.aircraft.airbus.com/en/newsroom/press-releases/2019-06-airbus-and-united-airlines-partner-to-enhance-data-and-predictive
  - https://moments.top/en/library/airbus-a350-skywise
  - https://nickzhuchen.com/log/palantir-case-airbus-5-million-parts-one-operating-view
related:
  - ./patterns.md
  - ./README.md
updated: 2026-12-05
---

# Case: Airbus A350 production and Skywise

| Field | Detail |
|---|---|
| Customer | Airbus; then 100+ airlines via Skywise |
| Problem | A350 ramp-up: about 5 million parts, hundreds of teams, 4 countries, 8+ plants, scattered production data (secondary summary: [Nick Zhu](https://nickzhuchen.com/log/palantir-case-airbus-5-million-parts-one-operating-view)) |
| Data used | Scheduling, crew, parts, delivery, defect data; later flight, engineering, maintenance, work orders, spares |
| What was built | One shared production view for planning and troubleshooting (2015), extended to supply chain, scheduling and finance, then **Skywise** (2017), an open aviation data platform on Foundry with predictive alerts that raise maintenance work orders |
| Outcomes (vendor / press) | A350 deliveries accelerated 33% (Palantir claim). Palantir says 100+ airlines, 9,000 aircraft, 18,000+ monthly users; Allegiant quote: predictive alerting saves "no less than one aircraft out of service per day" ([Palantir/Airbus overview PDF](https://www.palantir.com/assets/xrfr7uokpv1b/7uEHPTEM0MkKtBFcx2zh63/9d75da5b76439717ac95135b5012479e/Palantir-Airbus-Partnership_Overview.pdf)). A secondary site cites 50,000+ daily users in a Feb 2026 renewal ([Moments](https://moments.top/en/library/airbus-a350-skywise)); not verified against Airbus primary |
| Pattern worth noting | Began as firefighting on one program, then expanded step by step. Multi-party data sharing needed strict isolation and logging |

## What we can copy

- Start with **one painful workflow** (bridge inspection backlog), not a platform pitch.
- Predictive alert -> **auto-drafted work order** a human approves. This is the Actions concept in the ontology vocabulary.
- Governance sells: Skywise is cited as working because competitors trusted data isolation and logging.

## Open questions

- Figures are 2019-2026 vendor and press numbers and differ across sources (9,000 vs 10,500 aircraft). Treat as order-of-magnitude.
