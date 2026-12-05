---
title: Data platform comparison matrix
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [gh api verification 2026-12-05, see per-repo files]
related: [recommendation.md, reference-architecture.md, README.md]
updated: 2026-12-05
---

# Comparison: Foundry data-platform layer vs open-source options

Stars/last push via `gh api` 2026-12-05. **Bold license = flag for government.** Data size assumed about 330 MB.

| Foundry capability | Candidate | Stars | License | Last push | Fit at 330 MB | Verdict |
|---|---|---|---|---|---|---|
| Query / datasets | [DuckDB](storage-query/duckdb.md) | 43,761 | MIT | 2026-12-04 | Excellent | PICK |
| Dataset transactions | [DuckLake](storage-query/ducklake.md) | 3,428 | MIT | 2026-11-27 | Good, no branches yet | PICK |
| Serving DB + RLS | [Postgres/PostGIS](storage-query/postgres-postgis.md) | 2,278 (PostGIS) | PostgreSQL / **GPL-2.0 (PostGIS)** | 2026-12-05 | Good | PICK |
| Branch / merge / diff | [Dolt](versioning/dolt.md) | 25,053 | Apache-2.0 | 2026-12-05 | Good for mutable tables | PICK |
| Branches (files) | [lakeFS](versioning/lakefs.md) | 5,601 | **BSL 1.1** | 2026-12-03 | Overkill | SKIP |
| Branches (Iceberg) | [Nessie](versioning/iceberg-nessie.md) | 1,533 | Apache-2.0 | 2026-12-05 | Overkill | SKIP |
| Data connection | [dlt](ingestion/dlt.md) | 6,181 | Apache-2.0 | 2026-12-05 | Excellent | PICK |
| Data connection | [Airbyte](ingestion/airbyte.md) | 22,485 | **ELv2** | 2026-12-05 | Overkill | SKIP |
| Data connection | [Meltano](ingestion/meltano.md) | 2,690 | MIT | 2026-12-05 | OK | MAYBE |
| Orchestration + lineage | [Dagster](orchestration-transforms/dagster.md) | 16,512 | Apache-2.0 | 2026-12-04 | Excellent | PICK |
| Orchestration | [Prefect / Airflow](orchestration-transforms/prefect-airflow.md) | 24,287 / 47,847 | Apache-2.0 | 2026-12-05 | OK | MAYBE |
| SQL transforms | [dbt-core](orchestration-transforms/dbt-core.md) | 14,253 | Apache-2.0 (Fusion: **ELv2**) | 2026-12-05 | Excellent | PICK |
| Transforms + env branches | [SQLMesh](orchestration-transforms/sqlmesh.md) | 3,371 | Apache-2.0 | 2026-12-05 | Good | MAYBE |
| Python transforms | [Hamilton](orchestration-transforms/hamilton.md) | 2,643 | Apache-2.0 | 2026-12-02 | Redundant | SKIP |
| Lineage standard | [OpenLineage/Marquez](lineage-catalog/openlineage-marquez.md) | 2,811 / 2,320 | Apache-2.0 | 2026-12-03 / 2026-11-23 | Later | MAYBE |
| Catalog | [OpenMetadata](lineage-catalog/openmetadata.md) | 15,961 | Apache-2.0 | 2026-12-05 | 3-month | MAYBE |
| Catalog | [DataHub](lineage-catalog/datahub.md) | 13,054 | Apache-2.0 | 2026-12-05 | Heavy | SKIP |
| Catalog | [Unity Catalog OSS / Amundsen](lineage-catalog/unity-catalog-amundsen.md) | 3,601 / 4,780 | Apache-2.0 | 2026-12-05 / **archived** | Wrong fit | SKIP |
| Data health | [Pandera](quality/pandera.md) | 4,548 | MIT | 2026-12-05 | Excellent | PICK |
| Data health | [Great Expectations](quality/great-expectations.md) | 11,970 | Apache-2.0 | 2026-12-02 | OK | MAYBE |
| Data health | [Soda Core](quality/soda-core.md) | 2,467 | **ELv2** | 2026-12-04 | n/a | SKIP |
| Object permissions | [OpenFGA](authz-audit/openfga.md) | 6,243 | Apache-2.0 | 2026-12-05 | OK | MAYBE |
| Markings / policy | [OPA](authz-audit/opa.md) | 12,565 | Apache-2.0 | 2026-12-05 | OK | MAYBE |
| Permissions (simple) | [Cerbos](authz-audit/cerbos.md) | 4,679 | Apache-2.0 | 2026-12-03 | Excellent | PICK |
| Permissions | [Oso](authz-audit/oso.md) | 3,480 | Apache-2.0 | **archived** 2026-10-22 | n/a | SKIP |
| Hadoop policy | [Ranger](authz-audit/ranger.md) | 1,094 | Apache-2.0 | 2026-12-05 | Wrong ecosystem | SKIP |
| Audit | [pgaudit](authz-audit/pgaudit.md) | 1,738 | PostgreSQL License | 2026-11-17 | Good | PICK |
| Whole stacks | [Foundry-alternative repos](full-stacks/foundry-alternative-stacks.md) | various | mixed, some AGPL | various | Idea source only | n/a |

## Adjacent tools seen but not evaluated in depth
Metabase (50,804 stars) is **AGPL** (repo license file: AGPL with enterprise exceptions); Apache Superset (75,802, Apache-2.0) is the permissive BI option; Kestra (30,458, Apache-2.0) and Bruin (1,824, Apache-2.0) are other orchestrators; Cube (21,340) is mostly Apache-2.0. BI/UI belongs to other vault layers.

## Foundry feature to option map (what does NOT exist off the shelf)
- Foundry **transactions + branching on datasets**: DuckLake snapshots (no branches) or Dolt (full branches); no one tool does both on analytic scale for free.
- **Markings** (a label that travels with data and gates access): no single open equivalent. Approximate with OpenMetadata tags/classification + OPA/Cerbos policies + Postgres RLS. Composed, not packaged.
- **Pipeline Builder** (point and click): none; dbt + Dagster are code-first.

## Open questions
- None of this was benchmarked on the real files; claims about fit are reasoned from size, not measured.
