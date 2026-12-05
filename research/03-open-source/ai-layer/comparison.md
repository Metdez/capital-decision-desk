---
title: AI layer: cross-candidate comparison
type: concept
domain: platform
confidence: MEDIUM
sources: [see each repo-eval file; gh api repos/* on 2026-12-05]
related: [README.md, recommendation.md, xai-grok.md]
updated: 2026-12-05
---

# AI layer comparison

Stars/license/last push from `gh api` on 2026-12-05. Grok column: **Y** verified in docs, **P** partial or generic path, **?** unverified. "Cite" = can give page/bbox or span provenance. Flags: AGPL/ELv2/custom licenses in bold.

## 1. Agent frameworks

| Tool | Stars | License | Pushed | Grok | Typed output | HITL approval | Verdict |
|---|---|---|---|---|---|---|---|
| [Pydantic AI](agent-frameworks/pydantic-ai.md) | 21.5k | MIT | 12-05 | Y native | strong | deferred tools | **1-day pick** |
| [LangGraph](agent-frameworks/langgraph.md) | 45.9k | MIT | 12-04 | Y via ChatXAI | via LangChain | `interrupt()` + checkpointer | **3-month pick** |
| [OpenAI Agents SDK](agent-frameworks/openai-agents-sdk.md) | 31.1k | MIT | 12-05 | P | ok | not found | alt |
| [Agno](agent-frameworks/agno.md) | 43.4k | Apache-2.0 | 12-05 | Y native | ok | not checked | alt |
| [Mastra](agent-frameworks/mastra.md) | 30.0k | **custom, `ee/` dirs proprietary** | 12-05 | Y | ok | suspend/resume (unread) | TS teams only |
| [Vercel AI SDK](agent-frameworks/vercel-ai-sdk.md) | 28.4k | Apache-2.0 | 12-04 | Y | ok | UI-level | chat UI layer |
| [CrewAI](agent-frameworks/crewai.md) | 61.5k | MIT | 12-04 | P | weak | n/a | skip |
| [smolagents](agent-frameworks/smolagents.md) | 30.7k | Apache-2.0 | 12-05 | Y via LiteLLM | weak | none | skip |

## 2. Ontology/DB tools

| Tool | Stars | License | Pushed | Verdict |
|---|---|---|---|---|
| [FastMCP](ontology-db-tools/fastmcp.md) | 28.9k | Apache-2.0 | 12-05 | **use** to write ontology tools |
| [MotherDuck/DuckDB MCP](ontology-db-tools/mcp-db-servers.md) | 547 | MIT | 11-14 | use read-only for ad hoc SQL |
| [postgres-mcp (crystaldba)](ontology-db-tools/mcp-db-servers.md) | 3.5k | MIT | 11-30 | if Postgres |
| Official Postgres/SQLite MCP | 304 | MIT | **archived 2025-05** | avoid |
| Neo4j MCP (official) | 310 | **GPL notice** | 12-04 | only if Neo4j mandated |

## 3. Text-to-SQL / semantic

| Tool | Stars | License | Status | Verdict |
|---|---|---|---|---|
| [Vanna](text-to-sql/vanna.md) | 23.8k | MIT | **archived** | no |
| [WrenAI](text-to-sql/wrenai.md) | 18.5k | **multi-license, AGPL risk** | active | 3-month idea (semantic layer) |
| [DB-GPT](text-to-sql/db-gpt.md) | 20.4k | MIT | active | no (platform) |

Our alternative: 6 narrow ontology tools + one read-only SQL tool with a schema description. No text-to-SQL product needed.

## 4. GraphRAG

| Tool | Stars | License | Pushed | Verdict |
|---|---|---|---|---|
| [LightRAG](graphrag/lightrag.md) | 41.0k | MIT | 12-05 | best optional |
| [MS GraphRAG](graphrag/microsoft-graphrag.md) | 36.8k | MIT | 12-01 | costly indexing; 3-month optional |
| [Graphiti](graphrag/graphiti.md) | 33.3k | Apache-2.0 | 12-04 | needs graph DB; temporal memory |
| [LlamaIndex PGI](graphrag/llamaindex-propertygraph.md) | 53.1k | MIT | 12-04 | skip |
| [nano-graphrag](graphrag/nano-graphrag.md) | 4.0k | MIT | 2026-01 | stale |

## 5. Extraction

| Tool | Stars | License | Cite | Notes |
|---|---|---|---|---|
| [Docling](doc-extraction/docling.md) | 71.5k | MIT | **page+bbox+charspan** | **primary** |
| [Unstructured](doc-extraction/unstructured.md) | 15.8k | Apache-2.0 | page+coords (hi_res) | backup |
| [Marker](doc-extraction/marker.md) | 41.2k | Apache-2.0 code, **weights restricted?** | polygon per block | check weights |
| [MinerU](doc-extraction/mineru.md) | 84.8k | **custom (Apache + thresholds)** | bbox | strong, odd license |
| [Surya](doc-extraction/surya.md) | 21.7k | Apache code, **weights OpenRAIL-M-style limits** | line bbox | via Marker |
| [OCRmyPDF](doc-extraction/ocrmypdf.md) | 35.5k | MPL-2.0 | text layer only | archival helper |
| [olmOCR](doc-extraction/olmocr.md) | 19.9k | Apache-2.0 | none known | needs GPU |
| [LangExtract](doc-extraction/langextract.md) | 39.5k | Apache-2.0 | **char offsets** | Grok partial |
| [Instructor](doc-extraction/instructor.md) | 14.2k | MIT | via our quote fields | Grok Y |
| [BAML](doc-extraction/baml.md) | 9.6k | Apache-2.0 | via fields | Grok P |
| [Outlines](doc-extraction/outlines.md) | 16.0k | Apache-2.0 | n/a | skip |

## 6. Evals/tracing

| Tool | Stars | License | Grok | Verdict |
|---|---|---|---|---|
| [promptfoo](evals-tracing/promptfoo.md) | 28.0k | MIT | **Y** | **use** |
| [Langfuse](evals-tracing/langfuse.md) | 38.2k | MIT + `ee/` | P (OpenAI wrapper) | 3-month tracing |
| [Phoenix](evals-tracing/phoenix.md) | 12.6k | **ELv2** | P | internal-only use OK |
| [DeepEval](evals-tracing/deepeval.md) | 19.9k | Apache-2.0 | ? | alt to promptfoo |
| [Ragas](evals-tracing/ragas.md) | 16.5k | Apache-2.0 | P | optional |
| [OpenLLMetry](evals-tracing/openllmetry.md) | 7.6k | Apache-2.0 | P | OTel glue |

## 7. Human-in-the-loop

| Tool | Status | Verdict |
|---|---|---|
| [LangGraph interrupts](human-in-the-loop/langgraph-interrupts.md) | active | durable, 3-month |
| [Pydantic AI deferred tools](human-in-the-loop/pydantic-ai-deferred-tools.md) | active | 1-day |
| [HumanLayer](human-in-the-loop/humanlayer.md) | **approval SDK deprecated** | no |
| [approval UI](human-in-the-loop/approval-ui-patterns.md) | agent-inbox and OAP archived | build own page |

## Open questions
- No candidate was installed or run; every "fit" judgement is from docs and READMEs.
- Scanned-report extraction accuracy on the actual simulated bridge PDFs is unmeasured.
