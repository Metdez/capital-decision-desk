---
title: react-map-gl repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/visgl/react-map-gl]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# react-map-gl

**Verdict: USE** (fit 5/5)

| Field | Value |
|---|---|
| Repo | [visgl/react-map-gl](https://github.com/visgl/react-map-gl) |
| Stars | 8,514 (GitHub API, 2026-12-05) |
| Licence | MIT (LICENSE text verified; GitHub reports NOASSERTION) |
| Last push | 2026-10-24 |
| Language | TypeScript |
| Licence flag | none (permissive) |
| Palantir analogue | React bindings for MapLibre/Mapbox |

## What it is

React wrapper around MapLibre GL JS or Mapbox GL JS with markers, popups, layers and sources as components. Last push 2026-10-24.

## Risks and caveats

Pin MapLibre variant (`react-map-gl/maplibre`, unverified import path) to avoid Mapbox token/licence.

Stars, licence, push date and archived status were read with `gh api repos/visgl/react-map-gl` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
