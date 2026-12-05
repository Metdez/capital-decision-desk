---
title: "Repo eval: Graphiti (Zep)"
type: repo-eval
domain: platform
confidence: HIGH
sources: [https://github.com/getzep/graphiti, https://github.com/getzep/graphiti/blob/main/mcp_server/README.md]
related: [comparison.md, cognee.md, neo4j-community.md, memgraph-falkordb.md]
updated: 2026-12-05
---

# Graphiti

**Verified via `gh api` 2026-12-05:** 33,323 stars, Apache-2.0, last push 2026-12-04, Python.

## Fit
- **Temporal context graph** for agents: facts have validity windows (valid-from, superseded-at), everything traces to "episodes" (raw source). Custom entity and edge types via **Pydantic models** (a prescribed ontology) or learned types. Hybrid retrieval (semantic, keyword, graph).
- Backends per README: Neo4j 5.26, FalkorDB, Amazon Neptune + OpenSearch, and an embedded "Relate" option (Python 3.11+). Not Postgres. Not Kuzu in the current README text I read (Kuzu support was historic; unverified now).
- Has an MCP server (`mcp_server/`), but its README states it is a **reference implementation with no authentication, no authorization and no prompt-injection protection; do not use in production.**
- Ingestion is LLM-driven (extraction costs and nondeterminism). No Actions, no human-approval workflow.

## Verdict
Right tool for **unstructured text** (meeting minutes, inspection narrative PDFs) turned into a temporal graph with provenance. Not the system of record for Objects/Actions. For a 1-day build, only if the team has unstructured-document ingestion as a headline feature, and then add a Neo4j or FalkorDB container (note the FalkorDB license flag in [memgraph-falkordb.md](memgraph-falkordb.md)).

## Open questions
- Cost and latency of extraction on the simulated meeting minutes corpus.
