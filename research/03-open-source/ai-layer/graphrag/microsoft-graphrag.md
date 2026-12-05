---
title: Microsoft GraphRAG (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/microsoft/graphrag, https://www.reviewramble.com/github-repos/graphrag, https://www.agentnative.dev/compare/graphrag-vs-vector-rag-for-agent-memory]
related: [../xai-grok.md, ../comparison.md, lightrag.md]
updated: 2026-12-05
---

# Microsoft GraphRAG

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [microsoft/graphrag](https://github.com/microsoft/graphrag) |
| Stars / license | 36,846 / MIT |
| Last push / language | 2026-12-01 / Python |

**What it is.** Pipeline: LLM entity/relationship extraction, Leiden community detection, community summaries; global and local search. Repo is research/demo code, not a supported Microsoft product ([review](https://www.reviewramble.com/github-repos/graphrag)).

**Cost.** Indexing is the cost driver (every document goes through extraction and summarisation). Microsoft's LazyGraphRAG claims vector-RAG-level indexing cost, about 0.1% of full GraphRAG ([comparison](https://www.agentnative.dev/compare/graphrag-vs-vector-rag-for-agent-memory)); whether LazyGraphRAG is in the open repo was not verified.

**Grok support.** LiteLLM-based model config, so xAI likely reachable (unverified).

**Fit.** Good for "what themes recur across 141 schools' committee minutes". Poor for point lookups (use the ontology + SQL) and no page/bbox citation by default (chunk-level provenance only, unverified).

**Verdict.** Skip for the hackathon; consider only for cross-document synthesis in the 3-month plan.

## Open questions
- Is LazyGraphRAG available in the OSS repo?
- Cost to index our minutes + reports corpus on grok-4.7 (not estimated).
