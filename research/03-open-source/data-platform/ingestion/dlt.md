---
title: dlt (data load tool)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/dlt-hub/dlt', 'https://dlthub.com/docs', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# dlt (data load tool)

**Verdict: PICK** | Layer: ingestion | Foundry equivalent: Foundry Data Connection (sources, sync, schema evolution)

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [dlt-hub/dlt](https://github.com/dlt-hub/dlt) | 6,181 | Apache-2.0 | 2026-12-05 | Python | no |

Numbers from `gh api repos/dlt-hub/dlt` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
A Python library: write a generator, get typed, schema-evolving, incremental loads into DuckDB, Postgres, Parquet and more, with state and load metadata tables.

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
Best ingestion fit: pip install, no service. It can load our CSVs and SQLite tables into DuckDB with inferred schemas, record load IDs (a lineage and audit breadcrumb), and later pull live feeds (MassDOT, MBTA, DESE APIs). Pairs natively with Dagster (dagster-dlt).

## Risks and gaps
Library, not a UI: no point-and-click connector catalogue. PDFs still need a separate parser (see other vault layers).

## Sources
- https://github.com/dlt-hub/dlt
- https://dlthub.com/docs

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
