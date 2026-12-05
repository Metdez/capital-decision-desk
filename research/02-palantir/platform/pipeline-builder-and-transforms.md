---
title: Pipeline Builder and Code Repositories / transforms
type: concept
domain: platform
confidence: HIGH
sources: [https://www.palantir.com/docs/foundry/pipeline-builder/overview/, https://www.palantir.com/docs/foundry/pipeline-builder/pipeline-builder-llm/, https://www.palantir.com/docs/foundry/code-repositories/overview/, https://www.palantir.com/docs/foundry/transforms-python/transforms-python-api/, https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm]
related: [datasets-transactions-branching.md, data-lineage-and-builds.md, data-connection.md, ontology-core.md]
updated: 2026-12-05
---

# Pipeline Builder and transforms

## Pipeline Builder (no/low code)
Graph + form UI. Workflow: Inputs, Transform, Preview, Deliver, Outputs. Type-safe functions flag errors before build; strict output checks block bad builds; unconnected paths are pruned; batch and incremental pipelines run on DataFusion; streaming available on some enrollments. Outputs can be datasets, media sets, virtual tables, or **Ontology object types, link types and time series syncs** directly ([overview](https://www.palantir.com/docs/foundry/pipeline-builder/overview/), [platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)).

**Use LLM node**: runs a model per row (temperature, max tokens...), caches results in a Foundry dataset keyed by a hash of input rows, requires deterministic upstream rows, and routes through the functions executor ([LLM node](https://www.palantir.com/docs/foundry/pipeline-builder/pipeline-builder-llm/)). Useful for extracting structured fields from text, relevant to PDF inspection reports.

## Code Repositories (pro code)
Web IDE over Git: branching, PRs, linting, VS Code integration; repo types include Python/Java/SQL transforms and functions ([code repositories](https://www.palantir.com/docs/foundry/code-repositories/overview/)). Python transforms use `@transform` / `@transform_df` / `@transform_pandas` decorators, `Input`/`Output` specs, `@incremental`, `@lightweight` (single-node: Pandas, Polars, DuckDB) or Spark ([transforms API](https://www.palantir.com/docs/foundry/transforms-python/transforms-python-api/)). Data Expectations can block builds on quality violations ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)).

## Processing modes
Batch (full recompute), incremental (only new/changed; needs append-only inputs), streaming (Flink).

## Open-source equivalent candidates
dbt, Dagster, Apache Airflow, Prefect, Kestra, Mage, Apache Hop, Apache Spark, DuckDB, Polars, Apache Flink, Great Expectations, Soda, Pandera, Docling, Unstructured (document parsing), LiteLLM (LLM calls).

## Open questions
- Exact "faster pipelines" (DataFusion) coverage and fallback rules not verified.
- Pipeline Builder's built-in PDF/media extraction nodes not individually verified.
