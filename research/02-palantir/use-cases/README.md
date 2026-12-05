---
title: Palantir use cases, procurement, competitors, patterns (hub)
type: hub
domain: cross
confidence: MEDIUM
sources:
  - https://www.palantir.com/impact
related:
  - ../README.md
  - ../../README.md
updated: 2026-12-05
---

# 02-palantir / use-cases

What Palantir and its competitors do with infrastructure and public-asset data like ours, and what we can copy for Schools and Bridges.

## Files

| File | What it holds |
|---|---|
| [patterns.md](./patterns.md) | The 11 recurring workflows to copy (priority queue, triage, document extraction with review, scenarios, approve-and-audit) |
| [procurement.md](./procurement.md) | How governments buy Palantir, FedRAMP/GovRAMP, price signals, criticisms; design requirements for the 20% "adoptable" criterion |
| [competitors.md](./competitors.md) | BrM, Bentley, Trimble/Cityworks, Esri, Maximo, Brightly, Snowflake, Databricks, plus Enlaye and the judges' orgs |
| [case-rail-turnouts.md](./case-rail-turnouts.md) | Freight railroad risk triage and capital planning (best analogue to bridges) |
| [case-army-predictive-maintenance.md](./case-army-predictive-maintenance.md) | Army AMC and Vantage; GAO caveats |
| [case-airbus-skywise.md](./case-airbus-skywise.md) | A350 production and Skywise predictive maintenance |
| [case-water-utility-infrastructure.md](./case-water-utility-infrastructure.md) | Jacobs/AIP water resiliency and power-line undergrounding |
| [case-disaster-ishikawa.md](./case-disaster-ishikawa.md) | Japan earthquake response, privacy-aware access control |
| [case-nhs-and-nyc-hospitals.md](./case-nhs-and-nyc-hospitals.md) | NHS FDP and NYC H+H: public-sector deals under criticism |
| [case-construction-and-facility-maintenance.md](./case-construction-and-facility-maintenance.md) | Construction and facility-maintenance ontologies (weaker evidence) |
| [aip-bootcamp-examples.md](./aip-bootcamp-examples.md) | Bootcamp use cases and Document Intelligence for scanned reports |

## Headline findings

1. **No public Palantir case for a US state DOT bridge inspection program or a school district was found.** Searches covered DOT, city, school and bridge terms; absence is not proof. Closest public analogues are freight rail turnouts, water utilities and building maintenance. Say this plainly in the pitch rather than implying precedent.
2. Palantir's repeatable pattern: Ontology of assets and work orders -> risk-ranked queue -> human-approved Action written back to source systems -> audit trail.
3. Most outcome numbers are vendor claims. The one independent audit (GAO on Army predictive maintenance) found no cause-and-effect metrics.
4. Government buying is under scrutiny: sole-source growth, NHS cost and trust fights, NYC hospitals not renewing. "Open, owner-controlled, human sign-off" is a credible differentiator.
5. BrM and Cityworks own the system of record. The gap is AI over documents plus action workflow, and Enlaye's own pitch ("show the source") is the style to match.

## Evidence quality key

Vendor page = claim. Reseller or aggregator = secondary. GAO, BMJ, Becker's, Washington Technology = independent reporting. Each file states its own confidence in frontmatter.

## Open questions

- Air Force aircraft maintenance, HHS Protect, FEMA: not covered to citation level in this pass.
- Palantir's state and local customer list is not public in one place; the sources found are anecdotal.
