---
title: Cloudflare Zero Trust / SASE (Cloudflare One) and network services
type: concept
domain: platform
confidence: MEDIUM
sources:
  - https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/do-more-with-tunnels/trycloudflare/
  - https://developers.cloudflare.com/cloudflare-one/access-controls/policies/
  - https://developers.cloudflare.com/cloudflare-one/policies/gateway/
  - https://www.cloudflare.com/trust-hub/compliance-resources/fedramp
  - https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a
  - https://costbench.com/software/business-vpn/cloudflare-zero-trust
  - https://zerometric.net/review/cloudflare-zero-trust
related:
  - ./README.md
  - ./pricing-and-free-tiers.md
  - ./fit-for-our-stack.md
  - ./data-governance.md
updated: 2026-12-05
---

# Cloudflare Zero Trust / SASE and network services

Plan facts: Zero Trust is **free for up to 50 users**, **$7/user/month pay-as-you-go** above that, Enterprise by quote ([zerometric](https://zerometric.net/review/cloudflare-zero-trust), [costbench](https://costbench.com/software/business-vpn/cloudflare-zero-trust); third party, check [cloudflare.com/plans/zero-trust-services](https://www.cloudflare.com/plans/zero-trust-services/)). A seat is consumed on any authentication event and held until removed ([zerometric](https://zerometric.net/review/cloudflare-zero-trust)). Free-plan limits reported by costbench: 24-hour activity log retention, no custom DLP, no SIEM export, community support.

| Product | What it does | Tier | FedRAMP High | Use for us |
|---|---|---|---|---|
| **Access** | Identity-based allow/block/bypass/service-auth policies in front of an app; deny by default ([docs](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/)). Selectors include email, country, device posture. | Free to 50 users | Yes | Put a login in front of the demo and the review UI. Gives a "who approved" identity for human sign-off. |
| **Tunnel (cloudflared)** | Outbound-only encrypted tunnel from a machine to Cloudflare, no inbound ports ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). | Free | Yes | See below: expose a laptop app during the demo. |
| Gateway | Secure web gateway: DNS, network (L4), HTTP (L7) policies ([docs](https://developers.cloudflare.com/cloudflare-one/policies/gateway/)). | Free to 50 users | Yes | Not needed for the build. District/city IT relevance (CIPA filtering). |
| WARP / Cloudflare One Client | Device agent that sends traffic to Gateway and enforces device posture; renamed from WARP ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). | Free to 50 users | Yes | Optional: private access to a laptop service without public URL. |
| Browser Isolation | Runs web sessions in Cloudflare's cloud and streams pixels to the user ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). | Enterprise add-on (costbench lists RBI as Enterprise) | Yes | Skip. |
| CASB | Scans SaaS apps for misconfiguration and data exposure ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). | Expanded CASB is Enterprise ([gappsy](https://www.gappsy.com/tools/cloudflare-zero-trust)) | Yes | Skip. |
| DLP | Content inspection across HTTP and email to find sensitive data ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). Predefined profiles only on free; custom DLP on paid. Also usable inside AI Gateway for free on two predefined profiles ([AI Gateway pricing](https://developers.cloudflare.com/ai-gateway/reference/pricing/)). | Free (predefined) / paid | Yes | Student-data guard on LLM prompts. Detail in [data governance](./data-governance.md). |
| Email Security | Phishing / BEC protection, formerly Area 1 ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). Listed in the High boundary only (dagger), not Moderate. | Paid | High only | Skip. For K-12, Cybersafe Schools gives this free to districts under 2,500 students ([blog](https://blog.cloudflare.com/project-cybersafe-schools)); BPS is far larger, so it does not qualify. |
| Cloudflare WAN (was Magic WAN) | Cloud-delivered WAN with site-to-site connectivity and firewall ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). | Enterprise (unverified) | Yes | Out of scope; mention as a "replace MPLS" option for agencies. |
| Magic Transit | IP-layer DDoS protection via BGP/GRE ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). | Enterprise (unverified) | Yes | Out of scope. |
| Network Firewall (was Magic Firewall) | L3/4 stateful firewall ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). | Enterprise (unverified) | Yes | Out of scope. |
| Network Interconnect (CNI) | Private cross-connect to Cloudflare ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). | Enterprise (unverified) | Yes | Out of scope. |

## Tunnel for the demo (the most useful item here)

Two modes, both per [Cloudflare docs](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/do-more-with-tunnels/trycloudflare/):

1. **Quick Tunnel** (zero setup): `cloudflared tunnel --url http://localhost:PORT` prints a temporary `trycloudflare.com` URL. No account or domain needed. Anyone with the URL can reach the app. `--allowed-mail` adds one-time-PIN email auth for named visitors. Limits: no uptime guarantee, 200 in-flight requests, no Server-Sent Events (this matters if our agent streams tokens over SSE; use WebSockets or polling instead), hostname changes every run.
2. **Named Tunnel + Access** (stable): needs a Cloudflare account and a domain. Gives a fixed hostname, and Access can restrict it to judge/teammate emails. Use this for anything judges bookmark.

Why it fits the judging rubric: the data stays on the team laptop (privacy story), and Access logs show who opened what (auditability story).

## Open questions

- Which of the Enterprise-only items (WAN, Magic Transit, Browser Isolation) can be bought pay-as-you-go: confirm on [the Zero Trust plans page](https://www.cloudflare.com/plans/zero-trust-services/), which did not render pricing in our extract.
- Whether free-plan Access logs (24 h retention per costbench) are enough for an audit story, or whether we must Logpush them (see [data governance](./data-governance.md)).
- Whether Quick Tunnel SSE exclusion affects the agent UI framework chosen (Next.js streaming).
