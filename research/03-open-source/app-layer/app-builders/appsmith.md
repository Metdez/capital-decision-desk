---
title: Appsmith repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/appsmithorg/appsmith]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# Appsmith

**Verdict: USE for 3-month path; optional for 1-day** (fit 4/5)

| Field | Value |
|---|---|
| Repo | [appsmithorg/appsmith](https://github.com/appsmithorg/appsmith) |
| Stars | 41,346 (GitHub API, 2026-12-05) |
| Licence | Apache-2.0 |
| Last push | 2026-12-05 |
| Language | TypeScript |
| Licence flag | none (permissive) |
| Palantir analogue | Closest OSS analogue to Foundry Workshop: drag-drop widgets bound to queries with JS bindings |

## What it is

Low-code internal-tool builder: tables, forms, charts, maps, modals, JS transforms, REST/GraphQL/SQL datasources, git sync, RBAC, audit logs (some governance features are paid Business tier, unverified). Permissive Apache-2.0 for the community edition. Map and custom React widgets possible (custom widgets via iframe).

## Risks and caveats

Heavy (Java + Mongo/Postgres + Node). Graph/map visuals need custom widgets. Building by drag-drop is slow to script with an AI coding agent in one day.

Stars, licence, push date and archived status were read with `gh api repos/appsmithorg/appsmith` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
