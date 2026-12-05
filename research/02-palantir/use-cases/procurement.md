---
title: How governments buy Palantir, and the criticisms (adoptable-in-government lens)
type: concept
domain: cross
confidence: MEDIUM
sources:
  - https://www.washingtontechnology.com/contracts/2026/08/palantirs-no-bid-pipeline-just-got-bigger/415377/
  - https://www.stocktitan.net/news/PLTR/palantir-granted-fed-ramp-high-baseline-zkt7z503n6nb.html
  - https://pal4c.com/palantir-foundry-pricing
  - https://governancedocs.com/govramp-states
  - https://www.aclu.org/news/privacy-technology/palantir-deportation-roundup
  - https://hash.ai/blog/the-problem-with-palantir
related:
  - ./competitors.md
  - ./case-nhs-and-nyc-hospitals.md
  - ./README.md
updated: 2026-12-05
---

# Procurement and criticism

Why this matters: the hackathon scores "adoptable in government" at 20% (human sign-off, auditability, privacy, fits how public owners buy). Palantir is the reference point judges will compare against.

## How governments buy it

| Topic | What the sources say |
|---|---|
| Contract vehicles | Large federal awards: Army 10-year enterprise agreement, $10B ceiling, consolidating 75 contracts; the Army calls $10B the maximum, "not any specific obligations" ([pal4c](https://pal4c.com/palantir-foundry-pricing)). A Pentagon memo directs up to $243.9M through Mar 2027 and skips the FAR sole-source justification process ([Washington Technology, Aug 2026](https://www.washingtontechnology.com/contracts/2026/08/palantirs-no-bid-pipeline-just-got-bigger/415377/)). UK: G-Cloud 14 listing, and the NHS FDP award |
| Share of sole-source | GovTribe: $3.2B obligations since 2024, about half no-compete (same article). Palantir US government revenue was $809M in Q2 2026 |
| Typical deal sizes | No list price. Third-party estimates (low confidence): commercial $1M to $5M per year, pilots/bootcamps $200K to $500K ([cloudpricecalculators](https://cloudpricecalculators.com/palantir-calculator)); a public anchor is $2.2M for 12 months for one FedRAMP finance module on AWS Marketplace with a 200-user cap ([pal4c](https://pal4c.com/palantir-foundry-pricing)); UK G-Cloud 14 list prices reported as GBP 66,000 per server core per year and GBP 3M per year for a single-organisation licence ([Adaptrix](https://adaptrix.ai/palantir-alternative), secondary). NYC Health + Hospitals paid about $4M over about 3 years |
| Pricing model | Negotiated annual platform fee; metering by compute-seconds, storage, ontology volume; AIP tokens converted to compute-seconds ([Fluree](https://flur.ee/blog/palantir-ontology-explained)). Implementation often equals or exceeds license in year one (reseller view, [BD Emerson](https://www.bdemerson.com/article/what-is-palantir-foundry)) |
| Security authorizations | FedRAMP High for the whole suite (Palantir Federal Cloud Service) announced Dec 2024, plus DoD IL5/IL6 ([StockTitan press release](https://www.stocktitan.net/news/PLTR/palantir-granted-fed-ramp-high-baseline-zkt7z503n6nb.html)) |
| StateRAMP / GovRAMP | StateRAMP is now GovRAMP; 72-73 government organizations in 33 states participate (Massachusetts is listed as a state participant), but participation is not the same as a mandate ([GovernanceDocs](https://governancedocs.com/govramp-states), [Compyl](https://compyl.com/guides/stateramp-txramp-guide)). **Whether Palantir holds a GovRAMP authorization: not verified.** A FedRAMP High authorization is generally an input to fast-track state recognition (per [Knox Systems](https://knoxsystems.com/resources/stateramp-vs-fedramp)) |
| Try-before-buy | AIP bootcamps, 1 to 5 days; free AIP Developer Tier for individuals ([pal4c](https://pal4c.com/palantir-foundry-pricing)) |

## Criticisms

1. **Cost and opacity**: no price list, price spread of 2x to 3x between comparable buyers (reseller [Redress](https://redresscompliance.com/palantir-aip-foundry-negotiation)), NHS FDP cost reportedly rose from GBP 330M toward GBP 1bn (HSJ via [Lowdown](https://lowdownnhs.info/private-providers/decision-time-on-palentir-data-platform-in-the-nhs/)).
2. **Lock-in**: proprietary ontology and platform; data exportable as CSV/JSON but "not readily usable" elsewhere; weaker negotiating power at renewal ([HASH blog](https://hash.ai/blog/the-problem-with-palantir); HASH sells a competing product, so treat as an interested party).
3. **Privacy and civil liberties**: ICE contracts, a $30M ImmigrationOS build (Apr 2025) on top of an Investigative Case Management deal that has grown past $145M ([ACLU](https://www.aclu.org/news/privacy-technology/palantir-deportation-roundup)); a Feb 2026 letter from the NYC Comptroller asked for an independent human-rights risk assessment ([IPTP](https://immpolicytracking.org/policies/reported-palantir-awarded-30-million-to-build-immigrationos-surveillance-platform-for-ice)); NYC H+H dropped its contract after protests ([Becker's](https://www.beckershospitalreview.com/healthcare-information-technology/nyc-health-hospitals-to-end-4m-palantir-contract)).
4. **Data ownership of insights**: a 2017 NYPD dispute reportedly saw Palantir claim derived analysis as its own IP (single secondary source, [Discarded](https://www.discarded.ai/p/palantir-does-not-need-to-own-it)); low confidence.
5. **Sole-source concerns**: see the Pentagon memo article above.

## What this means for our build (design requirements to say out loud in the demo)

- Owner holds data and ontology; open formats; **no vendor lock-in** (the open-source stack is the answer to criticism 1 and 2).
- Human sign-off on every consequential Action; append-only audit log of who approved what, with model version.
- Privacy: bridges data is public; school data should stay at building level with no student-level records. Document this explicitly.
- Fit with how public owners buy: small pilot, under thresholds, exportable, hosted in a GovRAMP/FedRAMP-capable cloud. Public bid prices are already in the data.
- Contrast point for judges: Palantir costs seven figures a year and needs forward-deployed engineers; an open stack can run on a city IT budget.

## Open questions

- Massachusetts procurement rules and thresholds (COMMBUYS, MA ITD) for software pilots: not researched here.
- Palantir GovRAMP status and any existing Massachusetts state or city Palantir contract: not found. A Boston FOIA request about Palantir contracts with the Boston Regional Intelligence Center exists ([MuckRock](https://www.muckrock.com/foi/boston-3/contracts-with-palantir-boston-regional-intelligence-center-bric-198474)); outcome unknown.
