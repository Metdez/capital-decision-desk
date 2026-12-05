---
title: Cloudflare pricing and free tiers (hackathon and 3-month pilot)
type: concept
domain: platform
confidence: MEDIUM
sources:
  - https://www.cloudflare.com/plans/
  - https://developers.cloudflare.com/workers/platform/pricing/
  - https://developers.cloudflare.com/workers/platform/limits/
  - https://developers.cloudflare.com/d1/platform/limits/
  - https://developers.cloudflare.com/kv/platform/limits/
  - https://developers.cloudflare.com/workers-ai/platform/pricing/
  - https://developers.cloudflare.com/ai-gateway/reference/pricing/
  - https://developers.cloudflare.com/logs/logpush/pricing/
  - https://developers.cloudflare.com/pages/functions/pricing/
  - https://igprod.net/cloudflare-waf-free-plan
  - https://zerometric.net/review/cloudflare-zero-trust
related:
  - ./README.md
  - ./fit-for-our-stack.md
  - ./public-sector-compliance.md
  - ../developer-platform/README.md
  - ../ai/README.md
updated: 2026-12-05
---

# Cloudflare pricing and free tiers

Two independent plan axes exist: the **zone plan** (Free/Pro/Business/Enterprise, for a domain) and the **Workers plan** (Free or Paid $5/mo, for developer products). "Workers Paid plan is separate from any other Cloudflare plan" ([Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)).

## Zone plans

| Plan | Price | Notes |
|---|---|---|
| Free | $0 | DNS, CDN, Universal SSL, DDoS, free managed WAF ruleset, 5 custom rules, 1 rate-limit rule ([plans](https://www.cloudflare.com/plans/), [igprod](https://igprod.net/cloudflare-waf-free-plan)) |
| Pro | $25/mo monthly; $20 annual | 20 custom rules, OWASP managed rules ([plans](https://www.cloudflare.com/plans/), [igprod](https://igprod.net/cloudflare-waf-free-plan)) |
| Business | $250/mo monthly; $200 annual | 100 custom rules, PCI DSS 4.0, 100% uptime SLA ([plans](https://www.cloudflare.com/plans/), [igprod](https://igprod.net/cloudflare-waf-free-plan)) |
| Enterprise ("Contract") | Annual contract | Needed for Data Localization Suite ([DLS](https://developers.cloudflare.com/data-localization/metadata-boundary/faq)) and, in practice, the FedRAMP environment |

Add-ons: Smart Shield/Argo from $5/mo, Load Balancing from $5/mo ([plans](https://www.cloudflare.com/plans)); Advanced Certificate Manager $10/mo, Log Explorer $1/GB after 10 GB ([spendhound](https://www.spendhound.com/marketplace/cloudflare-pricing)).

## Workers Free vs Paid ($5/mo) — limits that bite

| Item | Free | Paid ($5/mo account minimum) | Source |
|---|---|---|---|
| Requests | 100,000/day | 10M/month incl., then $0.30/M | [pricing](https://developers.cloudflare.com/workers/platform/pricing/) |
| CPU time per request | 10 ms | 30 s default, up to 5 min; cron 15 min | [limits](https://developers.cloudflare.com/workers/platform/limits/) |
| Memory | 128 MB | 128 MB | [limits](https://developers.cloudflare.com/workers/platform/limits/) |
| Subrequests | 50 | 10,000 | [limits](https://developers.cloudflare.com/workers/platform/limits/) |
| Bundle size | 64 MiB | 64 MiB | [limits](https://developers.cloudflare.com/workers/platform/limits/) |
| Static asset requests | free, unlimited | free, unlimited | [pricing](https://developers.cloudflare.com/workers/platform/pricing/) |
| Egress fees | none | none | [pricing](https://developers.cloudflare.com/workers/platform/pricing/) |
| Workers Logs | 200k events/day, 3-day retention | 20M/mo, 7 days | [pricing](https://developers.cloudflare.com/workers/platform/pricing/) |

## Free allowance per developer product

| Product | Free | Paid | Source |
|---|---|---|---|
| D1 | 5 GB total, 500 MB/database, 5M rows read/day, 100k rows written/day, 10 databases | 10 GB/database, 25B rows read + 50M written/mo incl., $0.75/GB-mo over 5 GB | [pricing](https://developers.cloudflare.com/workers/platform/pricing/), [limits](https://developers.cloudflare.com/d1/platform/limits/) |
| KV | 1 GB, 100k reads/day, 1k writes/day | 10M reads/mo incl., $0.50/GB-mo | [pricing](https://developers.cloudflare.com/workers/platform/pricing/) |
| R2 | 10 GB-month, 1M Class A, 10M Class B ops/mo (free tier per R2 pricing table) | $0.015/GB-mo, no egress | [pricing](https://developers.cloudflare.com/workers/platform/pricing/) |
| Durable Objects (SQLite) | 100k req/day, 13,000 GB-s/day, 5 GB SQL | 1M req/mo incl., $0.15/M | [pricing](https://developers.cloudflare.com/workers/platform/pricing/) |
| Hyperdrive | 100,000 queries/day | unlimited | [pricing](https://developers.cloudflare.com/workers/platform/pricing/) |
| Queues | 10,000 ops/day, 24 h retention | 1M ops/mo, $0.40/M | [pricing](https://developers.cloudflare.com/workers/platform/pricing/) |
| Vectorize | 5M stored dims, 30M queried dims/mo (page says Vectorize "only on Paid"; table lists Free column; verify) | 10M stored, 50M queried incl. | [pricing](https://developers.cloudflare.com/workers/platform/pricing/) |
| Workers AI | 10,000 Neurons/day | $0.011 per 1,000 Neurons above | [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) |
| AI Gateway | Core features free on all plans; DLP scanning free; 100k stored logs on Free | 10M logs/gateway | [AI Gateway pricing](https://developers.cloudflare.com/ai-gateway/reference/pricing/) |
| Pages Functions | Count against Workers Free quota; static assets free | Standard model | [Pages pricing](https://developers.cloudflare.com/pages/functions/pricing/) |
| Containers | Not on Free | Paid: 25 GiB-hours memory, 375 vCPU-min, 200 GB-hours disk incl. | [pricing](https://developers.cloudflare.com/workers/platform/pricing/) |
| Logpush | Self-serve usage pricing: 25 GB/mo included | $0.03/GB (internal), $0.10/GB (external) above | [Logpush](https://developers.cloudflare.com/logs/logpush/pricing/) |
| Zero Trust | Free to 50 users | $7/user/mo | [zerometric](https://zerometric.net/review/cloudflare-zero-trust) (third party) |

Example Workers AI cost: `@cf/meta/llama-3.3-70b-instruct-fp8-fast` is $0.293/M input and $2.253/M output tokens; `gpt-oss-120b` $0.35/M in, $0.75/M out ([Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)).

## What a hackathon team gets for $0

A free Cloudflare account, no card: Workers (100k req/day), static assets, a 500 MB D1 database, 1 GB KV, 10 GB R2, Durable Objects (SQLite), 10,000 Neurons/day of Workers AI, free AI Gateway, Quick Tunnel (no account at all), and Zero Trust Access for up to 50 users. Enough for a demo with a few judges. Not enough for: Containers (Paid), Vectorize on a strict reading, 7-day Workers Logs, Logpush of Workers events (Paid).

## Rough 3-month pilot for a city (self-serve list prices)

Assumptions (ours, not a quote): one Workers Paid account, ≤50 staff users, ~5M LLM input tokens + 1M output tokens per month on a 70B model, <10 GB documents, <25 GB logs/month.

| Line | Monthly | 3 months | Basis |
|---|---|---|---|
| Workers Paid | $5 | $15 | [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) |
| Workers AI (5M in, 1M out, Llama 3.3 70B) | ~$3.70 | ~$11 | 5×$0.293 + 1×$2.253 ([pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)); first 10k Neurons/day free, ignored |
| R2 / D1 / KV / Logpush | $0 | $0 | within free allowances above |
| Zero Trust (Access) | $0 | $0 | ≤50 users |
| **Self-serve subtotal** | **~$9** | **~$26** | |
| Optional Business zone plan (WAF, SLA, own domain) | $250 monthly / $200 annual | $600–$750 | [plans](https://www.cloudflare.com/plans/) |
| Optional Enterprise (DLS, FedRAMP environment) | quote | quote | contract |

Reading: infrastructure cost is negligible next to people. The price question for a city is plan level (self-serve vs. Enterprise/FedRAMP), not metered usage. We could not verify any quoted Enterprise price; assume five to six figures annually only as a placeholder (unverified).

## Open questions

- Vectorize on the Free plan: the pricing page text says Paid only while its table lists Free allowances. Confirm in the [Vectorize docs](https://developers.cloudflare.com/vectorize/).
- Whether Cloudflare offers a no-cost pilot to a city or state agency (Athenian/Cybersafe-style) for non-election use: ask sales.
- Annual-plan prices ($20, $200) come from third-party pages; confirm on the live plans page.
