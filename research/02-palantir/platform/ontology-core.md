---
title: Ontology core (object types, properties, links, interfaces, object sets, shared properties)
type: concept
domain: platform
confidence: HIGH
sources: [https://www.palantir.com/docs/foundry/ontology/overview/, https://www.palantir.com/docs/foundry/object-link-types/object-types-overview/, https://www.palantir.com/docs/foundry/object-link-types/link-types-overview/, https://www.palantir.com/docs/foundry/interfaces/interface-overview/, https://www.palantir.com/docs/foundry/object-link-types/shared-property-overview/, https://www.palantir.com/docs/foundry/object-backend/overview/, https://www.palantir.com/docs/foundry/object-backend/object-storage-v2-breaking-changes/, https://www.palantir.com/docs/foundry/object-indexing/funnel-batch-pipelines/, https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm, https://www.palantir.com/docs/foundry/ontology/ontology-best-practices-and-anti-patterns/]
related: [action-types.md, functions.md, architecture-overview.md, glossary.md, security-model.md]
updated: 2026-12-05
---

# Ontology core

## What it is
The Ontology is "an operational layer for the organization" that sits on top of datasets, virtual tables and models and maps them to real-world counterparts (plants, orders, transactions). It has **semantic** elements (objects, properties, links) and **kinetic** elements (actions, functions, dynamic security) ([overview](https://www.palantir.com/docs/foundry/ontology/overview/)). Palantir's own LLM summary stresses it is "not a semantic layer": it integrates data, logic, action and security, and consists of a Language (semantic + kinetic modeling), an Engine (scalable read/write) and a Toolchain (OSDK) ([platform summary for LLMs](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)).

## Building blocks
| Concept | Meaning | Dataset analogy |
|---|---|---|
| Object type | Schema of a real-world entity or event; defines properties, primary key, title property, backing datasource(s) | A dataset |
| Object | One instance | A row |
| Object set | A collection of objects. Static = saved list of primary keys; dynamic = saved filters that re-evaluate | A filtered set of rows |
| Property | A characteristic (string, int, double, bool, date, timestamp, array, struct, geoshape...) | A column |
| Link type | Relationship between two object types; cardinality 1:1, 1:N, N:1, N:N; one-to-many uses a foreign-key property, many-to-many needs a backing join datasource; "object-backed links" carry extra metadata | A join |
| Link | One instance of a relationship | A joined row |
| Shared property | One property definition reused across object types so metadata is edited in one place (data is not shared) | n/a |
| Interface | Abstract type describing the shape of an object type (interface properties); not backed by data, cannot be instantiated; object types implement one or many; interfaces can extend multiple interfaces; searchable or non-searchable | Programming-language interface |

Sources: [object types](https://www.palantir.com/docs/foundry/object-link-types/object-types-overview/), [link types](https://www.palantir.com/docs/foundry/object-link-types/link-types-overview/), [interfaces](https://www.palantir.com/docs/foundry/interfaces/interface-overview/), [shared properties](https://www.palantir.com/docs/foundry/object-link-types/shared-property-overview/).

Objects can be created from backing datasources, or purely through Actions (object type with no backing datasource) ([object types](https://www.palantir.com/docs/foundry/object-link-types/object-types-overview/)).

## Engine (how it runs)
- Object Storage v1 ("Phonograph") was the legacy object database; Object Storage v2 (OSv2) syncs objects through the **Object Data Funnel** service into specialized object databases. OSv2 only accepts user edits via Actions ([OSv2 changes](https://www.palantir.com/docs/foundry/object-backend/object-storage-v2-breaking-changes/)).
- **Funnel** pipelines index: batch/live pipelines re-run when a backing datasource updates; a changelog step and a "merge changes" step join datasource rows with user edits by primary key; if user edits exist, live pipelines run every six hours to persist them. User edits hit the object-database indexes immediately ([Funnel](https://www.palantir.com/docs/foundry/object-indexing/funnel-batch-pipelines/)).
- The **Object Set Service (OSS)** serves reads (search, filter, aggregate, load) for all apps ([object backend](https://www.palantir.com/docs/foundry/object-backend/overview/)).
- Edits are merged with source data; the merged view can be exposed as a "materialization" dataset (called a writeback dataset in OSv1) ([OSv2 changes](https://www.palantir.com/docs/foundry/object-backend/object-storage-v2-breaking-changes/)).

## Design guidance (Palantir)
Model the real world, not source systems; one distinct entity per object type; curate properties; use action types for human/agent decisions and pipelines for automated transformations; avoid duplicated types across teams ([best practices](https://www.palantir.com/docs/foundry/ontology/ontology-best-practices-and-anti-patterns/)).

## Rebuild notes
Minimum viable clone: typed schema registry (object/link/property metadata) + index (Postgres or search engine) + object-set query API + edit overlay merged on read. Interfaces and shared properties are polymorphism sugar and can come later.

## Open-source equivalent candidates
PostgreSQL (+ JSONB), Apache AGE, Neo4j, TypeDB, OpenSearch/Elasticsearch, Hasura, PostGraphile, Directus, Apache Iceberg, LinkML, SHACL/OWL (RDF stack), Apache Atlas, DataHub, OpenMetadata.

## Open questions
- Exact OSv2 internals (which database engines per object database) are not public in the pages read.
- How object-set permissions are evaluated at query time is only summarized here; see [security-model.md](security-model.md).
