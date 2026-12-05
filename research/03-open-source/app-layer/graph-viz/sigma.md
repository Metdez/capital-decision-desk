---
title: Sigma.js + Graphology repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/jacomyal/sigma.js]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# Sigma.js + Graphology

**Verdict: USE if graph is large** (fit 4/5)

| Field | Value |
|---|---|
| Repo | [jacomyal/sigma.js](https://github.com/jacomyal/sigma.js) |
| Stars | 12,270 (GitHub API, 2026-12-05) |
| Licence | MIT (sigma). graphology/graphology: 1778 stars, MIT, pushed 2026-12-03 |
| Last push | 2026-11-27 |
| Language | TypeScript |
| Licence flag | none (permissive) |
| Palantir analogue | WebGL large-graph rendering plus graph data/algorithm library |

## What it is

WebGL rendering that scales to tens of thousands of nodes, paired with Graphology (data model, algorithms like Louvain, layouts such as ForceAtlas2). Both MIT.

## Risks and caveats

Less out-of-box UI (no built-in compound nodes/layout menus).

Stars, licence, push date and archived status were read with `gh api repos/jacomyal/sigma.js` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
