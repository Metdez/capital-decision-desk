---
title: Data platform recommendation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [comparison.md, reference-architecture.md, https://ducklake.select/roadmap]
related: [comparison.md, reference-architecture.md, full-stacks/foundry-alternative-stacks.md]
updated: 2026-12-05
---

# Recommendation

## Hackathon day (build this)
1. **DuckDB** ([eval](storage-query/duckdb.md)) as the single analytic store; ATTACH the two SQLite DBs, read CSVs directly. MIT.
2. **dlt** ([eval](ingestion/dlt.md)) for ingestion with load metadata (our Data Connection).
3. **dbt-core + dbt-duckdb** ([eval](orchestration-transforms/dbt-core.md)) for models and tests; stay off dbt Fusion (ELv2).
4. **Dagster** ([eval](orchestration-transforms/dagster.md)) for the asset graph: this is the lineage screen you can demo.
5. **Pandera** ([eval](quality/pandera.md)) schemas per Object type plus dbt tests as data health.
6. **Append-only `decision_events` table** + a Cerbos or plain-Python role check ([Cerbos](authz-audit/cerbos.md), [pgaudit](authz-audit/pgaudit.md) for later). This is the visible answer to "auditability / human sign-off".
7. Optional: **DuckLake** ([eval](storage-query/ducklake.md)) as the attach target for time travel if setup takes under 30 minutes.

## Three-month pilot
Add Postgres (+RLS, pgaudit; PostGIS only if needed), **Dolt** for approvals/work orders with branch-diff-merge, OpenMetadata for catalog/markings vocabulary, OpenLineage/Marquez or OpenMetadata lineage, OPA or OpenFGA for relationship/marking policy, DuckLake 2.0 when branching ships. Reconsider SQLMesh for env branching once its Linux Foundation governance settles.

## Avoid (license or maintenance)
| Tool | Reason |
|---|---|
| Airbyte, Soda Core, dbt Fusion | Elastic License 2.0 |
| lakeFS | Business Source License 1.1 |
| Metabase | AGPL |
| Amundsen, Oso | archived |
| taut-sq/OpenFoundry, zhusihan-python/OpenFoundry | AGPL-3.0, no adoption |

## Honest caveats
- No open tool provides Foundry markings or Pipeline Builder. We compose approximations.
- Nothing here was installed or timed; fit is reasoned from sizes and docs.
- Fivetran now owns dbt Labs and SQLMesh: licensing is stable for now, but monitor.

## Open questions
- Is a Postgres available at the hackathon venue, or is a file-only stack mandatory?
- Does the ontology agent need branch semantics on day one (then use Dolt for the writable tables)?
