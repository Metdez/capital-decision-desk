---
title: Reference architecture: cited extraction, approved actions, cited answers
type: concept
domain: platform
confidence: MEDIUM
sources: [xai-grok.md, doc-extraction/docling.md, ontology-db-tools/fastmcp.md, human-in-the-loop/langgraph-interrupts.md]
related: [recommendation.md, xai-grok.md, comparison.md]
updated: 2026-12-05
---

# Reference architecture

Design is ours; components and facts are cited in the linked files. Vocabulary: Object types, Properties, Link types, Actions.

## Flow A: PDF to cited extraction to approved write

```mermaid
flowchart LR
  A["Inspection PDF or scan"] --> B["Docling: blocks with page_no + bbox + charspan"]
  B --> C[("Store: DoclingDocument JSON + page PNGs")]
  C --> D["Grok grok-4.7 via Pydantic AI output_type=FindingExtraction"]
  D --> E{"Validator: source_quote is substring of cited block?"}
  E -- "no, retry or drop" --> D
  E -- yes --> F["propose_action tool writes proposals row, status=pending"]
  F --> G["Review UI: diff + evidence chips + page image with bbox overlay"]
  G -- "Approve / Edit" --> H["apply_action: non-LLM code writes Object, Link, Property"]
  G -- Reject --> I["Reason stored; agent may revise"]
  H --> J[("append-only audit_log: who, when, model id, prompt hash, evidence ids")]
  I --> J
  D -. traces .-> K["Langfuse or Phoenix"]
```

Key rules:
- The LLM only ever writes to `proposals`. `apply_action` is ordinary code behind the approval, run by the approver's identity.
- A `Finding` carries `doc_id, page_no, block_id, bbox, quote`. The validator rejects quotes not found verbatim in the block (OCR noise: normalise whitespace, flag low-confidence blocks for the human).
- Keep `DoclingDocument` JSON and original file hash so evidence stays reproducible.
- Strict-schema caveats for Grok (no circular refs): [xai-grok.md](xai-grok.md).

## Flow B: agent answers a committee question with cited sources

```mermaid
sequenceDiagram
  participant U as "Committee staffer"
  participant A as "Agent (Pydantic AI + grok-4.7)"
  participant T as "Ontology tools (FastMCP)"
  participant D as "DuckDB / Postgres (Objects + Links)"
  participant P as "Passage store (Docling chunks + BM25/vector)"
  U->>A: "Which BPS schools should we prioritise for roof work, and why?"
  A->>T: search_objects(School, filters) / follow_link(School -> Condition, Energy, Enrollment)
  T->>D: parameterised read-only queries
  D-->>T: rows with source_file and row ids
  A->>T: get_document_passage(query)
  T->>P: retrieve chunks
  P-->>T: text + doc_id + page + bbox
  T-->>A: results, each with citation id
  A-->>U: "Answer with [S1]..[Sn]; every number linked to a row or passage; labels PUBLIC_/DERIVED_/SIMULATED_"
  U->>A: "Draft a capital request for the top 3"
  A->>T: propose_action(CreateCapitalRequest, params, evidence ids)
  Note over A,T: Execution paused until a human approves (see Flow A)
```

Answer contract (enforced by output schema + promptfoo tests):
1. Each claim lists `evidence: [citation_id]`; citations resolve to a table row (file, key, column) or a document span (doc, page, bbox).
2. Provenance label shown beside each figure: `PUBLIC_`, `DERIVED_` or `SIMULATED_` (hackathon rule). Simulated findings never presented as real conditions.
3. If retrieval returns nothing, the agent says so; no uncited numbers.

## Component choices (see [recommendation.md](recommendation.md))

| Box | 1-day | 3-month |
|---|---|---|
| Agent runtime | Pydantic AI | LangGraph (+ Pydantic models) |
| Ontology tools | FastMCP in-process | FastMCP service with auth + row-level rules |
| Store | DuckDB file + SQLite for proposals/audit | Postgres (ontology, proposals, audit, checkpoints) |
| Extraction | Docling + Pydantic output validator | Docling + LangExtract/validator, docling-serve |
| Retrieval | Docling chunks + BM25 (no embeddings from xAI found) | pgvector or LightRAG, local embedder |
| Tracing | audit table (+ Phoenix if time) | Langfuse self-hosted |
| Evals | promptfoo, ~20 cases | promptfoo in CI + Langfuse datasets |
| Approval UI | Streamlit/Next.js table | Next.js with SSO, two-person rule |

## Open questions
- Where the Palantir-vs-open-source comparison in `../../02-palantir/README.md` should hook in (that folder was written by another agent; not read).
- Embedding provider: none from xAI found; choose a local model.
- Bbox coordinate origin differs per parser (Docling stores a coord origin; Marker uses polygons); normalise before overlay.
