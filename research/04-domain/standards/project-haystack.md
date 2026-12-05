---
title: Project Haystack (4.0 defs)
type: standard
domain: schools
confidence: MEDIUM
sources: [https://project-haystack.org/doc/docHaystack/Intro, https://project-haystack.org/doc/docHaystack/Tools, https://github.com/project-haystack/haystack-defs, https://project-haystack.org/forum/topic/871]
related: [./brick-schema.md, ./realestatecore.md]
updated: 2026-12-05
---

# Project Haystack

**What it is.** A tagging-based metadata model for building and IoT data (`site`, `equip`, `point`, `floor`, `ahu` ... tags on entity dicts) with a formal ontology ("defs") since 4.0. Formats: Zinc, Json, Trio, CSV, plus RDF (Turtle and JSON-LD) export via the `defc` tool. Haystack 4.0.0 docs dated 2026-09 (page footer). Defs repo [haystack-defs](https://github.com/project-haystack/haystack-defs): AFL-3.0 license, 89 stars, last push 2025-07-07 (verified), so it is slower-moving than Brick.

**Fit.** Same as Brick: operational telemetry. Our data has no tags or points. Haystack tags would be a different (lighter-weight) way to label systems (`equip boiler`, `site`). Tag approach is attractive for fast human labelling but we already have clean columns.

## Use in a 1-day build
**Skip.** Mention only as the tag-based alternative. Brick has the larger RDF/SHACL tooling and is converging with REC; `py-brickschema` can import Haystack models (`from_haystack` shown in its README) if ever needed.

## Open questions
- None blocking.
