---
title: SQLite (what the data already ships as)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://sqlite.org/copyright.html', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# SQLite (what the data already ships as)

**Verdict: MAYBE** | Layer: storage query | Foundry equivalent: Foundry local dataset file

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [sqlite.org](https://sqlite.org) | n/a | Public domain | n/a | C | no |

Numbers from `gh api repos/sqlite/sqlite (not on GitHub canonical; mirror only)` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
Both data/bridges/bridges.sqlite and data/schools/schools.sqlite already exist. DuckDB can ATTACH them read-only; DuckLake can use SQLite as its catalog.

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
Treat the shipped SQLite files as raw inputs (the Foundry 'raw dataset' layer), never as the platform store. Not stars-verified: the canonical repo is Fossil, not GitHub.

## Risks and gaps
No concurrent writers, no RLS. Fine as read-only source and as a DuckLake catalog for a demo.

## Sources
- https://sqlite.org/copyright.html

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
