---
title: Reference architecture for the data platform layer
type: concept
domain: platform
confidence: MEDIUM
sources: [see comparison.md and per-repo files]
related: [comparison.md, recommendation.md, full-stacks/foundry-alternative-stacks.md, ../../01-data/schools/README.md, ../../01-data/bridges/README.md]
updated: 2026-12-05
---

# Reference architecture

Raw inputs: [bridges](../../../Grokathon-main/data/bridges/) (146 MB, `bridges.sqlite` plus CSVs) and [schools](../../../Grokathon-main/data/schools/) (183 MB, `schools.sqlite` plus CSVs), 174 PDFs (parsed by other vault layers). Provenance labels `PUBLIC_`, `DERIVED_`, `SIMULATED_` are carried as a column and a dbt tag so simulated rows are never presented as real.

## A. One-day hackathon version (one laptop, zero servers except optional Postgres)

```mermaid
flowchart LR
  subgraph Raw["Raw datasets (read only)"]
    CSV[CSVs] --> DLT
    SQL[bridges.sqlite / schools.sqlite] --> DLT
    PDF[PDF extracts from other layers] --> DLT
  end
  DLT["dlt load<br/>(schema + load_id)"] --> DDB[("DuckDB file<br/>raw / staging / marts")]
  DBT["dbt-core + dbt-duckdb<br/>models + tests"] --> DDB
  PAN["Pandera schemas<br/>per Object type"] --> DBT
  DAG["Dagster assets<br/>lineage + asset checks"] --- DLT
  DAG --- DBT
  DDB --> ONT["Ontology layer<br/>(Object / Link types)"]
  ONT --> AGENT["AI agent + Actions"]
  AGENT -->|proposed action| LOG[("decision_events<br/>append-only table")]
  HUMAN["Human sign-off"] --> LOG
  CER["Cerbos policy<br/>role -> object -> action"] --> AGENT
```

Pieces: DuckDB, dlt, dbt-core, Pandera, Dagster, Cerbos (optional, or a Python permission dict if time runs out), an append-only SQLite/DuckDB `decision_events` table (actor, role, action, object id, before, after, model, prompt hash, timestamp). Optional: DuckLake as the DuckDB attach target to get snapshots and time travel for free.

Honest minimum if time is very short: DuckDB + dbt tests + the `decision_events` table. Everything else is polish judges can see (Dagster lineage graph) but not essential.

## B. Three-month version (government pilot)

```mermaid
flowchart LR
  SRC["Sources: MassDOT, DESE, BuildBPS,<br/>BERDO, MSBA, documents"] --> DLT2["dlt (incremental)"]
  DLT2 --> LAKE[("DuckLake on Postgres catalog<br/>Parquet on object store")]
  DBT2["dbt-core (or SQLMesh)"] --> LAKE
  GX["Pandera + dbt tests<br/>(+ GX Data Docs)"] --> DBT2
  DAG2["Dagster (Postgres)"] --> DLT2
  DAG2 --> DBT2
  DAG2 -->|OpenLineage events| MQ["Marquez or OpenMetadata"]
  OM["OpenMetadata<br/>catalog, glossary, tags/markings"] --- LAKE
  LAKE --> PG[("Postgres + PostGIS<br/>serving, RLS, pgaudit")]
  DOLT[("Dolt<br/>approvals, work orders,<br/>branch / diff / merge")] --- PG
  IDP["Keycloak/SSO"] --> OPA["OPA or OpenFGA<br/>+ Cerbos decision logs"]
  OPA --> API["Ontology API / Actions"]
  PG --> API
  DOLT --> API
  API --> AGENT2["AI agents (propose on a Dolt branch)"]
  AGENT2 --> HUM["Human review of data diff, merge = sign-off"]
  PG -.-> AUD["pgaudit + decision_events -> SIEM"]
```

What changes: DuckLake gains branching in 2.0 (roadmap, not shipped), so branching today comes from Dolt for mutable tables; markings are composed from OpenMetadata classification tags feeding OPA policy and Postgres RLS; audit is DB-level (pgaudit) plus application-level (event log).

## Why this shape
- DuckDB/DuckLake keeps the platform to a file while the data is 330 MB.
- Dolt gives the Foundry "branch, review diff, merge" Action pattern that the 20% adoptability criterion (human sign-off, auditability) rewards.
- Everything chosen is Apache-2.0 or MIT, apart from PostGIS (GPL-2.0, optional) and Postgres itself (permissive).

## Open questions
- DuckLake plus dbt-duckdb compatibility was not tested by us.
- Whether Dolt (MySQL dialect) and DuckDB can be joined cleanly (likely via DuckDB `mysql` extension, unverified).
- Authn: who issues identities in the pilot (state SSO) is a client decision.
