---
title: "Repo eval: Cognee"
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/topoteretes/cognee, https://docs.cognee.ai/guides/ontology-support]
related: [comparison.md, graphiti.md]
updated: 2026-12-05
---

# Cognee

**Verified via `gh api` 2026-12-05:** 33,853 stars, Apache-2.0, last push 2026-12-04, Python.

## Fit
AI memory platform: ingests documents/code/conversations into a self-hosted knowledge graph plus vectors, with an `improve` operation and custom data models and **ontology support** (OWL file grounding per docs link; details not read). Ships a CLI, UI, API (port 8000) and MCP server (port 8001). Can run locally without an LLM using a GLiNER extraction model (README).
- **Postgres-only mode** (relational metadata, pgvector and graph state in one Postgres) is explicitly labeled by the README as a **demo feature**; the production-ready version is "a licensed product". Flag this: the interesting Postgres story is not the open-source path.
- No Actions, no edit history, no object-level permissions model verified.

## Verdict
Agent-memory tool, not an ontology layer. Skip for a 1-day Foundry-style demo. Reconsider for document memory in a 3-month build; compare with Graphiti.

## Open questions
- What are the default graph and vector backends now (Kuzu-lineage vs Ladybug vs Neo4j)? README grep did not settle it.
