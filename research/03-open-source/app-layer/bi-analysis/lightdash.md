---
title: Lightdash repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/lightdash/lightdash]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# Lightdash

**Verdict: OPTIONAL if team uses dbt** (fit 3/5)

| Field | Value |
|---|---|
| Repo | [lightdash/lightdash](https://github.com/lightdash/lightdash) |
| Stars | 6,280 (GitHub API, 2026-12-05) |
| Licence | Open-source core; packages/backend/src/ee under a separate licence (GitHub reports NOASSERTION; core licence text not fully read) |
| Last push | 2026-12-05 |
| Language | TypeScript |
| Licence flag | Open-core: ee directory is commercial |
| Palantir analogue | dbt-native semantic-layer BI; closest to Ontology-metrics concept |

## What it is

BI that reads metrics/dimensions from dbt YAML (unverified detail). Interesting because the 'ontology' lives in dbt YAML.

## Risks and caveats

Needs dbt in the stack; EE split.

Stars, licence, push date and archived status were read with `gh api repos/lightdash/lightdash` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
