---
title: kepler.gl repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/keplergl/kepler.gl]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# kepler.gl

**Verdict: OPTIONAL** (fit 3/5)

| Field | Value |
|---|---|
| Repo | [keplergl/kepler.gl](https://github.com/keplergl/kepler.gl) |
| Stars | 12,127 (GitHub API, 2026-12-05) |
| Licence | MIT |
| Last push | 2026-12-05 |
| Language | TypeScript |
| Licence flag | none (permissive) |
| Palantir analogue | No-code geospatial exploration (Contour/Map analysis) |

## What it is

Point-and-click geospatial analysis app built on deck.gl, embeddable as React components with Redux. MIT.

## Risks and caveats

Redux-heavy embed; better as a standalone explorer than a panel.

Stars, licence, push date and archived status were read with `gh api repos/keplergl/kepler.gl` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
