---
title: LightRAG (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/HKUDS/LightRAG, https://ai-tldr.dev/tools/lightrag]
related: [../xai-grok.md, ../comparison.md, microsoft-graphrag.md, nano-graphrag.md]
updated: 2026-12-05
---

# LightRAG

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [HKUDS/LightRAG](https://github.com/HKUDS/LightRAG) |
| Stars / license | 41,036 / MIT |
| Last push / language | 2026-12-05 / Python |

**What it is.** Graph + vector RAG with query modes (naive, local, global, hybrid, mix), incremental insert/delete, pluggable storage (JSON files, PostgreSQL, Neo4j, OpenSearch, Milvus etc.), WebUI and API server ([summary](https://ai-tldr.dev/tools/lightrag)). Entity/relation editing means the graph is not a read-only black box.

**Grok support.** OpenAI-compatible injection documented by third-party summaries; xAI not specifically verified.

**Fit.** Lightest way to get graph-flavoured retrieval over minutes, plans and inspection narrative. Could run on the same Postgres as the ontology. Source-file references appear in answers per my memory (unverified); page/bbox citation would need our own chunk metadata from Docling.

**Verdict.** Best GraphRAG candidate if one is wanted. Optional; not on the critical path for either track.

## Open questions
- Exactly what citation metadata LightRAG returns and whether Docling page/bbox can ride along in chunk metadata.
