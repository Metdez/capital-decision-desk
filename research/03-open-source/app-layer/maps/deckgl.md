---
title: deck.gl repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/visgl/deck.gl]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# deck.gl

**Verdict: USE** (fit 5/5)

| Field | Value |
|---|---|
| Repo | [visgl/deck.gl](https://github.com/visgl/deck.gl) |
| Stars | 14,866 (GitHub API, 2026-12-05) |
| Licence | MIT |
| Last push | 2026-12-05 |
| Language | TypeScript |
| Licence flag | none (permissive) |
| Palantir analogue | Foundry Map layers: scatterplot, heatmap, hexagon, arc, GeoJSON on top of MapLibre |

## What it is

WebGL layer library for large geospatial data, integrates with MapLibre via MapboxOverlay (unverified API detail). MIT.

## Risks and caveats

Learning curve; overkill for 200 points but good for visual polish.

Stars, licence, push date and archived status were read with `gh api repos/visgl/deck.gl` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
