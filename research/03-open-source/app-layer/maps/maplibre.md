---
title: MapLibre GL JS repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/maplibre/maplibre-gl-js]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# MapLibre GL JS

**Verdict: USE** (fit 5/5)

| Field | Value |
|---|---|
| Repo | [maplibre/maplibre-gl-js](https://github.com/maplibre/maplibre-gl-js) |
| Stars | 12,254 (GitHub API, 2026-12-05) |
| Licence | BSD-3-Clause (LICENSE text verified; GitHub reports NOASSERTION) |
| Last push | 2026-12-04 |
| Language | TypeScript |
| Licence flag | none (permissive) |
| Palantir analogue | Foundry Map: vector tile basemap engine |

## What it is

Open fork of Mapbox GL JS v1 with WebGL vector rendering; BSD-3, no token needed with free tile sources (e.g. OpenFreeMap or self-hosted PMTiles, unverified). Latest release seen: v6.21.0.

## Risks and caveats

Need to choose a tile source; styling takes effort.

Stars, licence, push date and archived status were read with `gh api repos/maplibre/maplibre-gl-js` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
