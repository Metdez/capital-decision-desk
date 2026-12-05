---
title: Cytoscape.js repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/cytoscape/cytoscape.js]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# Cytoscape.js

**Verdict: USE (default graph for object link exploration)** (fit 5/5)

| Field | Value |
|---|---|
| Repo | [cytoscape/cytoscape.js](https://github.com/cytoscape/cytoscape.js) |
| Stars | 11,326 (GitHub API, 2026-12-05) |
| Licence | MIT |
| Last push | 2026-12-05 |
| Language | JavaScript |
| Licence flag | none (permissive) |
| Palantir analogue | Vertex (graph) core: many layouts, styling, selectors, compound nodes |

## What it is

Mature graph theory + rendering library with many layout extensions (fcose, dagre, cola) and rich styling. MIT, actively maintained. Canvas-based, fine to a few thousand nodes.

## Risks and caveats

Imperative API, no React bindings in core (use react-cytoscapejs, unverified); not WebGL so >10k nodes lags.

Stars, licence, push date and archived status were read with `gh api repos/cytoscape/cytoscape.js` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
