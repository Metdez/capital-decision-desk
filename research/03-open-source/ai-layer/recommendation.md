---
title: AI layer recommendation: 1-day pick vs 3-month pick
type: concept
domain: platform
confidence: MEDIUM
sources: [comparison.md, xai-grok.md, reference-architecture.md]
related: [README.md, comparison.md, reference-architecture.md, xai-grok.md]
updated: 2026-12-05
---

# Recommendation

Judging weights: owner impact 30, works on real data 25, creativity/execution 25, adoptable in government 20 (human sign-off, auditability, privacy, procurement). Our stack should make the last criterion *visible in the demo*.

## 1-day hackathon pick (Grok-native, minimal)

| Layer | Pick | Why |
|---|---|---|
| Agent | [Pydantic AI](agent-frameworks/pydantic-ai.md) with `xai:grok-4.7` | native xAI provider, typed outputs, built-in approval (deferred tools), MIT |
| Ontology tools | [FastMCP](ontology-db-tools/fastmcp.md) in-process, about 6 tools over a DuckDB file | auditable, narrow, framework-independent |
| Extraction | [Docling](doc-extraction/docling.md) with OCR only on scanned pages, pre-processed before the demo | page+bbox+charspan provenance, MIT |
| Grounding | quote-substring validator on Pydantic fields (see [instructor.md](doc-extraction/instructor.md)); [LangExtract](doc-extraction/langextract.md) only if time | citations without a new moving part |
| HITL | `requires_approval` tool + simple review page ([patterns](human-in-the-loop/approval-ui-patterns.md)) | live sign-off on stage |
| Audit | SQLite `proposals` + `audit_log` tables | simplest honest audit trail |
| Evals | [promptfoo](evals-tracing/promptfoo.md), 15-20 cases, `xai:grok-4.7` | proves "we test the agent"; first-party Grok provider |
| Tracing (optional) | [Phoenix](evals-tracing/phoenix.md) locally (ELv2 is fine for internal demo) | one container |

Skip: GraphRAG, text-to-SQL products, CrewAI, smolagents, olmOCR, HumanLayer.

Hour-1 checklist: (1) call grok-4.7 with a Pydantic model through `xai:` and check strict-schema acceptance; (2) Docling one real town inspection PDF and one SIMULATED scanned report, time it; (3) wire `propose_action` to an approval row; (4) write 10 promptfoo cases.

Demo narrative that scores on adoptability: "agent reads scanned report, cites page and box, proposes a work order, **engineer clicks approve**, audit log shows who/what/why; every figure labelled PUBLIC/DERIVED/SIMULATED."

## 3-month pick (a pilot a state or city team could run)

| Layer | Pick |
|---|---|
| Orchestration | [LangGraph](agent-frameworks/langgraph.md) with Postgres checkpointer; Pydantic models for every ontology type; two-person approval above cost threshold |
| Ontology service | FastMCP service, SSO, row-level security, read-only agent DB role; Postgres as system of record for Objects, Links, proposals, audit |
| Ingestion | docling-serve + [Unstructured connectors](doc-extraction/unstructured.md) if needed; OCRmyPDF to keep a searchable archival copy; LangExtract for grounded findings; human review queue for low-confidence blocks |
| Retrieval | pgvector + BM25; optional [LightRAG](graphrag/lightrag.md) for cross-document synthesis over minutes; evaluate [WrenAI](text-to-sql/wrenai.md)'s semantic layer after a license review |
| Observability | [Langfuse](evals-tracing/langfuse.md) self-hosted (+ [OpenLLMetry](evals-tracing/openllmetry.md) for OTel); promptfoo in CI; Ragas for faithfulness over retrieval |
| Model strategy | Grok via OpenAI-compatible base URL behind a thin router so models are swappable (procurement hedge); consider xAI ZDR once verified |

## Why not the alternatives
- **LangGraph for the day**: right tool, more boilerplate than a 5-hour build allows.
- **Mastra/Vercel AI SDK**: good if the team is TypeScript-only; our extraction stack is Python.
- **MinerU/Marker/Surya**: capable but license or weight terms need review; Docling is MIT with explicit provenance.
- **Text-to-SQL products**: Vanna is archived; WrenAI license is unclear; narrow tools are more auditable than free-form SQL.

## Risks to flag to the team
1. Nothing here was executed; all claims are from docs/READMEs and gh api metadata.
2. xAI docs and model names changed recently (rebrand, retired slugs); pin `grok-4.7` and recheck.
3. No xAI embedding model found; retrieval needs a separate embedder or lexical search.
4. Scanned-PDF handling with Grok vision is image-only jpg/png under 20 MiB per image.

## Open questions
- Does the team already have a language preference (Python vs TypeScript)? It flips Mastra/Vercel back into play.
- Will the hackathon supply Grok credits and a specific model list?
- Which owners (BPS, MassDOT) have procurement constraints on model hosting, and does xAI ZDR meet them?
