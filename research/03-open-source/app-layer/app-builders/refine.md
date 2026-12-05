---
title: Refine repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/refinedev/refine]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# Refine

**Verdict: USE (1-day candidate)** (fit 4/5)

| Field | Value |
|---|---|
| Repo | [refinedev/refine](https://github.com/refinedev/refine) |
| Stars | 36,105 (GitHub API, 2026-12-05) |
| Licence | MIT |
| Last push | 2026-09-10 |
| Language | TypeScript |
| Licence flag | none (permissive) |
| Palantir analogue | Headless React framework for CRUD/admin/internal tools; the 'code-first Workshop' |

## What it is

React meta-framework with data providers, auth, access-control and audit hooks, and UI adapters for Ant Design, MUI, Mantine, Chakra. Gives routing, list/show/edit pages and resource scaffolding so an object explorer (list + detail + links) is quick. MIT. Last push 2026-09-10, about 3 months old, so check for slowdown.

## Risks and caveats

Slower commit pace than peers; you still compose graph/map yourself. Lock to one UI adapter (Mantine or shadcn-style recommended).

Stars, licence, push date and archived status were read with `gh api repos/refinedev/refine` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
