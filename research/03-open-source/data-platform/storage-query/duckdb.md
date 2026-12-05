---
title: DuckDB
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/duckdb/duckdb', 'https://duckdb.org/docs/', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# DuckDB

**Verdict: PICK** | Layer: storage query | Foundry equivalent: Foundry dataset query engine / Contour backend / Ontology SQL

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [duckdb/duckdb](https://github.com/duckdb/duckdb) | 43,761 | MIT | 2026-12-04 | C++ | no |

Numbers from `gh api repos/duckdb/duckdb` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
In-process analytical SQL engine. Reads CSV, Parquet, JSON and attaches SQLite and Postgres directly. Spatial extension covers PostGIS-style needs for bridge coordinates.

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
Our whole corpus is about 330 MB (146 MB bridges, 183 MB schools, 35 CSVs, 2 SQLite DBs). That is trivially in-memory for DuckDB: no server, one file, millisecond joins. It is the cheapest correct answer for the query layer and the engine most other picks (dbt-duckdb, dlt, DuckLake, Dagster) already target.

## Risks and gaps
Single-writer file model: not a multi-user serving DB. Use Postgres if many concurrent writers or row-level security is needed (DuckDB has no RLS or users). Pin the version; it moves fast.

## Sources
- https://github.com/duckdb/duckdb
- https://duckdb.org/docs/

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
