---
title: Graphiti (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/getzep/graphiti, https://raw.githubusercontent.com/getzep/graphiti/main/README.md]
related: [../xai-grok.md, ../comparison.md, lightrag.md]
updated: 2026-12-05
---

# Graphiti (Zep)

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [getzep/graphiti](https://github.com/getzep/graphiti) |
| Stars / license | 33,323 / Apache-2.0 |
| Last push / language | 2026-12-04 / Python |

**What it is.** Temporal knowledge graph for agent memory: "episodes" in, entities and time-valued edges out, hybrid search. Requires Neo4j 5.26, FalkorDB, or Neptune+OpenSearch (Kuzu deprecated). Defaults to OpenAI for LLM and embeddings; README says it works best with providers that support structured output; OpenAI-compatible providers documented ([README](https://raw.githubusercontent.com/getzep/graphiti/main/README.md)).

**Fit.** Temporal edges map well to "bridge rating history since 1992" and "condition as of date", but those are already tabular facts. Adds a graph DB to operate and a telemetry opt-out to check (README documents anonymous telemetry; set opt-out for government use).

**Grok support.** Via OpenAI-compatible client; xAI not verified. Embeddings need a separate provider (xAI embeddings availability not verified).

**Verdict.** 3-month optional (agent memory of past decisions and rationale). Skip for a day.

## Open questions
- Telemetry opt-out flag name and default.
- Embedding model options when the LLM is Grok.
