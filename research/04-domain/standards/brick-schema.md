---
title: Brick Schema
type: standard
domain: schools
confidence: HIGH
sources: [https://github.com/BrickSchema/Brick, https://github.com/BrickSchema/py-brickschema, https://github.com/BrickSchema/Brick/releases, https://iotdigitaltwinplm.com/digital-twin-ontology-brick-schema-rdf-shacl-semantic-model-building-iot-2026]
related: [./realestatecore.md, ./project-haystack.md, ./bot-building-topology-ontology.md, ./recommended-alignment.md]
updated: 2026-12-05
---

# Brick Schema

**What it is.** An RDF/OWL ontology + SHACL shapes for building equipment, points (sensors/setpoints), locations and their relationships (`brick:feeds`, `brick:isPartOf`, `brick:hasPoint`...). Queried with SPARQL.
**Authority / community.** Open community project (BrickSchema org).
**Version.** Latest stable 1.4.x (1.4.4 noted in a 2026 article); 1.5.0 release candidate in progress. Brick 1.4 vendors RealEstateCore (REC) for locations; location classes are being deprecated in favour of REC.
**Repo (verified):** [BrickSchema/Brick](https://github.com/BrickSchema/Brick) BSD-3-Clause, 417 stars, pushed 2026-12-05. Python: [py-brickschema](https://github.com/BrickSchema/py-brickschema) (rdflib graph with Brick loaded, OWL-RL `expand`, SHACL `validate`, SPARQL).

## Fit to our data
Brick is for **BMS-instrumented buildings** (AHU, VAV, meters). Our school systems are coarse (18 systems per building, no points). Reusable concepts: `brick:Boiler`, `brick:Chiller`, `brick:Lighting_System`, `brick:Electrical_Meter`/energy meter, `brick:Building`, `brick:Floor`. `SIMULATED_building_systems.SYSTEM` ("Boiler / heating plant", "Controls / building automation") maps loosely. Meters for `PUBLIC_energy_monthly_bps.AccountNumber` (utility accounts) could be Brick `Meter` entities with timeseries references.
Bridges: not applicable.

## Use in a 1-day build
**Optional, low priority.** Value is credibility with building-tech engineers and free SHACL validation via py-brickschema. Cost: mapping effort for little gain at system level. If used: type school systems with Brick classes in a `brick_class` property and emit TTL. Otherwise cite as a later alignment path.

## Open questions
- Which Brick class best fits "Heating distribution (piping, radiators)" and "Secure entry" (no obvious class)?
