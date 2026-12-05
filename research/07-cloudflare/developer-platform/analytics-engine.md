---
title: Workers Analytics Engine
type: concept
domain: platform
confidence: HIGH
sources: [https://developers.cloudflare.com/analytics/analytics-engine/pricing/]
related: [observability.md, workers.md]
updated: 2026-12-05
---

# Analytics Engine

**What:** Time-series datastore for custom metrics: `env.DATASET.writeDataPoint({blobs, doubles, indexes})`, read with a SQL API (and Grafana). No extra cost for cardinality. Pricing: Free 100k writes/day and 10k read queries/day; Paid 10M writes/month then $0.25/M, 1M queries/month then $1/M.

## Use for us
Track agent tool calls, latency, token spend, approvals per user for the "auditability" criterion. Not a data warehouse for the bridge data.

## Open questions
- Retention period (believed 90 days; unverified).
