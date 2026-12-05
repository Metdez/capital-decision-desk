---
title: Case - Noto Peninsula earthquake disaster response, Ishikawa Prefecture
type: case-study
domain: cross
confidence: MEDIUM
sources:
  - https://www.palantir.com/impact/disaster-response/
related:
  - ./patterns.md
  - ./README.md
updated: 2026-12-05
---

# Case: Ishikawa Prefecture disaster response (Japan)

Government customer, local-government scale, privacy-heavy data. Useful for the "adoptable in government" angle.

| Field | Detail |
|---|---|
| Customer | Ishikawa Prefecture and the Japanese Cabinet Office |
| Problem | Jan 1, 2024 earthquake damaged 193,529 structures; 62,000 evacuated; evacuee data scattered across systems |
| Data used | Prefecture systems, LINE app data, NPO systems (15 sources in "Disaster Victim 360"); environmental data (roadblocks, landslides, satellite imagery) joined to village locations |
| What was built | In **7 weeks**: a Disaster Victim Database (launched Feb 24, 2024), a Common Operating Picture for the Joint Task Force to prioritize support, and **dynamic access control** that changes who can see a record as an evacuee moves between municipalities |
| Outcomes (vendor claim) | Faster decisions, a national standardized data model, and a heavy-rain app built in 24 hours in Sept 2024 by reusing the model ([Palantir](https://www.palantir.com/impact/disaster-response/)) |
| Privacy | Built with Japan's Personal Information Protection Commission; strict, location-based access controls |

## What we can copy

- **Reusable data model**: a standard Bridge or School object let the second app be built in 24 hours. Pitch the ontology as reusable.
- **Purpose- and context-based access** is the privacy story judges want (see [procurement](./procurement.md)).
- Weather/storm event layer joined to assets for prioritization.

## Open questions

- No independent evaluation found. No US FEMA/HHS Foundry case with measured outcomes was verified in this pass (only the HHS & CDC COVID connectivity listing at [Palantir impact](https://www.palantir.com/impact)).
