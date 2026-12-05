---
title: TanStack Table repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/TanStack/table]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# TanStack Table

**Verdict: USE** (fit 5/5)

| Field | Value |
|---|---|
| Repo | [TanStack/table](https://github.com/TanStack/table) |
| Stars | 28,716 (GitHub API, 2026-12-05) |
| Licence | MIT |
| Last push | 2026-12-04 |
| Language | TypeScript |
| Licence flag | none (permissive) |
| Palantir analogue | Foundry Object Table: headless sort/filter/group/virtualise |

## What it is

Headless table logic for React/Vue/Solid; you render the markup (shadcn tables, Mantine). MIT. Pair with TanStack Virtual for large tables.

## Risks and caveats

You build the UI yourself (column filters, pinning).

Stars, licence, push date and archived status were read with `gh api repos/TanStack/table` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
