---
title: Developer platform catalog (every product)
type: hub
domain: platform
confidence: MEDIUM
sources: [https://developers.cloudflare.com/llms.txt, https://developers.cloudflare.com/workers/platform/pricing/]
related: [README.md]
updated: 2026-12-05
---

# Catalog

Status "(docs)" = stated on docs page; "(unverified)" = not stated.

| Product | Category | Status | Free tier | One-line use for us |
|---|---|---|---|---|
| [Workers](workers.md) | Compute | GA | 100k req/day, 10 ms CPU | API + MCP tools |
| [Python Workers](python-workers.md) | Compute | (unverified, was beta) | same as Workers | FastAPI/Pydantic glue |
| [Static Assets](workers-static-assets.md) | Compute/Web | GA | free asset requests | host the UI |
| [Pages](workers-static-assets.md) | Web | GA, superseded by Workers | 500 builds/month | skip, use Workers |
| [Containers](containers.md) | Compute | beta/GA mixed (DO policy beta) | none (Paid) | DuckDB/OCR jobs |
| [Sandboxes / SDK](sandbox-sdk.md) | Compute | GA | none (Paid) | agent code execution |
| [Dynamic Workers](dynamic-workers.md) | Compute | (unverified) | none (Paid) | safe LLM code |
| [Workers for Platforms](workers-for-platforms.md) | Compute | GA (unverified) | none | not needed |
| [Durable Objects](durable-objects.md) | Compute+storage | GA | 100k req/day, 5 GB SQLite | per-object state, approvals |
| [Workflows](workflows.md) | Orchestration | GA | 100k/day, 1,024 steps | human-in-loop pipelines |
| [Cron Triggers](cron-triggers.md) | Orchestration | GA | 5 triggers | scheduled refresh |
| [Queues](queues.md) | Messaging | GA | 10k ops/day | PDF ingest fan-out |
| [K2](k2.md) | Messaging | new (unverified) | none (Paid) | audit event log |
| [D1](d1.md) | Database | GA | 5 GB, 5M reads/day | relational Objects |
| [R2](r2.md) | Storage | GA | 10 GB, 1M/10M ops | PDFs, raw files |
| [R2 Super Slurper / Sippy](r2-data-migration.md) | Storage | (unverified) | n/a | not relevant |
| [Basin (Pipelines/Catalog/SQL)](basin.md) | Data/analytics | GA (docs) | 10 GB SQL scan, needs card | Iceberg lakehouse demo |
| [KV / KV Instant](kv.md) | Storage | GA | 1 GB, 100k reads/day | caches |
| [Hyperdrive](hyperdrive.md) | Database access | GA | 100k queries/day | Postgres/PostGIS access |
| [Analytics Engine](analytics-engine.md) | Analytics | GA | 100k writes/day | agent telemetry |
| [Artifacts](artifacts.md) | Storage | open beta | none (Paid) | ontology-as-code repos |
| [Secrets Store](secrets-store.md) | Security | open beta | (unverified) | API keys |
| [Flagship](flagship.md) | App services | (unverified) | (unverified) | not relevant |
| [Agent Memory, Web Search](agent-memory.md) | AI (see ai/) | (unverified) | n/a | see AI folder |
| [Images](images.md) | Media | GA | 5,000 transforms/month | PDF thumbnails |
| [Stream](stream.md) | Media | GA | none | not relevant |
| [Realtime, MoQ](realtime-moq.md) | Media | SFU GA (unverified); MoQ beta | 1,000 GB egress | not relevant |
| [Email Service](email-service.md) | App services | Routing GA; Sending public beta | routing free | approval emails |
| [Browser Run](browser-run.md) | App services | GA (docs) | 10 min/day | scrape + /crawl |
| [Access](access-internal-tools.md) | Zero Trust | GA | (see platform-fit) | gate the UI |
| [Wrangler / cf / C3 / Vite](workers-tooling.md) | Tooling | GA (cf new) | free | scaffolding/deploy |
| [Workers Builds](workers-builds-ci.md) | CI | GA | (unverified) | preview URLs |
| [Observability](observability.md) | Ops | GA | 200k logs/day | audit trail |
| [Workers VPC / Mesh](workers-vpc-mesh.md) | Networking | Free+Paid (docs) | yes | not needed |
| [Wallets, Monetization, OS, etc.](other-new-products.md) | Misc | beta/waitlist | n/a | not relevant |
| Vectorize, Workers AI, AI Gateway, AI Search, Agents | AI | see [../ai/README.md](../ai/README.md) | | |

## Open questions
- Fill (unverified) status cells by reading each product's changelog.
