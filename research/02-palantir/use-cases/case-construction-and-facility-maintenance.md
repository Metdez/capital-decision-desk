---
title: Case - construction portfolio and facility-maintenance ontologies (Foundry)
type: case-study
domain: schools
confidence: LOW
sources:
  - https://www.palantir.com/offerings/construction
  - https://www.palantir.com/assets/xrfr7uokpv1b/2wHFhmOyPCnRETXzFXNh71/b1f0a9a8c1e2bfdd9a8a18f51606621e/2022_12_Supply_Chain_Construction_whitepaper_AW.pdf
  - https://www.bdemerson.com/case-studies/manufacturer-palantir-foundry-maintenance
related:
  - ./patterns.md
  - ./README.md
updated: 2026-12-05
---

# Case: construction portfolios and facility maintenance

Closest to the Schools track (buildings, work orders, capital). Evidence quality is weaker: vendor or reseller marketing, anonymized.

## A. Palantir for Construction (vendor claims)

- Digital twin for a multi-billion-dollar project portfolio "in days"; scheduling decisions written back to source systems; 10% overall project-management cost saving in one example; $126M procurement savings, 315% ROI, under 6 months payback (a Forrester TEI composite, not a single customer) ([Palantir for Construction](https://www.palantir.com/offerings/construction), [whitepaper](https://www.palantir.com/assets/xrfr7uokpv1b/2wHFhmOyPCnRETXzFXNh71/b1f0a9a8c1e2bfdd9a8a18f51606621e/2022_12_Supply_Chain_Construction_whitepaper_AW.pdf)).
- Features list includes post-construction predictive maintenance alerting and **energy usage prediction and optimization**, which matches our BERDO energy data.

## B. Industrial manufacturer facility maintenance (reseller case, anonymized)

BD Emerson says "client details are generalized, and in places combined across engagements", so treat as an **illustration of an ontology, not a verified case**.

- Objects: asset, facility, work order, inspection, sensor stream, part, bill-of-materials item.
- Behavior: threshold or model flags risk, recommends an inspection window, generates a prioritized work order with parts; planners use natural-language prompts; "every recommendation is explainable and auditable". Pilot in 8 weeks; "double-digit percentage" downtime fall (no exact number) ([BD Emerson](https://www.bdemerson.com/case-studies/manufacturer-palantir-foundry-maintenance)).

## What we can copy

- Object model for Schools: School (facility), Building system, Condition assessment, Work order, Capital project, Energy meter. For Bridges: Bridge, Element, Inspection, Work order, Bid item, Storm event.
- "Recommend -> human approves -> work order created" is the Action pattern.

## Open questions

- No public school-district Foundry deployment found. See [README](./README.md).
