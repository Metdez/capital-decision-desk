---
title: Cloudflare platform fit (non-developer-platform) hub
type: hub
domain: platform
confidence: MEDIUM
sources:
  - https://www.cloudflare.com/trust-hub/compliance-resources/fedramp
  - https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a
related:
  - ./application-services.md
  - ./zero-trust-sase.md
  - ./data-governance.md
  - ./public-sector-compliance.md
  - ./pricing-and-free-tiers.md
  - ./fit-for-our-stack.md
  - ../developer-platform/README.md
  - ../ai/README.md
updated: 2026-12-05
---

# Cloudflare: platform fit, compliance and pricing

Scope: everything Cloudflare that is not the developer platform or AI, plus pricing, compliance and how it maps to our stack. Developer platform: [../developer-platform/README.md](../developer-platform/README.md). AI: [../ai/README.md](../ai/README.md).

| File | Holds |
|---|---|
| [application-services.md](./application-services.md) | CDN, DNS, TLS, WAF, DDoS, bots, Turnstile, API Shield and the rest, with tier and FedRAMP status |
| [zero-trust-sase.md](./zero-trust-sase.md) | Access, Tunnel, Gateway, WARP, DLP, network services; how to expose a laptop demo |
| [data-governance.md](./data-governance.md) | Data Localization Suite, audit logs, Logpush to R2, and whether Workers AI/AI Gateway train on our data |
| [public-sector-compliance.md](./public-sector-compliance.md) | FedRAMP High and GovRAMP Moderate, what is in or out of the boundary, free programs, procurement |
| [pricing-and-free-tiers.md](./pricing-and-free-tiers.md) | Plans, Workers Free vs Paid, free allowances, $0 hackathon kit, rough 3-month pilot cost |
| [fit-for-our-stack.md](./fit-for-our-stack.md) | Layer-by-layer map, mermaid diagram, what to use today vs later |

## Headline findings

1. Cloudflare for Government is FedRAMP High (Class D) and GovRAMP Moderate (announced 2026-08-10) ([press release](https://www.cloudflare.com/press/press-releases/2026/cloudflare-achieves-fedramp-high-authorization-to-secure-and-accelerate-the-u-s-governments-critical-missions)).
2. Boundary gaps matter: Workers AI, AI Gateway and Vectorize are not in it; D1, Pages and Workflows are Moderate-only ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)).
3. Workers AI keeps no prompts or outputs and does not train on them ([docs](https://developers.cloudflare.com/workers-ai/platform/data-usage/)).
4. Best hackathon use: `cloudflared` Tunnel + Access in front of a local app; free ([docs](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/do-more-with-tunnels/trycloudflare/)).
5. Self-serve pilot cost is tens of dollars; the real price question is Enterprise/FedRAMP contracting.

## Open questions

- Any existing Cloudflare relationship at MassDOT, City of Boston or BPS: not found.
- Massachusetts procurement path and GovRAMP requirement: not researched.
