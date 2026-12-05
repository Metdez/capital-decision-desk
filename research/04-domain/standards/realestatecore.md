---
title: RealEstateCore (REC)
type: standard
domain: schools
confidence: MEDIUM
sources: [https://www.realestatecore.io/introduction, https://github.com/RealEstateCore/rec, https://github.com/Azure/opendigitaltwins-building, https://github.com/RealEstateCore/realestatecore.github.io, https://iotdigitaltwinplm.com/project-haystack-vs-brick-schema-vs-realestatecore-building-digital-twin-ontology-2026]
related: [./brick-schema.md, ./bot-building-topology-ontology.md, ./iso-55000-19650.md]
updated: 2026-12-05
---

# RealEstateCore

**What it is.** An ontology for the real-estate domain from a Swedish consortium: spaces (Campus, Building, Floor, Room, Zone), building components vs spaces, assets, agents/people, capabilities and sensors. Spatial modelling is aligned with W3C BOT; asset/equipment part was built with Brick. Distributed as OWL (older), **DTDL** (Azure Digital Twins) and in **REC 4.0 as SHACL and DTDL**, a backwards-incompatible rewrite (OWL deprecated), per a 2026 comparison article.
**Repos (verified):** [RealEstateCore/rec](https://github.com/RealEstateCore/rec) (BSD-3-Clause, 112 stars), [Azure/opendigitaltwins-building](https://github.com/Azure/opendigitaltwins-building) (MIT, 177 stars, DTDL 3.x models).

## Fit to our data
Useful classes: `Building`, `Floor`, `Room`, `Campus`, `RealEstate`, `Asset`, plus relations `locatedIn`, `includedIn`, `isPartOf`. A BPS **School** is a campus/organization using one or more **Buildings** (matches our `School` vs `Building` split: `BUILDING_ID` BPS-031 vs `DESE_SCHOOL_CODE`; some buildings house several schools, e.g. `Cooresponding_Campus_ID` in BERDO).
Brick 1.4+ already pulls REC locations, so adopting REC for locations is the direction of travel.

## Use in a 1-day build
**Borrow class names and relation names** (`Building`, `Floor`, `Asset`, `locatedIn`) for the object model; do not import the ontology. Good enough to claim alignment.

## Open questions
- Which REC release the Brick 1.4/1.5 builds pin; REC 4.0 SHACL file URL not captured.
