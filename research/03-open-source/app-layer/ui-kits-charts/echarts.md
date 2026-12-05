---
title: Apache ECharts repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/apache/echarts]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# Apache ECharts

**Verdict: USE (when charts need depth)** (fit 4/5)

| Field | Value |
|---|---|
| Repo | [apache/echarts](https://github.com/apache/echarts) |
| Stars | 67,875 (GitHub API, 2026-12-05) |
| Licence | Apache-2.0 |
| Last push | 2026-12-05 |
| Language | TypeScript |
| Licence flag | none (permissive) |
| Palantir analogue | Rich charts: heatmap, sankey, graph, geo, calendar, treemap |

## What it is

Declarative option-driven charting, canvas/SVG, 20+ chart types including Sankey and graph, geo maps. Apache-2.0.

## Risks and caveats

Imperative option JSON; React wrapper is community (echarts-for-react, unverified).

Stars, licence, push date and archived status were read with `gh api repos/apache/echarts` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
