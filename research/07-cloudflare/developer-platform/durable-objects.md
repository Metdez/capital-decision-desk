---
title: Durable Objects (with SQLite storage)
type: concept
domain: platform
confidence: HIGH
sources: [https://developers.cloudflare.com/durable-objects/platform/limits/, https://developers.cloudflare.com/workers/platform/pricing/]
related: [workflows.md, d1.md, sandbox-sdk.md, workers.md]
updated: 2026-12-05
---

# Durable Objects

**What:** A Worker class instance with a globally unique ID, single-threaded, with co-located storage; used for coordination, WebSockets, per-entity state and agents. GA. SQLite-backed storage is recommended; Free plan can only use SQLite-backed. KV-backed is Paid only and legacy.

## Limits (SQLite-backed)
Unlimited objects; 10 GB per object; 100 classes Free / 500 Paid; unlimited account storage on Paid (5 GB Free); row/value 2 MB; 100 columns/table; WebSocket message 32 MiB; CPU 30 s default, up to 5 min. Source: limits page.

## Pricing
Requests: 100k/day Free; 1M/month Paid then $0.15/M. Duration: 13,000 GB-s/day Free; 400,000 GB-s/month Paid then $12.50/M GB-s (128 MB billed; hibernation avoids charges). SQLite storage: rows read 5M/day Free, 25B/month Paid then $0.001/M; rows written 100k/day Free, 50M/month Paid then $1/M; storage 5 GB Free, then $0.20/GB-month. Source: pricing page.

## Bindings/API
`env.MY_DO.get(id)` stub, RPC methods, `ctx.storage.sql.exec()`, alarms (`setAlarm`, 15 min wall), WebSocket Hibernation API. Durable Object Facets let [Dynamic Workers](dynamic-workers.md) own a DO with isolated SQLite.

## Use for us
One DO per Bridge or School = a live Object with state, an action log, and approval workflow state (human sign-off): SQLite gives an audit trail per object. Also agent session memory.

## Open questions
- DO-per-object vs one D1 for 10k+ bridges: query across objects needs an index in [d1.md](d1.md).
