---
title: Workers KV (and KV Instant)
type: concept
domain: platform
confidence: HIGH
sources: [https://developers.cloudflare.com/kv/platform/limits/, https://developers.cloudflare.com/workers/platform/pricing/, https://blog.cloudflare.com/birthday-week-2026-wrap-up]
related: [d1.md, r2.md, flagship.md]
updated: 2026-12-05
---

# KV

**What:** Eventually consistent global key-value store, read-optimized. GA. Birthday Week 2026 added **Workers KV Instant** (Quicksilver-backed, sub-2 ms p99 reads, fast global replication) using the same API.

**Limits:** key 512 bytes, value 25 MiB, metadata 1 KB, same-key write 1/s, 1,000 namespaces default, Free 1 GB and 1,000 writes/day.
**Pricing:** Free 100k reads/day, 1k writes/day. Paid 10M reads/month then $0.50/M; 1M writes/month then $5/M; storage $0.50/GB-month.

## Use for us
Cache computed risk summaries, session/config, prompt templates. Not for authoritative data ([d1.md](d1.md)).

## Open questions
- Is KV Instant a separate SKU or default?
