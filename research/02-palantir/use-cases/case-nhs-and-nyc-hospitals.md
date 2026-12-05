---
title: Case - NHS England Federated Data Platform and NYC Health + Hospitals (public-sector Foundry deals under fire)
type: case-study
domain: cross
confidence: MEDIUM
sources:
  - https://pharmaphorum.com/news/concerns-voiced-palantir-wins-ps330m-nhs-data-contract
  - https://www.bbc.com/news/articles/c393w38lv3mo
  - https://lowdownnhs.info/private-providers/decision-time-on-palentir-data-platform-in-the-nhs/
  - https://www.foxglove.org.uk/campaigns/misleading-claims-about-palantir-nhs/
  - https://www.beckershospitalreview.com/healthcare-information-technology/nyc-health-hospitals-to-end-4m-palantir-contract
  - https://www.bmj.com/content/392/bmj.s611
related:
  - ./procurement.md
  - ./README.md
updated: 2026-12-05
---

# Case: two public health buyers

## NHS England Federated Data Platform (FDP)

| Field | Detail |
|---|---|
| Customer | NHS England |
| Problem | Join real-time operational data (beds, waiting lists, rosters, supplies) across trusts |
| What was built | Foundry-based federated data platform, with Accenture, PwC, NECS and Carnall Farrar as partners; award up to GBP 330M over 7 years (late 2023) ([pharmaphorum](https://pharmaphorum.com/news/concerns-voiced-palantir-wins-ps330m-nhs-data-contract)). NHS England said GP data would not be fed in and no company can access data without NHS permission |
| Outcomes | Contested. Foxglove says NHS England's two showcase examples were misleading ([Foxglove](https://www.foxglove.org.uk/campaigns/misleading-claims-about-palantir-nhs/)); the Lowdown cites HSJ reporting that long-term cost may exceed GBP 1bn ([Lowdown NHS](https://lowdownnhs.info/private-providers/decision-time-on-palentir-data-platform-in-the-nhs/)) |
| Criticism | Procurement called flawed and secretive, privacy, lock-in, trust (BMJ editorial calling for cancellation: [BMJ](https://www.bmj.com/content/386/bmj.q1712)) |

## NYC Health + Hospitals

| Field | Detail |
|---|---|
| Problem | Revenue-cycle optimization, Medicaid and public-benefit billing, scanning patient notes |
| Deal | Nearly $4M paid since Nov 2023; **not renewed**, expires Oct 2026 after public backlash ([Becker's](https://www.beckershospitalreview.com/healthcare-information-technology/nyc-health-hospitals-to-end-4m-palantir-contract), [BMJ](https://www.bmj.com/content/392/bmj.s611)) |
| Detail | CEO said "absolute firewall" against ICE data sharing, contract was always short-term, work moves in-house. Contract text reportedly allowed de-identified data use "for purposes other than research" (per Guardian, via secondary summary) |

## What we can copy / avoid

- **Copy:** the "federated" framing: the owner keeps data in place, platform sits on top.
- **Avoid:** vendor data-use clauses, opaque procurement, and unmeasured benefit claims. For judging, state clearly: owner owns data and ontology, exports are open, human signs off.

## Open questions

- Reported NHS contract end date of 2029 appeared only in a social media post (not cited here as fact).
- Current NHS FDP status after the early-2026 renewal point: not verified.
