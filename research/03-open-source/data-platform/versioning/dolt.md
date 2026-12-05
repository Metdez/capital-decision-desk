---
title: Dolt
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/dolthub/dolt', 'https://docs.dolthub.com/', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# Dolt

**Verdict: PICK** | Layer: versioning | Foundry equivalent: Foundry dataset branching + transactions (closest functional match)

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [dolthub/dolt](https://github.com/dolthub/dolt) | 25,053 | Apache-2.0 | 2026-12-05 | Go | no |

Numbers from `gh api repos/dolthub/dolt` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
A MySQL-compatible SQL database with git semantics: branch, merge, diff, commit log, blame at cell level, `dolt_history_*` tables, and `AS OF` queries.

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
The only mature option that gives real branch / merge / diff on tabular data with SQL, in one binary. Strong fit for the Action pattern: an AI agent proposes a change on a branch, a human reviews the data diff, then merges (human sign-off, auditable commit author and message). 330 MB fits comfortably.

## Risks and gaps
MySQL dialect, not Postgres or DuckDB: a second database to sync with the analytics engine. Not columnar, so heavy analytics are slower than DuckDB. Use it for the small mutable operational tables (decisions, work-order status, approvals), not the 330 MB analytic corpus.

## Sources
- https://github.com/dolthub/dolt
- https://docs.dolthub.com/

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
