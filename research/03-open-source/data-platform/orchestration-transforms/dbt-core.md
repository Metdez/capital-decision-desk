---
title: dbt-core (+ dbt-duckdb)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/dbt-labs/dbt-core', 'https://github.com/dbt-labs/dbt-fusion', 'https://www.birjob.com/blog/dbt-not-enough-sqlmesh-coalesce-transformation', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# dbt-core (+ dbt-duckdb)

**Verdict: PICK** | Layer: orchestration transforms | Foundry equivalent: Foundry Code Repositories transforms / SQL Pipeline Builder

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [dbt-labs/dbt-core](https://github.com/dbt-labs/dbt-core) | 14,253 | Apache-2.0 | 2026-12-05 | Python/Rust (GitHub reports Rust) | no |

Numbers from `gh api repos/dbt-labs/dbt-core` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
SQL-first transform framework: models, tests, docs site and a lineage graph (`dbt docs generate`). Fusion engine (dbt-labs/dbt-fusion, 729 stars) is licensed ELv2 except a few Apache crates: avoid Fusion.

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
SQL models in git review (PR = transform change) with built-in not_null/unique/relationships/accepted_values tests and a browsable DAG doc site. Most analysts and AI agents know dbt, so generated code is reliable. Use dbt-duckdb as the adapter. dbt Labs merged with Fivetran in Oct 2025; dbt Core stated to stay Apache-2.0.

## Risks and gaps
Vendor consolidation risk (Fivetran owns dbt Labs and SQLMesh). Fusion is ELv2: stay on dbt-core. dbt-core adapter lives in a separate repo (dbt-duckdb, not star-verified here).

## Sources
- https://github.com/dbt-labs/dbt-core
- https://github.com/dbt-labs/dbt-fusion
- https://www.birjob.com/blog/dbt-not-enough-sqlmesh-coalesce-transformation

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
