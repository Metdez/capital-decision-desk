---
title: Cloudflare Workers (runtime, bindings, limits, Smart Placement)
type: concept
domain: platform
confidence: HIGH
sources: [https://developers.cloudflare.com/workers/platform/limits/, https://developers.cloudflare.com/workers/platform/pricing/, https://developers.cloudflare.com/workers/configuration/smart-placement/, https://developers.cloudflare.com/workers/llms.txt]
related: [python-workers.md, workers-static-assets.md, durable-objects.md, d1.md, r2.md, README.md]
updated: 2026-12-05
---

# Workers

**What:** Serverless V8-isolate compute on Cloudflare's network. No containers, no cold-start VM; code runs in `workerd`. GA. Entry points: `fetch`, `scheduled` (cron), `queue`, `email`, `tail`, RPC `WorkerEntrypoint`.

**Languages:** JavaScript/TypeScript (native), Python ([python-workers.md](python-workers.md)), Rust and others via WebAssembly; Rust-on-Emscripten target is experimental (blog Birthday Week 2026: https://blog.cloudflare.com/birthday-week-2026-wrap-up). Opt-in native Web Crypto ML-KEM / ML-DSA added (same post).

## Bindings (how a Worker reaches other products)
KV, R2, D1, Durable Objects, Queues, Workflows, Hyperdrive, Analytics Engine, Service bindings (Worker-to-Worker RPC, no extra request fee), Secrets Store, Images, Browser Run, Email, AI / Vectorize (see [../ai/README.md](../ai/README.md)), Flagship, VPC services/networks ([workers-vpc-mesh.md](workers-vpc-mesh.md)), Agent Memory. Source: pricing + product docs above.

## Limits (docs, fetched 2026-12-05)
| Limit | Free | Paid |
|---|---|---|
| Requests | 100,000/day | unlimited |
| CPU per request | 10 ms | default 30 s, max 5 min (15 min for cron/queue) |
| Memory/isolate | 128 MB | 128 MB |
| Subrequests/invocation | 50 (1,000 internal) | 10,000 (up to 10M configurable) |
| Worker size (uncompressed) | 64 MiB | 64 MiB |
| Startup time | 1 s | 1 s |
| Workers/account | 100 | 500 |
| Cron triggers/account | 5 | 1,000 |
| Static asset files / size | 20,000 / 25 MiB | 100,000 / 25 MiB |
| Env vars | 64 | 128 (5 KB each) |
| Wall time HTTP | unlimited while client connected | same; cron, queue consumer, DO alarm 15 min |
| Request body | 100 MB (Free/Pro zone), 200 MB Business | |

Source: https://developers.cloudflare.com/workers/platform/limits/

## Pricing
Free plan: 100k req/day. Paid: $5/month minimum; 10M requests included then $0.30/M; 30M CPU-ms included then $0.02/M CPU-ms; no egress charge; static-asset requests free; service-binding calls add no request fee. Workers Logs 20M events/month included. Source: https://developers.cloudflare.com/workers/platform/pricing/. A spending limit can be configured to reject invocations (limits page).

## Smart Placement and Placement Hints
Smart Placement moves a Worker's `fetch` execution closer to its back-end data (only where the Worker already runs; ignores RPC and Workers without `fetch`). Placement Hints pin to AWS/GCP/Azure regions (`aws:us-east-1` etc.). Available on all plans. Source: https://developers.cloudflare.com/workers/configuration/smart-placement/

## Use for us
Core of the build: one Worker (or several via service bindings) serves the API/MCP tools over D1/R2/DO. Use Smart Placement if the Worker talks to an external Postgres through [hyperdrive.md](hyperdrive.md). The 10 ms Free CPU cap is tight for query/PDF work; the $5 Paid plan is the realistic baseline (see [../platform-fit/README.md](../platform-fit/README.md)).

## Open questions
- Which of our workloads (PDF parsing, embeddings) exceed 128 MB isolate memory and must go to [containers.md](containers.md)?
- Does the hackathon account have Workers Paid, or must everything fit Free?
