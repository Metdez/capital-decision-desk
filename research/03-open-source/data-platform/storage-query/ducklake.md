---
title: DuckLake
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/duckdb/ducklake', 'https://ducklake.select/2026/04/13/ducklake-10', 'https://ducklake.select/roadmap', 'https://ducklake.select/manifesto', 'https://github.com/duckdb/ducklake/discussions/720', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# DuckLake

**Verdict: PICK** | Layer: storage query | Foundry equivalent: Foundry dataset transactions + snapshots (partial)

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [duckdb/ducklake](https://github.com/duckdb/ducklake) | 3,428 | MIT | 2026-11-27 | C++ | no |

Numbers from `gh api repos/duckdb/ducklake` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
Open lakehouse table format whose metadata lives in a SQL database (SQLite, DuckDB or Postgres) with data in Parquet. 1.0 declared production-ready 2026-04-13. Gives snapshot isolation, time travel, schema evolution, data inlining and optional encryption.

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
The closest low-ops equivalent to Foundry dataset transactions: every write is a snapshot you can query AT (VERSION => n). For a 330 MB corpus the catalog can be one SQLite or Postgres file. It does NOT yet have branches: branching and clones are the top-priority DuckLake 2.0 roadmap item, and community RFCs (discussions #720, #194, #612) show it is not shipped.

## Risks and gaps
No branching or merge (roadmap only). Roles and access control are also 2.0 roadmap items, so security must be layered on elsewhere. Young project (1.0 April 2026). For branch-and-merge semantics today use Dolt or lakeFS.

## Sources
- https://github.com/duckdb/ducklake
- https://ducklake.select/2026/04/13/ducklake-10
- https://ducklake.select/roadmap
- https://ducklake.select/manifesto
- https://github.com/duckdb/ducklake/discussions/720

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
