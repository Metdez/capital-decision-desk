---
title: Data platform layer (open-source Foundry equivalents)
type: hub
domain: platform
confidence: MEDIUM
sources: [gh api verification 2026-12-05]
related: [recommendation.md, comparison.md, reference-architecture.md]
updated: 2026-12-05
---

# Data platform layer

Open-source options for what sits under the ontology: data connection, datasets with versions, transforms, lineage, catalog, quality, security and audit. Sized for about 330 MB of data and a government buyer.

- [recommendation.md](recommendation.md): what to use on hackathon day vs a 3-month pilot, and what to avoid.
- [comparison.md](comparison.md): matrix of every candidate with stars, license, last push, verdict.
- [reference-architecture.md](reference-architecture.md): mermaid diagrams for both versions.
- [full-stacks/foundry-alternative-stacks.md](full-stacks/foundry-alternative-stacks.md): GitHub "Foundry alternative" projects (none mature).
- [storage-query/](storage-query/README.md): DuckDB, DuckLake, Postgres/PostGIS, SQLite.
- [versioning/](versioning/README.md): Dolt, lakeFS (BSL), Iceberg + Nessie.
- [ingestion/](ingestion/README.md): dlt, Airbyte (ELv2), Meltano.
- [orchestration-transforms/](orchestration-transforms/README.md): Dagster, Prefect/Airflow, dbt-core, SQLMesh, Hamilton.
- [lineage-catalog/](lineage-catalog/README.md): OpenLineage/Marquez, OpenMetadata, DataHub, Unity Catalog/Amundsen.
- [quality/](quality/README.md): Pandera, Great Expectations, Soda Core (ELv2).
- [authz-audit/](authz-audit/README.md): OpenFGA, OPA, Cerbos, Oso, Ranger, pgaudit.

## Open questions
- Nothing here was installed; see recommendation caveats.
