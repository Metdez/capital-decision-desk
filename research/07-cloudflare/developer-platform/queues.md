---
title: Queues
type: concept
domain: platform
confidence: HIGH
sources: [https://developers.cloudflare.com/queues/platform/limits/, https://developers.cloudflare.com/workers/platform/pricing/]
related: [workflows.md, k2.md, workers.md]
updated: 2026-12-05
---

# Queues

**What:** Message queue with guaranteed delivery, push (Worker consumer) or pull consumers, DLQ, delay, batching. GA. No egress fees.

**Limits:** message 128 KB; retries up to 100; batch up to 100 msgs; 5,000 msg/s per queue; retention up to 14 days (Free fixed 24 h); backlog 25 GB; 250 concurrent consumer invocations; consumer wall 15 min, CPU up to 5 min; delay up to 24 h; 10,000 queues/account.

**Pricing:** Free 10,000 ops/day; Paid 1M ops/month then $0.40/M; about 3 ops per message (write/read/delete), per 64 KB.

## Use for us
Fan-out PDF ingestion (one message per PDF), retry with DLQ. For ordered/replayable event logs see [k2.md](k2.md).

## Open questions
- None.
