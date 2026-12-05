---
title: BOT - Building Topology Ontology (W3C LBD CG)
type: standard
domain: schools
confidence: HIGH
sources: [https://w3c-lbd-cg.github.io/bot, https://journals.sagepub.com/doi/10.3233/SW-200385, https://github.com/w3c-lbd-cg/bot]
related: [./realestatecore.md, ./brick-schema.md, ./ifc-4-3-ifcbridge.md, ./geosparql.md]
updated: 2026-12-05
---

# BOT

**What it is.** A small OWL ontology from the W3C Linked Building Data Community Group (Semantic Web Journal paper, 2020) for building topology: `bot:Zone` with subclasses `bot:Site`, `bot:Building`, `bot:Storey`, `bot:Space`; `bot:Element`; `bot:Interface`; relations `bot:hasBuilding`, `bot:hasStorey`, `bot:hasSpace`, `bot:containsElement`, `bot:adjacentElement`, `bot:hasElement`, `bot:hasSubElement`. Aligns to IFC (IfcSite, IfcBuilding, IfcBuildingStorey, IfcSpace). A Community Group report, not a W3C Recommendation.
**Repo (verified):** [w3c-lbd-cg/bot](https://github.com/w3c-lbd-cg/bot): no license field, 72 stars, last push 2021-08-10 (stable, quiet). Spec: https://w3c-lbd-cg.github.io/bot.

## Fit
Site > Building > Storey > Space > Element is exactly the hierarchy we need for `Campus/Site -> Building -> System/Element`. 6 classes; trivial to adopt.

## Use in a 1-day build
**Adopt for hierarchy naming** (Site, Building, Element, containsElement), cheap. For bridges the analog is `Bridge -> Span/Unit -> Element`; BOT is building-only, so do not force it there.

## Open questions
- Whether to use `bot:Site` for a school campus when a campus has multiple buildings (BPS data has `Cooresponding_Campus_ID`).
