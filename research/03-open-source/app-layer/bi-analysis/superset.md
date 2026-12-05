---
title: Apache Superset repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/apache/superset]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# Apache Superset

**Verdict: USE (3-month) / skip for 1-day** (fit 4/5)

| Field | Value |
|---|---|
| Repo | [apache/superset](https://github.com/apache/superset) |
| Stars | 75,802 (GitHub API, 2026-12-05) |
| Licence | Apache-2.0 |
| Last push | 2026-12-05 |
| Language | Python |
| Licence flag | none (permissive) |
| Palantir analogue | Closest OSS to Contour/Quiver for dashboards and exploration; supports deck.gl maps |

## What it is

Full BI platform: SQL Lab, charts, dashboards, semantic layer, RBAC, 40+ DB connectors (unverified count), deck.gl geospatial charts. Embeddable dashboards via SDK (unverified detail). Apache-2.0.

## Risks and caveats

Heavy deployment (Python, Redis, DB, Celery). Not a Workshop-style operational UI; no write-back.

Stars, licence, push date and archived status were read with `gh api repos/apache/superset` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
