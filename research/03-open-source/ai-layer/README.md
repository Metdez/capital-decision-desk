---
title: AI layer hub: open-source equivalent of Palantir AIP
type: hub
domain: platform
confidence: MEDIUM
sources: [comparison.md, recommendation.md]
related: [../README.md, comparison.md, recommendation.md, reference-architecture.md, xai-grok.md]
updated: 2026-12-05
---

# AI layer (open-source AIP equivalent)

Maps Palantir AIP pieces (AIP Logic, Agent Studio, Evals, ontology-grounded tools, human-in-the-loop Actions) to open-source parts, with **xAI Grok** as the model. Facts checked on 2026-12-05 via `gh api` and vendor docs. Nothing was installed or run.

**Start here:** [recommendation.md](recommendation.md) then [reference-architecture.md](reference-architecture.md).

## Top-level files
| File | What it holds |
|---|---|
| [recommendation.md](recommendation.md) | 1-day pick vs 3-month pick, with reasons and risks |
| [comparison.md](comparison.md) | All candidates side by side: stars, license, Grok support, citation ability |
| [reference-architecture.md](reference-architecture.md) | Mermaid flows: PDF to cited extraction to approved write; cited committee answer |
| [xai-grok.md](xai-grok.md) | Current Grok models, prices, tool calling, structured outputs, files/PDF, privacy, framework support matrix |

## Sub-layer folders
| Folder | Hub | Contents |
|---|---|---|
| `agent-frameworks/` | [README](agent-frameworks/README.md) | LangGraph, Pydantic AI, OpenAI Agents SDK, CrewAI, Mastra, smolagents, Vercel AI SDK, Agno |
| `ontology-db-tools/` | [README](ontology-db-tools/README.md) | FastMCP; MCP servers for Postgres, DuckDB, SQLite, Neo4j |
| `text-to-sql/` | [README](text-to-sql/README.md) | Vanna, WrenAI, DB-GPT |
| `graphrag/` | [README](graphrag/README.md) | MS GraphRAG, LightRAG, nano-graphrag, LlamaIndex PropertyGraph, Graphiti |
| `doc-extraction/` | [README](doc-extraction/README.md) | Docling, Unstructured, Marker, MinerU, Surya, OCRmyPDF, olmOCR, Instructor, Outlines, BAML, LangExtract |
| `evals-tracing/` | [README](evals-tracing/README.md) | Langfuse, Phoenix, promptfoo, DeepEval, Ragas, OpenLLMetry |
| `human-in-the-loop/` | [README](human-in-the-loop/README.md) | LangGraph interrupts, Pydantic AI deferred tools, HumanLayer, approval UI patterns |

## Headline findings
- Pydantic AI has a native xAI provider and a built-in approval primitive: best 1-day base.
- Docling gives page + bbox + charspan provenance under MIT: best fit for auditable extraction.
- License flags: Phoenix (ELv2), WrenAI (multi-license, AGPL risk), MinerU (custom terms), Mastra (`ee/` dirs), Surya/Marker model weights (check), Neo4j official MCP (GPL notice).
- Dead ends: Vanna (archived), official Postgres/SQLite MCP (archived), HumanLayer approvals SDK (deprecated), agent-inbox and open-agent-platform (archived).

## Open questions
- See each file; the main ones: real-document extraction quality, Grok behaviour with strict schemas plus tools, xAI privacy terms.
