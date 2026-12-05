---
title: React Flow (xyflow) repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/xyflow/xyflow]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# React Flow (xyflow)

**Verdict: USE (workflow/lineage, ontology schema diagram)** (fit 5/5)

| Field | Value |
|---|---|
| Repo | [xyflow/xyflow](https://github.com/xyflow/xyflow) |
| Stars | 39,296 (GitHub API, 2026-12-05) |
| Licence | MIT |
| Last push | 2026-12-03 |
| Language | TypeScript |
| Licence flag | none (permissive) |
| Palantir analogue | Node-and-edge editor for workflows and lineage; fits 'agent plan / approval chain / data lineage' views |

## What it is

Node-based UI library for React (and Svelte): custom node components, minimap, controls. MIT. Best for showing an agent's reasoning DAG, approval workflow and ontology schema, not for 1000-node entity graphs.

## Risks and caveats

Not a graph analytics library; performance drops past a few thousand nodes.

Stars, licence, push date and archived status were read with `gh api repos/xyflow/xyflow` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
