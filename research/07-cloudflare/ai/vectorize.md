---
title: Vectorize (Cloudflare vector database)
type: concept
domain: platform
confidence: HIGH
sources:
  - https://developers.cloudflare.com/vectorize/
  - https://developers.cloudflare.com/vectorize/platform/limits/
  - https://developers.cloudflare.com/vectorize/platform/pricing/
  - https://developers.cloudflare.com/vectorize/reference/metadata-filtering/
  - https://developers.cloudflare.com/vectorize/platform/changelog/
  - https://developers.cloudflare.com/ai-search/concepts/how-ai-search-works/
related:
  - ./ai-search.md
  - ./models.md
  - ./workers-ai.md
  - ./agent-stack-on-cloudflare.md
  - ./README.md
  - ../developer-platform/README.md
updated: 2026-12-05
---

# Vectorize

Globally distributed vector database, generally available, used with Workers AI embeddings or any other embeddings; result vectors can reference R2 objects, KV values or D1 rows ([overview](https://developers.cloudflare.com/vectorize/)). AI Search is built on it ([how AI Search works](https://developers.cloudflare.com/ai-search/concepts/how-ai-search-works/)).

## Limits ([limits](https://developers.cloudflare.com/vectorize/platform/limits/))

| Item | Limit |
|---|---|
| Dimensions per vector | 1,536 (float32) |
| Vectors per index | 20,000,000 |
| Indexes per account | Paid: 50,000 default (then $0.10/index/month); Free: 100 |
| Namespaces per index | 50,000 Paid / 1,000 Free |
| Metadata per vector | 10 KiB; up to 10 metadata indexes per index; string metadata indexed on first 64 bytes |
| `topK` | 50 with values or metadata, 100 without |
| Upsert batch | 1,000 (Workers) / 5,000 (HTTP) |
| Vector ID | 64 bytes |

V1 indexes are deprecated (200k vectors, topK 20); create V2.

## Pricing ([pricing](https://developers.cloudflare.com/vectorize/platform/pricing/))

Billed on queried dimensions and stored dimensions, not CPU or hours: Workers Paid includes 50M queried and 10M stored dimensions/month, then $0.01 per million queried and $0.05 per 100 million stored. Free plan: 30M queried, 5M stored. No egress charge. Example: 50,000 vectors x 768 dims with 200,000 queries/month = $1.94/month. For our 170 PDFs (say 20,000 chunks x 1,024 dims = 20M stored dimensions) cost is effectively negligible (arithmetic, assumption on chunk count).

## Features

- Metadata filtering: operators `$eq $ne $in $nin $lt $lte $gt $gte`; need a metadata index created before upserting for non-namespace fields ([filtering](https://developers.cloudflare.com/vectorize/reference/metadata-filtering/)). Useful for `school_id`, `bridge_id`, `doc_type`, `inspection_date`.
- Namespaces for tenant/case isolation; list-vectors added 2025-08-25 ([changelog](https://developers.cloudflare.com/vectorize/platform/changelog/)).
- Bindings: `env.VECTORIZE.upsert/query/insert/getByIds/deleteByIds`; REST API; Wrangler commands.
- Event subscriptions (inserts/deletes to Queues).
- Not hybrid/keyword search and no reranking - those are AI Search features ([ai-search.md](./ai-search.md)).

## Vectorize vs AI Search

Use AI Search when you want ingestion, chunking, embedding, hybrid retrieval and reranking handled; use Vectorize when you need custom chunking (for example per-page chunks that keep page numbers for citations) or to store entity embeddings (bridge descriptions) beside structured data ([comparison](https://developers.cloudflare.com/ai-search/concepts/how-ai-search-works/)).

## Embedding choices that fit

bge-m3 / qwen3-embedding-0.6b (1,024 dims), embeddinggemma-2 (768), bge-base (768): all under the 1,536 cap ([models.md](./models.md)). Create the index with matching dimensions and cosine metric.

## Open questions

- Does Vectorize support hybrid (BM25) search itself? Docs I read say no; AI Search adds it.
- Index creation time and eventual-consistency delay after upsert for live demos (not read).
