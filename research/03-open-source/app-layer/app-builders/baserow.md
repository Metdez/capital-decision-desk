---
title: Baserow repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/baserow/baserow]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# Baserow

**Verdict: OPTIONAL** (fit 2/5)

| Field | Value |
|---|---|
| Repo | [baserow/baserow](https://github.com/baserow/baserow) |
| Stars | 6,440 (GitHub API, 2026-12-05) |
| Licence | MIT core; premium/ and enterprise/ directories under separate commercial licences |
| Last push | 2026-12-04 |
| Language | Python |
| Licence flag | Open-core: premium/enterprise dirs are not MIT |
| Palantir analogue | Airtable-style no-code DB with app builder and automations |

## What it is

MIT core (verified LICENSE header), Django + Vue, has database, app builder and automation features (unverified detail). Good if a non-technical owner needs to edit data.

## Risks and caveats

Open-core; not graph/map capable.

Stars, licence, push date and archived status were read with `gh api repos/baserow/baserow` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
