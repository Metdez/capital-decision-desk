---
title: Datasets, transactions, branching and versioning
type: concept
domain: platform
confidence: HIGH
sources: [https://www.palantir.com/docs/foundry/data-integration/datasets/, https://www.palantir.com/docs/foundry/data-integration/branching/, https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm]
related: [pipeline-builder-and-transforms.md, data-lineage-and-builds.md, data-connection.md]
updated: 2026-12-05
---

# Datasets, transactions, branching

## Datasets
A dataset wraps a collection of files (structured, unstructured, semi-structured) with a schema and full history ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)). Changes happen in **transactions**, "analogous to a commit in Git". Four types ([datasets](https://www.palantir.com/docs/foundry/data-integration/datasets/)):
- `SNAPSHOT`: replace the whole view; basis of batch pipelines.
- `APPEND`: add files only; basis of incremental pipelines; overwriting fails the commit.
- `UPDATE`: add and possibly overwrite files; overwriting breaks downstream incrementality (falls back to snapshot).
- `DELETE`: remove files.

## Branching
Dataset branches are pointers to the latest transaction (datasets/branches/transactions ~ Git repos/branches/commits). Each branch has one parent unless root; most datasets have a `master` root. **No merging of dataset branches.** Branching during builds: a feature branch in a code repo builds datasets onto a same-named dataset branch, leaving `master` untouched ([branching](https://www.palantir.com/docs/foundry/data-integration/branching/)). Global Branching adds cross-app branches with proposals (like pull requests) covering pipelines, ontology and Workshop; not all resource types are branchable (OSDK is not) ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)).

## Platform direction
Open formats: Apache Iceberg as primary table format, Parquet; virtual tables over Databricks/Snowflake/BigQuery ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)).

## Rebuild notes
Immutable files + transaction log + branch pointers. Iceberg/Delta/lakeFS already supply this; the "no merge on data" rule means promotion is by rebuilding on master.

## Open-source equivalent candidates
Apache Iceberg, Delta Lake, Apache Hudi, lakeFS, Project Nessie, DVC, Dolt, DuckDB/DuckLake, MinIO, Parquet.

## Open questions
- Retention/compaction of old transactions not checked.
- Whether Foundry views support time-travel queries beyond API is not verified here.
