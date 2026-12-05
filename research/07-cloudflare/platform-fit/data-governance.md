---
title: Cloudflare data governance (localization, logs, keys, retention, AI data use)
type: concept
domain: platform
confidence: MEDIUM
sources:
  - https://developers.cloudflare.com/data-localization
  - https://developers.cloudflare.com/data-localization/metadata-boundary
  - https://developers.cloudflare.com/data-localization/metadata-boundary/faq
  - https://developers.cloudflare.com/fundamentals/account/account-security/audit-logs/
  - https://developers.cloudflare.com/logs/logpush/pricing/
  - https://developers.cloudflare.com/workers-ai/platform/data-usage/
  - https://developers.cloudflare.com/ai-gateway/observability/logging/
  - https://developers.cloudflare.com/ai-gateway/reference/pricing/
  - https://www.cloudflare.com/data-localization
related:
  - ./README.md
  - ./public-sector-compliance.md
  - ./fit-for-our-stack.md
  - ./zero-trust-sase.md
updated: 2026-12-05
---

# Cloudflare data governance

## Short answer: do they train on our data?

- **Workers AI: no.** "Cloudflare does not use Customer Content processed by Workers AI to train AI models." Standard inference has zero data retention: inputs and outputs are not kept after the request is served. Stateful features you choose (R2, KV, Vectorize, AI Gateway logging, batch/async features) store content under their own rules. Operational metadata (model, timestamps, sizes, token counts, latency, status codes) is retained but excludes content. Source: [Workers AI data usage](https://developers.cloudflare.com/workers-ai/platform/data-usage/).
- **AI Gateway:** it is a proxy. If it forwards to OpenAI, Anthropic, etc., "that provider ... may process and retain the content under its own terms" (same page). So the answer for a gateway call depends on the downstream provider's contract. Gateway logs (prompt, response, provider, tokens, cost) are on by default, can be turned off per gateway, and per request with `cf-aig-collect-log: false`; `cf-aig-collect-log-payload: false` keeps metadata but drops prompt and response bodies ([logging docs](https://developers.cloudflare.com/ai-gateway/observability/logging/)). Log storage limits: 100,000 logs total on Workers Free, 10,000,000 per gateway on Paid (legacy logs; accounts whose first gateway was created on or after 2026-09-24 use Workers Logs instead) ([pricing](https://developers.cloudflare.com/ai-gateway/reference/pricing/)).
- **Governance caveat for our pitch:** Workers AI and AI Gateway are **not** on the FedRAMP High service list (see [public-sector-compliance](./public-sector-compliance.md)). For student or bridge-inspection data under a city or state contract, the defensible design is: sensitive data stays in our own store, and the model sees only de-identified or public fields.

## Data Localization Suite (DLS)

Enterprise add-on ([Data Localization docs](https://developers.cloudflare.com/data-localization), [FAQ](https://developers.cloudflare.com/data-localization/metadata-boundary/faq)). Three parts:

| Part | What it does |
|---|---|
| Regional Services | Chooses which Cloudflare data centers may decrypt and process HTTPS (managed regions like `us`/`eu`, or custom region sets via account team). |
| Customer Metadata Boundary | Keeps logs and analytics that could identify end users in the `eu` or `us` only; default is no boundary. Dashboard analytics may show "no data" if your session is routed outside the region ([docs](https://developers.cloudflare.com/data-localization/metadata-boundary)). |
| Geo Key Manager | Controls where TLS private keys are stored ([docs](https://developers.cloudflare.com/data-localization)). |

Also listed: Keyless SSL (TLS termination without disclosing private keys). All of Regional Services, Customer Metadata Boundary, Geo Key Manager, Keyless SSL and DLS are on the FedRAMP service list ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). Cloudflare says DLS is how it keeps FedRAMP High traffic inspection inside U.S. data centers ([blog](https://blog.cloudflare.com/fedramp-class-d-certification)).

## Audit logs and Logpush

- **Audit Logs v2**: account-level, automatic, record user and system actions across the API and dashboard (~95% of products), with actor, IP, method, resource, Ray ID. Retained **18 months**; dashboard queries limited to last 90 days; use the API or Logpush for full history. **Resource History** gives a side-by-side diff of any config change ([docs](https://developers.cloudflare.com/fundamentals/account/account-security/audit-logs/)). These are logs of Cloudflare *account* actions, not of our application's decisions. Our own decision audit log (who approved a repair) must live in our app database.
- **Logpush**: ships HTTP, security, network, audit and Workers logs to a destination. Self-serve usage pricing: 25 GB/month included to R2 or Pipelines at $0.03/GB above, 25 GB included to external destinations at $0.10/GB above, transformations 1 GB included then $0.04/GB. Workers Trace Events Logpush is separate: Paid plan, 10M requests/month then $0.05/M ([pricing](https://developers.cloudflare.com/logs/logpush/pricing/)).
- **Logpush to R2**: R2 is an "internal destination", so the cheap rate applies. R2 itself is $0.015/GB-month, 10 GB-month free, no egress fees ([Workers pricing page](https://developers.cloudflare.com/workers/platform/pricing/)). Recommended pattern for an immutable audit trail: Logpush to an R2 bucket (object lock availability: unverified).
- **Workers Logs retention**: 3 days on Free, 7 days on Paid ([Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)). Too short to be an audit store.

## Encryption and keys

- TLS at the edge, Keyless SSL and Geo Key Manager for key location (above). Post-quantum cryptography is marketed on the Government page ([cloudflare.com/cloudflare-for-government](https://www.cloudflare.com/cloudflare-for-government/)).
- Encryption at rest and customer-managed keys (bring-your-own-key) for R2/D1/KV: not verified in this pass. Treat as unverified; assume Cloudflare-managed keys.

## Retention summary

| Item | Retention | Source |
|---|---|---|
| Workers AI prompts/outputs (stateless) | None after request | [data usage](https://developers.cloudflare.com/workers-ai/platform/data-usage/) |
| AI Gateway logs | Until you delete, within storage caps; can be off | [logging](https://developers.cloudflare.com/ai-gateway/observability/logging/) |
| Cloudflare audit logs | 18 months | [audit logs](https://developers.cloudflare.com/fundamentals/account/account-security/audit-logs/) |
| Workers Logs | 3 d Free / 7 d Paid | [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) |
| D1 Time Travel | 7 d Free / 30 d Paid | [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) |

## Open questions

- Customer-managed keys and object lock on R2: confirm in [R2 docs](https://developers.cloudflare.com/r2/).
- Whether Workers AI inference runs only in U.S. regions for a given account (Regional Services for Workers AI): unverified.
- Whether AI Gateway Unified Billing/third-party model calls can be pinned to a zero-retention provider contract (provider-side question).
