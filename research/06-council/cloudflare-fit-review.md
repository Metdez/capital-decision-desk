---
title: Cloudflare fit review (chief architect): keep, replace or add, per layer
type: council
domain: platform
confidence: MEDIUM
sources:
  - ./architecture-decision.md
  - ./build-plan.md
  - ./gov-adoption-checklist.md
  - ./risks-and-pitfalls.md
  - ../07-cloudflare/README.md
  - ../07-cloudflare/developer-platform/catalog.md
  - ../07-cloudflare/ai/README.md
  - ../07-cloudflare/ai/models.md
  - ../07-cloudflare/ai/ai-gateway.md
  - ../07-cloudflare/ai/agent-stack-on-cloudflare.md
  - ../07-cloudflare/ai/markdown-conversion.md
  - ../07-cloudflare/platform-fit/fit-for-our-stack.md
  - ../07-cloudflare/platform-fit/public-sector-compliance.md
  - ../07-cloudflare/platform-fit/pricing-and-free-tiers.md
  - ../07-cloudflare/platform-fit/data-governance.md
related:
  - ./architecture-decision.md
  - ./risks-and-pitfalls.md
  - ../07-cloudflare/platform-fit/fit-for-our-stack.md
  - ../07-cloudflare/ai/agent-stack-on-cloudflare.md
updated: 2026-12-05
---

# Cloudflare fit review

Reviewer role: chief architect. The stack is already decided in [ADR-001](./architecture-decision.md) (Postgres, FastAPI, Pydantic AI, Docling, Next.js, Grok). This file decides only where Cloudflare touches it. Nothing here was run; every product claim comes from the vault's `07-cloudflare/` files, which scraped Cloudflare docs on 2026-12-05. Anything beyond that is `(unverified)`.

## Verdict in three lines

1. **Hackathon day: add Cloudflare in two places only**: Tunnel + Access to expose the laptop, and AI Gateway in front of Grok. Replace nothing. Both are additive and removable in minutes.
2. **Pilot: keep the open-source core as the system of record; use Cloudflare as the edge** (Access, Tunnel or Workers static hosting, R2 for files, Logpush). Do not move the ontology, approvals or audit log into D1, Durable Objects or Workflows.
3. **The all-Cloudflare agent stack is rejected as the primary architecture** (conflict resolved below). It stays a documented alternative, and the one piece worth borrowing is the gateway.

## Conflict between the two research streams

| Question | Council ADR-001 | Cloudflare agent stack ([agent-stack](../07-cloudflare/ai/agent-stack-on-cloudflare.md)) | Resolution |
|---|---|---|---|
| System of record | Postgres 16, triggers, RLS, transactions | D1 (SQLite) | **Postgres.** D1 is Moderate-only in FedRAMP, 10 GB cap, single-threaded ([public-sector](../07-cloudflare/platform-fit/public-sector-compliance.md), [fit](../07-cloudflare/platform-fit/fit-for-our-stack.md)). Our `edit_log` triggers, `CHECK (decided_by <> proposed_by)` and RLS are Postgres features; porting them is rework with no score gain. |
| Agent runtime | Pydantic AI in FastAPI | Agents SDK `Think` or Durable Object per case | **Pydantic AI.** The ADR's strongest adoptability claim is that the agent role cannot write objects, enforced as a database permission (`agent_role` with INSERT on `action_run` only). Durable Objects would move that guarantee into app code. The vault itself flags Think, Code Mode and Agent Memory as experimental ([risks section of agent-stack](../07-cloudflare/ai/agent-stack-on-cloudflare.md)). |
| Approval | `action_run` state machine in Postgres | Workflow `waitForApproval` or Think `action()` | **Postgres.** Same reason; the approval row is the public record. |
| Document extraction | Docling (page, bbox, charspan) + substring validator | `toMarkdown` + Grok vision + Clairic | **Docling.** `toMarkdown` does not OCR scans and returns no bbox ([markdown-conversion](../07-cloudflare/ai/markdown-conversion.md)); our citation UX needs bbox. Clairic returns source spans for text only and is a preview model (unverified for our schema). |
| Retrieval | pgvector (pilot) | Vectorize / AI Search | **pgvector.** Vectorize is outside the FedRAMP boundary and a second store to reconcile. |
| Audit | `edit_log`, `decision_events`, `ai_calls` in owner DB | Gateway logs + D1 `audit_events` + Workflow history | **Owner DB is the audit of record.** Cloudflare logs are a second, vendor-held copy (see retention below). |
| Model route | Pydantic AI `xai:grok-4.7`, router later | AI Gateway `/grok` or `env.AI.run("xai/grok-4.7")` | **Keep Pydantic AI; put AI Gateway under it** by setting `base_url` to the gateway `/grok` endpoint (provider-native route A in [ai-gateway](../07-cloudflare/ai/ai-gateway.md)). Same agent code, gateway is a URL swap. |
| Python workload | FastAPI + Docling in containers | Python Workers | **Containers we run** (Docker Compose today). Workers have 128 MB memory and no native Docling; Python Workers status is unconfirmed ([python-workers](../07-cloudflare/developer-platform/python-workers.md)). |

The Cloudflare agent stack is internally coherent but optimises for "fewest vendors", while the council optimised for "owner holds keys, data and exit". Judges score adoptability (20%) on auditability, data control and exit plan, and the council design wins on all three. The Cloudflare stack would also mean rewriting the data layer in the first hour, against the build plan's gate list.

## Decision per layer

Legend: **KEEP** = OSS choice unchanged; **ADD** = Cloudflare alongside; **REPLACE** = Cloudflare instead of OSS.

| Layer (ADR-001 row) | Hackathon day (about 5 h) | 3-month pilot | Why |
|---|---|---|---|
| Storage and query (Postgres) | **KEEP** | **KEEP** (managed Postgres; optional Hyperdrive later) | Triggers, RLS, transactions. D1 is not in FedRAMP High and caps at 10 GB. Hyperdrive is in both classes but only helps if the app runs on Workers, which we do not need yet. |
| Ingestion / ETL (load.py; dlt, dbt, Dagster) | **KEEP** (local) | **KEEP** (Dagster runs in the owner's environment) | Workers CPU limits (10 ms Free, 30 s Paid default) and 128 MB make ETL a poor fit. Cron Triggers can only kick a job; not worth it. |
| Ontology registry (Python dict, LinkML) | **KEEP** | **KEEP** | Nothing on Cloudflare competes. Artifacts (git-compatible storage, open beta) is `(unverified)` and unnecessary. |
| Document extraction (Docling, Grok) | **KEEP** local, pre-run | **KEEP** docling-serve; **ADD** R2 for source PDFs and page PNGs | R2 has no egress fees and is in the FedRAMP boundary (Moderate and High). S3 API means an exit is a sync command. Containers (High only) are an option for docling-serve if the owner is on Cloudflare; otherwise run it in the owner's cloud. |
| AI agent (Pydantic AI) | **KEEP** agent; **ADD** AI Gateway as the base URL | **KEEP** agent; **ADD** gateway only if the legal review accepts it (see FedRAMP) | Gives a free log of every Grok call with `case_id` and `action_id` metadata, caching, rate limit, DLP. Not in FedRAMP boundary today. |
| Model | **KEEP** Grok via xAI | **KEEP** Grok default; Workers AI is a possible open-weight fallback, off the critical path | Workers AI is not FedRAMP-listed; quality for tool calling vs Grok is untested (`(unverified)`). |
| Human approval + audit (Postgres) | **KEEP** | **KEEP**; **ADD** Logpush of Access and gateway logs to R2 as a second copy | Cloudflare account audit logs record Cloudflare config changes, not our decisions ([data-governance](../07-cloudflare/platform-fit/data-governance.md)). |
| App UI (Next.js) | **KEEP** on the laptop; fallback static build on Workers static assets | **KEEP** Next.js; host where the owner decides (Workers static assets or owner cloud) | Static assets are free and unlimited. OpenNext/SSR on Workers is `(unverified)`; do not depend on it. Our chat is non-streaming JSON (ADR C5), so the Quick Tunnel no-SSE limit does not bite. |
| API (FastAPI) | **KEEP** | **KEEP** | See conflict table. |
| Auth (persona picker; Keycloak + Cerbos) | **KEEP** persona picker for the app; **ADD** Access as the outer gate | **ADD** Access (SSO with the agency IdP) in front; **KEEP** Cerbos + RLS for action-level rights; Keycloak dropped only if Access is accepted as the IdP bridge | Access gives identity, not ontology permissions; Cerbos still decides "may this role approve this action" ([fit](../07-cloudflare/platform-fit/fit-for-our-stack.md)). Access, Tunnel are in both FedRAMP classes. |
| Demo exposure | **ADD** Tunnel (+ Access) | not applicable (named Tunnel can front a private service) | Fewest moving parts to get a judge-reachable URL with no inbound ports. |
| Observability (Langfuse, promptfoo) | **KEEP** nothing new on day 1 | **KEEP** Langfuse if the owner will run it; gateway logs are a lighter alternative | Gateway log is the free tracing substitute for the hackathon. |
| Edge security (WAF, DDoS, rate limit) | skip | **ADD** WAF and rate limiting on a Business zone ($250/mo monthly or $200 annual per [pricing](../07-cloudflare/platform-fit/pricing-and-free-tiers.md)) if the app is internet-facing | Purely additive, no lock-in. |
| Queues / Workflows / Durable Objects | skip | **KEEP** Dagster/Postgres; do not adopt | Workflows is Moderate-only; DO adds a second state store. |
| Vectors / retrieval | skip | **KEEP** pgvector | Vectorize is outside the FedRAMP boundary. |

## Diagram: stack with Cloudflare pieces highlighted

Orange = Cloudflare product (all ADDs). Solid grey = unchanged open-source core. Dashed = hackathon-only.

```mermaid
flowchart LR
  JUDGE["Judge / agency staff"] --> ACC["Cloudflare Access<br/>SSO, named users"]
  ACC --> TUN["Cloudflare Tunnel<br/>cloudflared, outbound only"]
  TUN --> WEB["Next.js + shadcn UI"]
  WEB --> API["FastAPI<br/>Actions, approvals, RLS, Cerbos"]
  API --> PG[("PostgreSQL 16<br/>raw / ont / audit<br/>edit_log, action_run")]
  API --> AG["Pydantic AI agent<br/>propose only"]
  AG -->|"base_url = gateway /grok"| GW["Cloudflare AI Gateway<br/>log, cache, rate limit, DLP"]
  GW --> XAI["xAI Grok API"]
  PDF["PDFs and scans"] --> DOC["Docling<br/>page + bbox + OCR"]
  DOC --> AG
  PDF -.->|"pilot"| R2["Cloudflare R2<br/>PDFs, page PNGs, exports"]
  GW -.->|"Logpush, pilot"| R2
  ACC -.->|"Logpush, pilot"| R2
  API -.->|"fallback demo build"| STAT["Workers static assets<br/>UI snapshot"]
  PG --> EXP["Export everything<br/>pg_dump, CSV, GeoJSON, audit JSON"]

  classDef cf fill:#f6821f,stroke:#b35400,color:#000;
  class ACC,TUN,GW,R2,STAT cf;
```

Reading it: remove every orange node and the app still runs (point `base_url` back at `https://api.x.ai/v1`, publish on the owner's network). That is the exit plan.

## (a) Hackathon day: what to add, and what not to

**Add (total about 20 minutes, parallel to Phase 0, owner: whoever has the laptop):**

1. **Tunnel for the demo URL.** It keeps data on the team laptop, which supports checklist item 5 (data stays in owner control), and needs no inbound ports. Quick Tunnel needs no account; a named Tunnel plus Access restricts to judge and teammate emails and logs who opened what (checklist items 2 and 7 support). Quick Tunnel has no uptime guarantee, 200 in-flight requests, a changing hostname, and no SSE ([zero-trust-sase](../07-cloudflare/platform-fit/zero-trust-sase.md)).
2. **AI Gateway in front of Grok.** Every model call becomes a log row (prompt, response, tokens, cost) tagged with `case_id`, `action_id`, user. This is cheap evidence for "AI calls are audited" and the cost-per-month line (checklist item 9), and gives caching and a rate limit against the 429 risk. New gateways must be authenticated (`cf-aig-authorization`, required since 2026-11-03).
3. **Fallback UI on Workers static assets** only if a teammate is idle; free, but it needs a data snapshot, so it is the first thing to cut.

**Do not add on the day:** D1, Workers Python, Workflows, Durable Objects, Vectorize, AI Search, Workers AI, Agents SDK, Containers, Hyperdrive. Each is a new runtime to debug against a 5-hour clock, and none moves a judged criterion.

**Risks specific to the day:**
- Gateway is one more network hop; build plan risk 9 (demo depends on live model/network). Mitigation: keep the one-line switch back to `https://api.x.ai/v1` and a pre-recorded fallback.
- Pydantic AI's native `xai:` provider may not accept a gateway URL; use the OpenAI-compatible provider with `base_url` (already the ADR's fallback in Phase 0 Gate 1). Test inside Gate 1, not later.
- Gateway logs hold prompts. Today's data is public or simulated, so fine; for the pilot set `cf-aig-collect-log-payload: false` or decide a retention rule ([data-governance](../07-cloudflare/platform-fit/data-governance.md)).
- Do not say "FedRAMP" in the demo as a feature of our stack; say the data boundary is the owner's laptop.

## (b) Three-month pilot: FedRAMP boundary, retention, cost, lock-in

### Boundary: in versus out

Source: [public-sector-compliance](../07-cloudflare/platform-fit/public-sector-compliance.md) (package FR2000863987A, High certified 2026-08-06; Marketplace mirror, not the official page).

| Product | Class C (Moderate) | Class D (High) | Our use |
|---|---|---|---|
| Access, Tunnel, WAF, Logs | in | in | adopt |
| Workers (incl. static assets), R2, KV, Hyperdrive, Queues | in | in | adopt R2, optional Workers hosting |
| Durable Objects | in | in | do not adopt |
| D1, Pages, Workflows | in | **out** | do not adopt (keeps the design level-agnostic) |
| Containers | out | in | optional for docling-serve on High only |
| **Workers AI, AI Gateway, Vectorize, Browser Rendering, Pipelines** | **not listed** | **not listed** | gateway only as an owner-approved option |

Consequence: Grok already leaves any FedRAMP boundary (xAI terms unverified, risk 5), so putting a non-authorized gateway in front of it does not create the first gap, but it adds a second vendor holding prompts. For a pilot with owner data, the gateway needs a documented decision: (1) keep it with payload logging off and no PII in prompts, or (2) remove it and log `ai_calls` only in the owner's Postgres, which the ADR already requires. **Recommendation: (2) is the default; (1) only if the owner wants the cache/DLP and signs off.** Which class does the owner need? MA mandate is `(unverified)`; ask on day 1.

Also: the FedRAMP environment is a separate dashboard and API host (`dash.fed.cloudflare.com`), an Enterprise contract; a hackathon free account is not it. Do not imply our Free-plan demo ran in the authorized environment. Whether state/local can use the Class D environment is unknown.

### Data retention

| Item | Retention | Our rule |
|---|---|---|
| AI Gateway logs | until deleted, 100k (Free) / 10M per gateway (Paid) cap; per-request `cf-aig-collect-log-payload: false` drops bodies | payload logging off for owner data; export metadata |
| Workers AI | none after request, no training ([data usage](https://developers.cloudflare.com/workers-ai/platform/data-usage/)) | not used |
| Workers Logs | 3 days Free, 7 days Paid | too short to be an audit store |
| Cloudflare account audit logs | 18 months | records Cloudflare config changes only |
| Access logs (Free) | about 24 h per a third-party source (unverified) | Logpush to R2 for pilot |
| Our decision log | owner's Postgres, retention-class column | the record of truth |

Public-records angle ([risks](./risks-and-pitfalls.md), section 6): anything the gateway or Access stores is a vendor-held copy that could be requested. Fewer vendor copies is simpler. R2 object lock and customer-managed keys are unverified.

### Cost (3 months)

Vault estimate: about $9 per month self-serve (Workers Paid $5, Workers AI about $3.70, rest in free allowances), about $26 for 3 months; add $600 to $750 if a Business zone is wanted for WAF and an SLA; Enterprise and FedRAMP environment are a quote (placeholder five to six figures a year, unverified) ([pricing](../07-cloudflare/platform-fit/pricing-and-free-tiers.md)). Our plan removes Workers AI from the bill, so the realistic self-serve line is about $5 to $10 per month plus the R2 storage (cents), plus Zero Trust free to 50 users (third-party price source). Biggest cost uncertainty is not usage but whether the owner needs the Enterprise tier. Put "infrastructure about $X, dominated by Postgres hosting and Grok tokens" on the TCO slide, not Cloudflare.

### Lock-in and exit plan

| Cloudflare piece | Lock-in | Exit |
|---|---|---|
| Access | medium: policies are Cloudflare-specific | swap for Keycloak (already the 3-month OSS pick); app reads identity from a header/JWT either way |
| Tunnel | low | reverse proxy on owner network |
| AI Gateway | low if `base_url` is the only coupling | set `base_url` back to `https://api.x.ai/v1` or a LiteLLM/Portkey-style OSS router (ADR names a model router) |
| R2 | low, S3-compatible | `rclone`/S3 sync |
| Workers static assets | low (static files) | any web server |
| D1, Durable Objects, Workflows, Agents SDK, Vectorize | **high** | not adopted, which is the point |

Rule: any Cloudflare product we adopt must have an OSS substitute already named in ADR-001 and must not hold the only copy of data. This preserves checklist item 6 (open formats and exit plan).

## Cloudflare hosting option: summary for the ADR

The full answer is filled into [ADR-001 section 8](./architecture-decision.md#8-cloudflare-hosting-option). One line: Postgres and the Python workload stay where the owner runs them; Cloudflare adds Access, Tunnel, R2, optionally the gateway.

## Do today checklist

Only commands the vault cites; everything else is a step with no command.

- [ ] Create a free Cloudflare account; note account id. (Quick Tunnel alone needs no account.)
- [ ] Install `cloudflared` on the demo laptop (install route not in the vault; check Cloudflare docs).
- [ ] Quick Tunnel for a first demo URL: `cloudflared tunnel --url http://localhost:PORT` ([zero-trust-sase](../07-cloudflare/platform-fit/zero-trust-sase.md)). Add `--allowed-mail` for one-time-PIN email auth for named visitors (the vault gives only the flag name; check `cloudflared tunnel --help` for its argument format).
- [ ] Optional stable URL: named Tunnel on a domain plus an Access policy listing judge and teammate emails (dashboard steps; no command cited).
- [ ] Create an AI Gateway with authentication on; store the xAI key as BYOK or send it as a request header; keep `cf-aig-authorization: Bearer <CF token>` header ready ([ai-gateway](../07-cloudflare/ai/ai-gateway.md)).
- [ ] Point the client at `https://gateway.ai.cloudflare.com/v1/{account_id}/{gateway_id}/grok` instead of `https://api.x.ai/v1`; model name `grok-4.7` as in the vault (the docs example uses `grok-4`; confirm which names pass through).
- [ ] Add `cf-aig-metadata` with `case_id`, `action_id`, user to each call; confirm a log row appears; verify `cf-aig-cache-status` header with caching on (off by default).
- [ ] Gate 1 check (Phase 0): one structured-output call and one tool call through the gateway, in addition to direct. If anything differs, drop the gateway and note it.
- [ ] Decide logging posture: `cf-aig-collect-log-payload: false` if any prompt could contain non-public data.
- [ ] Optional only if a teammate is idle: static UI snapshot on Workers static assets.
- [ ] Add one line to the data-boundary slide: what leaves the laptop (extracted text to Grok, via the gateway) and what does not.
- [ ] Do not claim FedRAMP, SOC 2 or "zero data retention" for our stack (see [gov-adoption-checklist](./gov-adoption-checklist.md)).

## Open questions

- Does Pydantic AI's `xai:` provider accept a custom base URL, or must the OpenAI-compatible provider carry Grok calls through the gateway (strict-schema and tool-plus-schema behaviour may differ)? Test in Gate 1.
- Which Grok access path does the hackathon provide (own xAI key for BYOK, or something else)? Unified Billing adds a 5% fee and a 200 requests per 60 s limit.
- Does the gateway forward xAI strict structured output and tool calling unchanged, and does Guardrails (no streaming support) matter given our non-streaming design? Untested.
- Which FedRAMP or GovRAMP class does the pilot owner require; is the Class D dashboard open to state or local customers; when do Workers AI and AI Gateway enter the boundary?
- Do MassDOT or BPS already run Cloudflare (Access, DNS)? Not checked.
- Are gateway or Access logs public records, and is a vendor-held copy acceptable under the owner's retention schedule?
- Is Access acceptable as the IdP bridge in the pilot, or does the owner insist on Keycloak/SAML directly to their IdP?
- R2 object lock and customer-managed keys for the audit mirror: unverified.
- Python Workers current status and Docling feasibility on Containers: unverified; only matters if the owner requires Cloudflare hosting.
