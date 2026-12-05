---
title: Observability (Workers Logs, Tail Workers, Logpush, Traces, Issues)
type: concept
domain: platform
confidence: HIGH
sources: [https://developers.cloudflare.com/workers/observability/, https://developers.cloudflare.com/workers/platform/pricing/, https://blog.cloudflare.com/birthday-week-2026-wrap-up]
related: [analytics-engine.md, workers.md]
updated: 2026-12-05
---

# Observability

Workers Logs (Free 200k events/day, 3-day retention; Paid 20M/month then $0.60/M, 7 days), real-time logs, Tail Workers (custom processing of every invocation), Logpush (Paid, 10M/month then $0.05/M), automatic Traces (fetch, bindings, handlers; no code changes), Query Builder, metrics, and **Issues** (group failures, send stack traces to coding agents/webhooks). Birthday Week 2026 consolidated these into one platform with simpler pricing. 256 KB log data per request cap.

## Use for us
Log every agent tool call and Action for the audit trail; forward via Tail Worker to R2/[analytics-engine.md](analytics-engine.md).

## Open questions
- Trace pricing.
