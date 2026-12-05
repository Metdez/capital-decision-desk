---
title: Metabase repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/metabase/metabase]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# Metabase

**Verdict: OPTIONAL** (fit 3/5)

| Field | Value |
|---|---|
| Repo | [metabase/metabase](https://github.com/metabase/metabase) |
| Stars | 50,804 (GitHub API, 2026-12-05) |
| Licence | AGPL-3.0 core; /enterprise dir and embedding JS under commercial licence |
| Last push | 2026-12-05 |
| Language | Clojure |
| Licence flag | AGPL + commercial EE directory; embedding SDK has its own licence |
| Palantir analogue | Simple question-builder analytics; closest to Quiver for non-technical users |

## What it is

Verified LICENSE files: AGPL text at root, enterprise directory under the Metabase Commercial License, and an app-embed.js licence agreement. Easy self-hosted dashboards.

## Risks and caveats

AGPL and embed licence cost concerns; weak maps/graph.

Stars, licence, push date and archived status were read with `gh api repos/metabase/metabase` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
