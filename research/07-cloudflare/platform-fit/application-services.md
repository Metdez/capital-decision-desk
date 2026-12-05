---
title: Cloudflare application services (CDN, DNS, WAF, DDoS, bots, API, performance)
type: concept
domain: platform
confidence: MEDIUM
sources:
  - https://www.cloudflare.com/plans/
  - https://www.cloudflare.com/trust-hub/compliance-resources/fedramp
  - https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a
  - https://igprod.net/cloudflare-waf-free-plan
  - https://www.spendhound.com/marketplace/cloudflare-pricing
  - https://tech-insider.org/cloudflare-waf-setup-2026
related:
  - ./README.md
  - ./pricing-and-free-tiers.md
  - ./public-sector-compliance.md
  - ./fit-for-our-stack.md
updated: 2026-12-05
---

# Cloudflare application services

These sit in front of a web app or API as a reverse proxy. They need a domain (a "zone") on Cloudflare. For a hackathon demo they are optional polish; for a government pilot they are the "front door" story (DDoS, WAF, TLS, bot control). Plan tiers below: **Free / Pro ($20/mo annual, $25 monthly) / Business ($200/mo annual, $250 monthly) / Enterprise (contract)** (monthly prices confirmed on [cloudflare.com/plans](https://www.cloudflare.com/plans/); annual prices from [igprod.net](https://igprod.net/cloudflare-waf-free-plan) and [tech-insider.org](https://tech-insider.org/cloudflare-waf-setup-2026), third party).

"FedRAMP" column: whether the product is on Cloudflare's own list of FedRAMP High services ([Cloudflare FedRAMP FAQ](https://www.cloudflare.com/trust-hub/compliance-resources/fedramp), [Marketplace mirror](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)).

| Product | What it does | Plan tier | FedRAMP High | Use for us |
|---|---|---|---|---|
| CDN | Caches and serves static and cacheable content from the edge, with compression and image optimization ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). | All plans incl. Free ([plans](https://www.cloudflare.com/plans/)) | Yes | Fronts the demo UI. Free. |
| DNS | Authoritative DNS with DNSSEC ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). | All plans incl. Free ([plans](https://www.cloudflare.com/plans/)) | Yes | Needed before any proxy feature; point a demo domain at Workers or a Tunnel. |
| SSL/TLS | Managed certificates and lifecycle; includes Advanced Certificate Manager ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). Universal SSL is on every plan ([plans](https://www.cloudflare.com/plans/)). Advanced Certificate Manager is $10/mo ([spendhound](https://www.spendhound.com/marketplace/cloudflare-pricing)). | Free (Universal); ACM add-on | Yes | Automatic HTTPS for free; no cert work. |
| WAF | Managed rulesets plus custom rules. Free: 5 custom rules and a free managed ruleset; Pro adds Cloudflare Managed + OWASP Core and 20 custom rules; Business 100 custom rules and regex ([igprod](https://igprod.net/cloudflare-waf-free-plan)). | Free (limited) / Pro / Business / Enterprise | Yes | Pilot hardening. Not needed for a demo. |
| DDoS protection | Always-on L3/4/7 mitigation, "unmetered" on all plans ([plans](https://www.cloudflare.com/plans/)). | All plans | Yes | Free, automatic. |
| Bot Management | Classifies and mitigates automated traffic ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). Free has Bot Fight Mode; Pro/Business have Super Bot Fight Mode ([tech-insider](https://tech-insider.org/cloudflare-waf-setup-2026)). Full Bot Management is an Enterprise product (unverified). | Free (basic) / Enterprise | Yes | Skip for hackathon. |
| Turnstile | CAPTCHA replacement, human verification ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). Listed as a product on the plans page ([plans](https://www.cloudflare.com/plans/)). Free tier for most use (unverified). | Free (unverified) | Yes | Protect any public form (e.g. a public "report a bridge issue" intake). |
| Rate Limiting | Request-rate policies. Free 1 rule (10 s period), Pro 2, Business 5, Enterprise 100 ([igprod](https://igprod.net/cloudflare-waf-free-plan)). | All plans, quota by tier | Yes | Cheap guard for the agent endpoint (stops runaway LLM spend). |
| API Shield | Schema validation, JWT validation, sequence analysis, mTLS ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). Mostly Enterprise (unverified). | Enterprise (unverified) | Yes | Later: validate our action API against its OpenAPI schema. |
| Page Shield (now "Client-Side Security") | Monitors client-side scripts and connections, enforces policy ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). | Tier unverified | Yes | Not relevant for demo. Relevant for a public-facing school site (PCI/skimming). |
| Load Balancing | Global HTTP/TCP/UDP load balancing, health checks, failover ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). From $5/mo ([plans](https://www.cloudflare.com/plans)). | Paid add-on | Yes | Failover between laptop Tunnel and cloud copy of the demo (see [fit](./fit-for-our-stack.md)). |
| Argo Smart Routing | Routes traffic over faster Cloudflare paths. $5/mo plus $0.10/GB ([fdaytalk](https://www.fdaytalk.com/how-cloudflare-argo-pricing-works), [plans](https://www.cloudflare.com/plans)). Now bundled in "Smart Shield". | Paid add-on | Yes | Skip. |
| Waiting Room | Queues excess visitors to protect an origin ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). Business/Enterprise add-on (unverified). | Add-on (unverified) | Yes | Skip. |
| Zaraz | Third-party tag manager run at the edge (unverified). Not on the FedRAMP list. | Free allowance (unverified) | No | Skip; also avoid analytics tags on gov pages. |
| Web Analytics | Cookie-less, fingerprint-free analytics ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). Free (unverified). | Free (unverified) | Yes | Privacy-friendly usage stats for the pilot; no PII. |
| Rules / Snippets | Rule engines (redirects, header edits) and small code snippets at the edge (unverified). | All plans, quota by tier (unverified) | Not listed | Minor. Workers covers the same need. |
| Cache Reserve | Persistent cache on top of R2, usage-based ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a), [spendhound](https://www.spendhound.com/marketplace/cloudflare-pricing)). | Paid, usage-based | Yes | Skip. |
| Spectrum | TCP/UDP proxy for non-HTTP services with DDoS mitigation ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). Enterprise (unverified). | Enterprise (unverified) | Yes | Skip. |
| Tiered Cache | Multi-tier caching to reduce origin fetches ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). | Free-ish with CDN (unverified) | Yes | Skip. |

## Take-away for us

- None of these is core to the Foundry-style stack. They matter for the "adoptable in government" pitch: one DNS change gives TLS, DDoS, and a WAF, all inside a FedRAMP High-authorized platform.
- Anything that requires a zone needs a real domain. If we have none, use `*.workers.dev` or a Quick Tunnel and skip this file entirely.

## Open questions

- Exact plan tier for Turnstile, Web Analytics, Zaraz, Page Shield, Waiting Room, API Shield: check [developers.cloudflare.com](https://developers.cloudflare.com/) per product (marked unverified above).
- Whether the Free-plan WAF limits (5 custom rules) have changed since the third-party sources were written.
