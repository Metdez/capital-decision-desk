---
title: Foundry + AIP layered architecture and the decision loop
type: concept
domain: platform
confidence: HIGH
sources: [https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm, https://www.palantir.com/docs/foundry/ontology/overview/, https://www.palantir.com/docs/foundry/ontology-sdk/overview/, https://www.palantir.com/docs/foundry/action-types/overview/]
related: [README.md, how-it-works-end-to-end.md, ontology-core.md, llm-grounding-ontology-as-tools.md, glossary.md]
updated: 2026-12-05
---

# Architecture overview

Palantir describes three platforms forming an "Enterprise Operating System": **Apollo** (delivery), **Foundry** (data + ontology + apps) and **AIP** (LLM tools on the Ontology) ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)). Foundry splits into a **data layer** (datasets, transforms, lineage) and an **object layer** (Ontology); applications consume both.

```mermaid
flowchart TD
  SRC[Source systems, PDFs, APIs] -->|Data Connection syncs, listeners| DS[Datasets and media sets<br/>transactions, branches]
  DS -->|Pipeline Builder, Code Repos transforms<br/>builds + lineage| CLEAN[Clean datasets]
  CLEAN -->|Funnel indexing| ONT[(Ontology: objects, links, interfaces<br/>object storage + object set service)]
  FN[Functions TS/Python] --- ONT
  ONT --> APPS[Apps: Workshop, Object Explorer, Quiver, Vertex, Map, OSDK apps]
  ONT --> AI[AIP: Logic, Chatbot Studio, Evals<br/>tools = query objects, call functions, apply actions]
  AI -->|proposes| ACT
  APPS -->|user decision| ACT[Action types<br/>parameters, rules, submission criteria, side effects]
  ACT -->|edits merged by Funnel; action log; webhooks| ONT
  ACT -->|writeback webhook| EXT[External systems]
  AUTO[Automate: conditions then effects] --> ACT
  SEC{{Security: markings, roles, restricted views, Checkpoints, audit logs}} -.-> DS
  SEC -.-> ONT
  SEC -.-> ACT
  APO[Apollo: deploy and upgrade] -.-> DS
```

## Layers
1. **Data**: connectors/listeners to datasets with Git-like transactions; transforms and Pipeline Builder produce clean datasets; lineage and builds are tracked ([datasets-transactions-branching.md](datasets-transactions-branching.md), [pipeline-builder-and-transforms.md](pipeline-builder-and-transforms.md)).
2. **Ontology**: object/link types mapped to datasets, indexed by Funnel into object databases; functions add logic; security applies per object ([ontology-core.md](ontology-core.md)).
3. **Apps and AI**: Workshop/Quiver/Vertex/Map/OSDK for humans; AIP Logic/Chatbots for agents; both use the same objects, functions and actions ([workshop.md](workshop.md), [aip-logic.md](aip-logic.md)).
4. **Actions and writeback**: the single governed write path; edits overlay source data, are logged, and can push to external systems via writeback webhooks ([action-types.md](action-types.md)).
5. **Cross-cutting**: security and audit ([security-model.md](security-model.md)); Apollo delivery ([apollo.md](apollo.md)).

## The decision loop (data + logic + action)
The Ontology integrates **data, logic, action and security** to represent "the complex, interconnected decisions of an enterprise" ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)). Loop: data arrives, logic (rules, models, LLMs) scores or flags, a human or an automation chooses, an **action** records the decision and writes back, and that decision becomes new data (action log objects) that feeds the next cycle ("the data asset grows in richness as user decisions are captured as edits", [action types overview](https://www.palantir.com/docs/foundry/action-types/overview/)). Humans decide; AI proposes.

## Build-it-yourself minimum
Postgres (objects/links) + Iceberg/Parquet or plain tables (datasets) + Dagster/dbt (pipelines + lineage) + FastAPI (functions, actions, object-set API) + a React workspace + MCP/LLM tool layer + OpenFGA/OPA + audit table.

## Open-source equivalent candidates
See each concept file; stack-level: PostgreSQL, Dagster, dbt, DuckDB, Apache Iceberg, FastAPI, Keycloak, OpenFGA, OpenLineage, LangGraph, MCP, React, MapLibre.

## Open questions
- This diagram is our synthesis of Palantir's descriptions; Palantir's internal service boundaries (e.g. exactly which service enforces object permissions) are not public.
