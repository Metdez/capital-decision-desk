---
title: NocoDB repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/nocodb/nocodb]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# NocoDB

**Verdict: AVOID for production claims** (fit 2/5)

| Field | Value |
|---|---|
| Repo | [nocodb/nocodb](https://github.com/nocodb/nocodb) |
| Stars | 65,688 (GitHub API, 2026-12-05) |
| Licence | Sustainable Use License (LICENSE.md updated 2026-01-29; GitHub reports NOASSERTION) |
| Last push | 2026-12-05 |
| Language | TypeScript |
| Licence flag | Non-OSI source-available (Sustainable Use License); not permissive |
| Palantir analogue | Airtable-style spreadsheet UI over SQL; closest to a 'data table with views' |

## What it is

Spreadsheet/kanban/gallery/form views over Postgres/MySQL with REST API. The licence changed to a Sustainable Use License (verified in LICENSE.md), which restricts commercial redistribution and will draw procurement questions.

## Risks and caveats

Non-open-source licence; not a Workshop substitute.

Stars, licence, push date and archived status were read with `gh api repos/nocodb/nocodb` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
