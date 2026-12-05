---
title: OGC CityGML 3.0 and CityJSON
type: standard
domain: cross
confidence: LOW
sources: [https://github.com/opengeospatial/CityGML-3.0CM, https://github.com/cityjson/specs]
related: [./geosparql.md, ./ifc-4-3-ifcbridge.md, ./bot-building-topology-ontology.md]
updated: 2026-12-05
---

# CityGML / CityJSON

**What it is.** OGC's 3D city model standard. CityGML 3.0 is the conceptual model (repo `opengeospatial/CityGML-3.0CM`, MIT license, pushed 2026-10-16, 95 stars, verified). CityJSON is a JSON encoding of CityGML data model (repo `cityjson/specs`, CC0-1.0, pushed 2026-05-12, 128 stars, verified). CityGML has Building and Bridge feature types (from memory, unverified in this session) with LoD levels.

**Relevance.** 3D geometry for visualization. Our data has only point lat/lon, gross floor area, bridge length and deck width, so there is nothing to put in 3D without extra data.

## Use in a 1-day build
**Skip.** Mention only as an interoperability pointer. If a 3D map is wanted, use GeoJSON points and extruded buildings from open footprints (outside this standards scope).

## Open questions
- CityGML 3.0 version string, adoption date and its Bridge module were not checked against OGC pages.
