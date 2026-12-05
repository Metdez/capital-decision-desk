---
title: "Repo eval: Memgraph and FalkorDB (license-flagged graph DBs)"
type: repo-eval
domain: platform
confidence: HIGH
sources: [https://github.com/memgraph/memgraph, https://github.com/FalkorDB/FalkorDB, https://revisit.tech/blog/graph-databases-in-2026-revisit-neo4j-community-memgraph-and-apache-age-before-you-model-another-relationship-in-sql-joins, https://arcadedb.com/blog/neo4j-alternatives-in-2026-a-fair-look-at-the-open-source-options]
related: [comparison.md, neo4j-community.md, graphiti.md]
updated: 2026-12-05
---

# Memgraph and FalkorDB

**License warning for government adoption: neither is OSI open source.**

| Repo | Stars | License (read from LICENSE file) | Pushed | Lang |
|---|---|---|---|---|
| memgraph/memgraph | 4,689 | **BSL 1.1** (Community) and Memgraph Enterprise License; Additional Use Grant (1 Jan 2026) allows internal business use, forbids embedding/redistribution to third parties, hosting as a DB service, and competing products; converts to Apache-2.0 on the change date or 4 years (the change date printed in the license is malformed per revisit.tech) | 2026-12-05 | C++ |
| FalkorDB/FalkorDB | 10,584 | **Dual SSPL-1.0 or AGPL-3.0-only** (LICENSE says "either") | 2026-12-05 | Rust (per GitHub; legacy C) |
| memgraph/ai-toolkit | 121 | Apache-2.0 | 2026-12-03 | Python |
| FalkorDB/GraphRAG-SDK | 1,043 | Apache-2.0 | 2026-12-02 | Python |

## Fit
In-memory Cypher graph DBs (FalkorDB speaks the Redis protocol) with vector search and Graphiti support (FalkorDB is a documented Graphiti backend; Graphiti's README Docker quickstart uses it). No Actions, no schema typing, no audit.

## Verdict
Technically fine, licensing wrong for a "procurement fit" pitch. A state agency can probably use BSL Community internally, but redistribution of a built solution to other municipalities (the likely adoption path) hits the grant's limits. **Avoid**; use Postgres/AGE or Neo4j CE if a graph engine is required.

## Open questions
- Have the SSPL/AGPL obligations of FalkorDB been reviewed by counsel for a SaaS offered to multiple cities? Not assessed here.
