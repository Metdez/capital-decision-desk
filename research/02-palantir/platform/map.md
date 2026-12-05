---
title: Map (geospatial application)
type: concept
domain: platform
confidence: LOW
sources: [https://www.palantir.com/docs/foundry/map/overview/, https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm]
related: [workshop.md, ontology-core.md]
updated: 2026-12-05
---

# Map

Geospatial and temporal analysis/visualization integrating data from across Foundry. Renders with Web Mercator (EPSG:3857) and expects lat/lon in WGS 84 (EPSG:4326) ([overview](https://www.palantir.com/docs/foundry/map/overview/)). The Workshop Map widget shows ontology objects with geo properties; Pipeline Builder handles geospatial transforms ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)). Layer, drawing and search-around features exist but were not verified from the scraped text.

## Open-source equivalent candidates
MapLibre GL JS, deck.gl, Leaflet, Kepler.gl, OpenLayers, PostGIS, GeoPandas, H3, Martin / pg_tileserv, Protomaps.

## Open questions
- Layer model and object-to-layer binding not verified.
