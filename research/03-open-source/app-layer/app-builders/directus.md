---
title: Directus repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/directus/directus]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# Directus

**Verdict: AVOID unless needed** (fit 2/5)

| Field | Value |
|---|---|
| Repo | [directus/directus](https://github.com/directus/directus) |
| Stars | 38,852 (GitHub API, 2026-12-05) |
| Licence | Monospace Sustainable Core License 1.0 (MSCL-1.0-GPL); GitHub reports NOASSERTION |
| Last push | 2026-12-05 |
| Language | TypeScript |
| Licence flag | Source-available/BSL-like sustainable licence: check revenue thresholds before use |
| Palantir analogue | Headless CMS/data platform with auto REST/GraphQL API and admin app over any SQL DB |

## What it is

Instantly wraps an existing SQL database with an API and admin UI, with granular roles and an activity log. Licence is a custom 'Sustainable Core' licence (verified header of LICENSE only; terms not fully read).

## Risks and caveats

Non-OSI licence; admin UI is generic, not an object explorer.

Stars, licence, push date and archived status were read with `gh api repos/directus/directus` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
