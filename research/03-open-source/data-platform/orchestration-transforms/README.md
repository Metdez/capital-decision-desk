---
title: Orchestration and transforms (data platform sub-layer)
type: hub
domain: platform
confidence: MEDIUM
sources: [gh api verification 2026-12-05]
related: [../README.md, ../comparison.md]
updated: 2026-12-05
---

# Orchestration and transforms

- [Dagster](dagster.md): **PICK**. Foundry equivalent: Foundry Pipeline Builder scheduling + Data Lineage app + Data Health
- [Prefect and Apache Airflow](prefect-airflow.md): **MAYBE**. Foundry equivalent: Foundry schedules / build orchestration
- [dbt-core (+ dbt-duckdb)](dbt-core.md): **PICK**. Foundry equivalent: Foundry Code Repositories transforms / SQL Pipeline Builder
- [SQLMesh](sqlmesh.md): **MAYBE**. Foundry equivalent: Foundry branches-for-transforms (virtual environments)
- [Hamilton](hamilton.md): **SKIP**. Foundry equivalent: Foundry Python transforms

## Open questions
- See each file; none were load-tested on the real files.
