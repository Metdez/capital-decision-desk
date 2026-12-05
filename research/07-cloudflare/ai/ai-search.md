---
title: AI Search (formerly AutoRAG) - managed RAG with OCR, hybrid search, MCP endpoint
type: concept
domain: platform
confidence: HIGH
sources:
  - https://developers.cloudflare.com/ai-search/
  - https://developers.cloudflare.com/ai-search/concepts/how-ai-search-works/
  - https://developers.cloudflare.com/ai-search/configuration/data-source/
  - https://developers.cloudflare.com/ai-search/configuration/models/supported-models/
  - https://developers.cloudflare.com/ai-search/platform/limits-pricing/
  - https://developers.cloudflare.com/ai-search/platform/release-note/
  - https://developers.cloudflare.com/ai-search/how-to/chunk-citations/
  - https://developers.cloudflare.com/ai-search/how-to/nlweb/
  - https://developers.cloudflare.com/ai-search/how-to/human-in-the-loop-knowledge-base/
  - https://blog.cloudflare.com/conversational-search-with-nlweb-and-autorag
related:
  - ./vectorize.md
  - ./markdown-conversion.md
  - ./models.md
  - ./remote-mcp-servers.md
  - ./agent-stack-on-cloudflare.md
  - ./README.md
  - ../../01-data/bridges/docs/ocr-needs.md
updated: 2026-12-05
---

# AI Search (formerly AutoRAG)

"The search primitive for your applications and agents": create an instance, upload files or connect a source, query with natural language. Generally available since 2026-10-01 ([release notes](https://developers.cloudflare.com/ai-search/platform/release-note/)). Renamed from AutoRAG; the blog announcement of AutoRAG + NLWeb is dated 2025-08-28 ([blog](https://blog.cloudflare.com/conversational-search-with-nlweb-and-autorag)). Legacy `env.AI.autorag()` binding and old REST endpoints have migration pages ([migration](https://developers.cloudflare.com/ai-search/api/migration/workers-binding/)).

## Pipeline ([how it works](https://developers.cloudflare.com/ai-search/concepts/how-ai-search-works/))

Indexing: ingest (built-in storage on R2 + Vectorize, an R2 bucket, a website, or a D1 query) -> markdown conversion via Workers AI `toMarkdown` -> recursive chunking (size, overlap up to 30%) -> embedding -> vector index (+ optional BM25 keyword index) -> storage. Querying: optional query rewriting -> embedding -> vector and/or keyword search -> fusion -> optional reranking -> chunk retrieval -> optional generation. Two endpoints: `search` (chunks only) and `chatCompletions` (answer plus chunks).

## Why it matters for scanned reports

- **OCR is built in:** set `indexing_options.use_ocr = true` to extract searchable text from scanned PDFs and images (`.jpg .png .webp .gif .bmp .tif .tiff .heic .heif`). Off by default; toggling triggers a full reindex; OCR billed as "image processing" ingestion tokens ([data source](https://developers.cloudflare.com/ai-search/configuration/data-source/)). The OCR engine is not named in the docs.
- Size limits: PDF with OCR 10 MiB, PDF without OCR 4 MiB, plain text/code 10 MiB, other converted formats 4 MiB; oversized files are not indexed ([same page](https://developers.cloudflare.com/ai-search/configuration/data-source/)). Large scanned reports may need splitting.
- Contrast: `toMarkdown` alone does not OCR PDFs ([markdown-conversion.md](./markdown-conversion.md)).
- Local context: [OCR needs in our data](../../01-data/bridges/docs/ocr-needs.md).

## Retrieval features

Hybrid search is on by default (vector + BM25 with fusion), relevance boosting by metadata, cross-instance search (up to 10 instances per request), custom metadata filtering (max 5 custom fields per instance), reranking (`@cf/baai/bge-reranker-base`), query rewriting, similarity cache, file summaries (LLM-generated summary/topics/keywords at index time, billed to your Workers AI/gateway), namespaces for multi-tenant isolation, public endpoints with Cloudflare Access, custom domains, UI snippets, **built-in MCP endpoint per instance**, Python SDK, Terraform, Wrangler CLI ([index](https://developers.cloudflare.com/ai-search/llms.txt)).

Models supported ([supported models](https://developers.cloudflare.com/ai-search/configuration/models/supported-models/)): generation via Workers AI (llama-3.3-70b, llama-4-scout, deepseek-v4, gpt-oss, qwen3.8-27b, kimi-k2.7-code, glm-4.7-flash, glm-5.3(-flash), etc.) and any AI Gateway chat-completions provider (so a Grok model is selectable through the gateway); embeddings: Workers AI bge-m3, bge-large, qwen3-embedding-0.6b (default), qwen3-vl-embedding-2b (multimodal), embeddinggemma-300m, plus Google `gemini-embedding-001/2` and OpenAI `text-embedding-3-small/large` (all stored at up to 1,536 dims); reranker bge-reranker-base. Some listed models (kimi-k2.7-code, glm-5.3-flash, deepseek-v4-flash/pro) are deprecated on Workers AI as of 2026-11-20 - the AI Search table may lag ([models.md](./models.md)).

## Citations

Each returned chunk has `item.key` (filename or URL), `timestamp`, custom `metadata`, and a relevance `score`; the guide groups chunks into one citation per source document ([chunk citations](https://developers.cloudflare.com/ai-search/how-to/chunk-citations/)). Page numbers or bounding boxes are not mentioned; to cite a page we would either store one file per page, or add `page` metadata through the Items API, or bypass AI Search and write chunks to Vectorize ourselves (design suggestion, unverified feasibility).

## Limits and pricing ([limits-pricing](https://developers.cloudflare.com/ai-search/platform/limits-pricing/))

- Billing begins 2026-12-01 (i.e. now). Included per account per month: 5M ingestion tokens, 10 GB-month storage, 1,000 semantic + 1,000 full-text queries.
- Beyond: $0.75 per M ingestion tokens (+$0.50/M for image/OCR processing), $2.00/GB-month storage, $0.75 per 1,000 semantic/vector/hybrid queries, $0.10 per 1,000 full-text queries.
- Instances: Paid default 5,000 (then $0.10 each); files per instance 1M (500K for hybrid); Free 100 instances, 100,000 files.
- Embedding and reranking calls run under AI Search and do not show on Workers AI bills or gateway logs; generation, query rewriting, summaries and external providers do.

## NLWeb

Public preview: AI Search can deploy an NLWeb Worker exposing `/ask` and `/mcp` for a website you own ([NLWeb](https://developers.cloudflare.com/ai-search/how-to/nlweb/)). Not relevant to our PDFs.

## Human-in-the-loop knowledge base

Official tutorial: an agent searches an AI Search instance and proposes new documents; each save pauses for approval via Code Mode and can be rolled back ([tutorial](https://developers.cloudflare.com/ai-search/how-to/human-in-the-loop-knowledge-base/)). Direct template for our "approve repair" Action flow.

## Open questions

- Does OCR preserve page boundaries so chunks can cite page numbers?
- OCR quality on poor scans of MassDOT bridge reports is unknown; test with 3 real scans before relying on it.
- Can the AI Search generation model be set to `xai/grok-*` while keeping BYOK keys on the gateway (docs say provider keys attach through AI Gateway)?
- Is AI Search billing live today (billing began 2026-12-01)? Free allocation may cover us.
