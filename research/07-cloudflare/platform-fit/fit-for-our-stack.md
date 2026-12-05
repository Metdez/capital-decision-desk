---
title: Fit of Cloudflare for our Foundry-style stack, layer by layer
type: concept
domain: cross
confidence: MEDIUM
sources:
  - https://developers.cloudflare.com/workers/platform/limits/
  - https://developers.cloudflare.com/d1/platform/limits/
  - https://developers.cloudflare.com/hyperdrive/
  - https://developers.cloudflare.com/workers/languages/python/
  - https://developers.cloudflare.com/workers/platform/pricing/
  - https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/do-more-with-tunnels/trycloudflare/
  - https://developers.cloudflare.com/workers-ai/platform/data-usage/
  - https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a
related:
  - ./README.md
  - ./pricing-and-free-tiers.md
  - ./public-sector-compliance.md
  - ./data-governance.md
  - ./zero-trust-sase.md
  - ../developer-platform/README.md
  - ../ai/README.md
  - ../../03-open-source/README.md
updated: 2026-12-05
---

# Fit for our stack

Our target is a Palantir Foundry/AIP-style layer: data in, an ontology of Object types, Link types and Actions that a human signs off, an auditable log, and an AI agent that proposes but does not decide. Below, each layer is mapped to Cloudflare and to the open-source default. Developer-platform and AI product detail lives in the sibling hubs ([developer-platform](../developer-platform/README.md), [ai](../ai/README.md)); this page is the verdict.

## Layer map

| Layer | Open-source default | Cloudflare option | Honest verdict |
|---|---|---|---|
| Storage and query (analytics over CSVs: bridges, schools) | DuckDB over Parquet/CSV; Postgres | D1 (SQLite), R2 (files), Hyperdrive to external Postgres | **Keep DuckDB/Postgres off Workers for the build.** Workers have 128 MB memory and 10 ms CPU on Free, 30 s default CPU on Paid ([limits](https://developers.cloudflare.com/workers/platform/limits/)); native DuckDB does not run there (DuckDB-WASM might for small files; unverified). D1 is SQLite: 500 MB per database on Free, 10 GB on Paid, each database single-threaded, 30 s max query ([D1 limits](https://developers.cloudflare.com/d1/platform/limits/)). Fine for a small curated serving DB (e.g. a few thousand bridges, ~100 schools); not for analytic scans. Postgres via **Hyperdrive** works with any Postgres or MySQL, including Neon and Supabase ([Hyperdrive](https://developers.cloudflare.com/hyperdrive/)). R2 holds raw files with no egress fee. |
| Pipelines / ETL | Python scripts, dbt, Dagster | Workers cron triggers (15 min max), Queues, Workflows, Pipelines | Run ETL locally or in CI; load the result into D1/Postgres. Workflows and Queues are fine for later scheduled refreshes ([pricing](https://developers.cloudflare.com/workers/platform/pricing/)). Workflows, D1 and Pages are Moderate-only in FedRAMP ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). |
| Ontology / objects / actions | Postgres tables + Pydantic models + a typed action API (FastAPI) | Durable Objects (one object per entity, strongly consistent), Python Workers | Python Workers support Pydantic and FastAPI ([docs](https://developers.cloudflare.com/workers/languages/python/)), so an ontology service can run on Workers. Heavy or native-dependency packages will not. Keep the canonical ontology in Postgres/SQLite; Cloudflare is only the host. |
| Audit log | Append-only Postgres table, hash-chained; OpenTelemetry | Audit Logs v2 (account actions), Logpush to R2, Workers Logs | Cloudflare audit logs record *Cloudflare* config changes, retained 18 months ([docs](https://developers.cloudflare.com/fundamentals/account/account-security/audit-logs/)). Our **decision log (who approved which Action)** must be an application table. Optional: mirror it to R2 via a Worker. Workers Logs keep only 3 to 7 days ([pricing](https://developers.cloudflare.com/workers/platform/pricing/)). |
| AI agent | Pydantic AI (or LangGraph) calling Claude/other | Workers AI (open models), AI Gateway (proxy, logs, caching, rate limit, DLP), Agents SDK (unverified) | The agent loop can run in a Python/TS Worker with AI Gateway in front for logging and rate limits, even when the model is Claude. Workers AI does not train on or retain content ([data usage](https://developers.cloudflare.com/workers-ai/platform/data-usage/)), a good privacy line, but it is not in the FedRAMP boundary ([public-sector](./public-sector-compliance.md)). Models are open-weight (Llama, gpt-oss, Qwen, Kimi per [pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)); quality for tool-calling may trail frontier models (unverified). |
| Document extraction | Docling (PDF, tables) | Workers AI vision/OCR models, Browser Rendering, Containers | **Run Docling outside Workers** (local, CI, or a Container). It is a heavy Python+ML library, far beyond a 128 MB isolate. Containers exist on the Paid plan ([pricing](https://developers.cloudflare.com/workers/platform/pricing/)) and are in the FedRAMP High boundary only ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). For the hackathon: preprocess once, store JSON in R2. |
| App UI | Next.js (React) | Workers static assets / Pages; Next.js via OpenNext adapter (unverified) | Static or SSR UI works on Workers. Static asset requests are free and unlimited ([pricing](https://developers.cloudflare.com/workers/platform/pricing/)). Pages is Moderate-only in FedRAMP and Cloudflare is steering new projects to Workers (unverified). |
| Auth / permissions | NextAuth/Keycloak; row-level security in Postgres | **Access** (SSO + email/group policies), Service Auth for machine calls | Access in front of the whole app is the fastest path to named-user sign-off; free to 50 users ([zero trust](./zero-trust-sase.md)). Fine-grained "can this role approve this action" must still be enforced in our API (Access gives identity, not our ontology permissions). |
| Demo hosting | Vercel, local | **Tunnel** (laptop) + Access; or Workers | See recommendation. |

## Mermaid: target architecture on Cloudflare

```mermaid
flowchart LR
  user[Judge / city staff] --> access[Cloudflare Access: SSO + email policy]
  access --> ui[Next.js UI on Workers static assets]
  ui --> api[Action + ontology API: Python or TS Worker]
  api -->|propose| agent[Agent: Pydantic AI]
  agent --> gw[AI Gateway: log, rate limit, DLP]
  gw --> llm[Workers AI or external LLM]
  api --> hd[Hyperdrive]
  hd --> pg[(Postgres: ontology + decision log)]
  api --> d1[(D1: small read-model)]
  api --> r2[(R2: documents, exports)]
  tunnel[cloudflared Tunnel] -.->|demo only| laptop[Laptop: DuckDB + Docling]
  access -.-> tunnel
  api --> logs[Logpush to R2: infra audit]
  human[Human approver] -->|sign off| api
```

## Recommendation

### Today, for the hackathon (all within free allowances; see [pricing](./pricing-and-free-tiers.md))

1. **Keep the engine local** (DuckDB, Postgres or SQLite, Docling, Pydantic AI). It is the fastest to build and avoids Workers limits.
2. **Expose it with `cloudflared`.** Quick Tunnel for a no-account demo URL, or a named Tunnel on a domain with **Access** restricted to judge and teammate emails. Warn: Quick Tunnel does not support SSE and has no uptime guarantee ([docs](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/do-more-with-tunnels/trycloudflare/)); stream agent output over WebSockets or poll.
3. **Host the static UI on Workers static assets** (free, unlimited requests) as a fallback if the laptop dies; point it at a small D1 read-model seeded from the curated CSVs.
4. Optional: route LLM calls through **AI Gateway** (free) for a log of every prompt and a rate limit, and say so in the privacy slide. Use `cf-aig-collect-log-payload: false` if prompts contain anything sensitive ([docs](https://developers.cloudflare.com/ai-gateway/observability/logging/)).

### Later, for a city pilot

- Move Postgres to a managed host reached by Hyperdrive; keep the decision log there. Put the app on Workers, Access in front with the city's IdP.
- Decide the compliance level first (Moderate vs High): it determines whether D1/Pages/Workflows are allowed and whether AI features must be avoided or proxied to an authorized provider ([public-sector](./public-sector-compliance.md)).
- Add WAF and rate limiting on a Business zone; Logpush audit and access logs to R2; DLS only if the contract demands it (Enterprise).
- Quantify procurement: self-serve is cents to tens of dollars; Enterprise is a contract and likely a reseller.

## Limits summary (do not oversell)

- No DuckDB or Docling on Workers; use local, CI, or Containers.
- D1: 10 GB per database max, single-threaded, 30 s query cap, 100 columns per table ([limits](https://developers.cloudflare.com/d1/platform/limits/)).
- Workers: 128 MB memory, 6 simultaneous outbound connections, 10 ms CPU on Free ([limits](https://developers.cloudflare.com/workers/platform/limits/)).
- Hyperdrive adds pooling and caching but not a database ([Hyperdrive](https://developers.cloudflare.com/hyperdrive/)).
- Cloudflare account audit logs are not an application audit trail.

## Open questions

- Does the DuckDB-WASM build run within 128 MB for our largest file (bridges CSV)? Not tested.
- OpenNext/Next.js on Workers: current status and Next.js version support (check [developers.cloudflare.com/workers/frameworks](https://developers.cloudflare.com/workers/frameworks/)).
- Does Workers AI tool-calling quality suffice for the agent, or do we need an external Claude model via AI Gateway? Needs a test.
- Workflows human-in-the-loop (wait for approval event) capability: unverified.
