---
title: GeoSPARQL 1.1 (OGC)
type: standard
domain: cross
confidence: MEDIUM
sources: [https://github.com/opengeospatial/ogc-geosparql, https://opengeospatial.github.io/ogc-geosparql/geosparql11/geo.ttl, https://www.ogc.org/zh-CN/announcement/ogc-seeking-public-comment-on-update-to-geosparql-standard]
related: [./schema-org.md, ./bot-building-topology-ontology.md, ./ogc-citygml-cityjson.md, ./nbi-snbi.md]
updated: 2026-12-05
---

# GeoSPARQL

**What it is.** OGC standard for spatial RDF and spatial SPARQL. Core: `geo:Feature` with `geo:hasGeometry` to a `geo:Geometry` with `geo:asWKT` / `geo:asGeoJSON` / `geo:asGML`; topological relations such as `geo:sfWithin`. Version **1.1** adds GeoJSON, non-topological functions (e.g. area), DGGS support, metric size properties, FeatureCollection, and SHACL shapes. Ontology file: https://opengeospatial.github.io/ogc-geosparql/geosparql11/geo.ttl (resolved in search). Repo [opengeospatial/ogc-geosparql](https://github.com/opengeospatial/ogc-geosparql) pushed 2026-11-30, 112 stars, license not declared in API.

## Fit
`LAT`/`LON` in schools files (decimal) and `LAT_016`/`LONG_017` bridges (packed DMS, must convert). Spatial joins we want: school -> nearest bridge, building -> flood zone, bridge -> storm event county. These are better done in PostGIS/SQLite+Shapely in a day; GeoSPARQL only matters if we publish RDF.

## Use in a 1-day build
**Skip engine; keep conventions.** Store geometry as WGS84 WKT/GeoJSON and name the property `geometry` so a `geo:asWKT` export is trivial later.

## Open questions
- 1.1 adoption date and exact edition not checked against OGC.
