---
title: Cloudflare public-sector compliance and programs
type: standard
domain: platform
confidence: MEDIUM
sources:
  - https://www.cloudflare.com/trust-hub/compliance-resources/fedramp
  - https://www.cloudflare.com/press/press-releases/2026/cloudflare-achieves-fedramp-high-authorization-to-secure-and-accelerate-the-u-s-governments-critical-missions
  - https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a
  - https://marketplace.fedramp.gov/products/FR2000863987
  - https://www.cloudflare.com/cloudflare-for-government/
  - https://blog.cloudflare.com/fedramp-class-d-certification
  - https://truvisory.com/cloudflare/why-build-ai-on-cloudflare
  - https://www.cloudflare.com/trust-hub/compliance-resources/soc-2
  - https://www.cloudflare.com/trust-hub/compliance-resources/iso-certifications
  - https://govramp.org/news/blog/stateramp-adopts-cjis-aligned-overlay-setting-new-benchmark-for-criminal-justice-cloud-security-standards
  - https://blog.cloudflare.com/project-cybersafe-schools
  - https://www.cloudflare.com/election-security
related:
  - ./README.md
  - ./data-governance.md
  - ./pricing-and-free-tiers.md
  - ./fit-for-our-stack.md
updated: 2026-12-05
---

# Cloudflare public-sector compliance and programs

## FedRAMP

- **Level: FedRAMP High** ("Class D" in FedRAMP's new naming), plus Moderate ("Class C"). Cloudflare for Government announced it on 2026-08-10 ([press release](https://www.cloudflare.com/press/press-releases/2026/cloudflare-achieves-fedramp-high-authorization-to-secure-and-accelerate-the-u-s-governments-critical-missions)). The Marketplace record (package FR2000863987A) shows certification date 2026-08-06, Agency path, Rev5, assessor Schellman, deployed as SaaS and PaaS ([mirror of marketplace feed](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a); official entry [marketplace.fedramp.gov/products/FR2000863987](https://marketplace.fedramp.gov/products/FR2000863987), not fetched directly).
- Moderate has been held since 2022 (Truvisory says December 2022, third party: [truvisory](https://truvisory.com/cloudflare/why-build-ai-on-cloudflare)).
- Separate environments: Class C at `dash.cloudflare.com`, Class D at `dash.fed.cloudflare.com` and `api.fed.cloudflare.com` ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)). A federal-style deployment means a different dashboard and API host from the ordinary free account we would use at the hackathon.
- Cloudflare says all traffic inspection for High happens in U.S. data centers, in 15 U.S. metro areas, using the Data Localization Suite ([blog](https://blog.cloudflare.com/fedramp-class-d-certification), [press release](https://www.cloudflare.com/press/press-releases/2026/cloudflare-achieves-fedramp-high-authorization-to-secure-and-accelerate-the-u-s-governments-critical-missions)).
- Intent to pursue DoD IL4 (press release, same link). Not authorized for IL4/IL5 or classified today ([truvisory](https://truvisory.com/cloudflare/why-build-ai-on-cloudflare)).
- Packages: request the FedRAMP package, Control Implementation Summary and Customer Responsibility Matrix via the Package Access Request Form linked on the [FedRAMP FAQ](https://www.cloudflare.com/trust-hub/compliance-resources/fedramp).

### In the boundary vs not (what matters for our stack)

Cloudflare's own list ([FAQ](https://www.cloudflare.com/trust-hub/compliance-resources/fedramp)) names: Workers, Workers KV, Durable Objects, R2, Hyperdrive, Images, Stream, Cache Reserve, Cloudflare for SaaS, plus Access, Tunnel, Gateway, WARP, Browser Isolation, CASB, WAF, DDoS, CDN, DNS, Logs, Data Localization and others (full lists in [application services](./application-services.md) and [zero trust](./zero-trust-sase.md)).

The Marketplace service list adds per-service class ([listing](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)):

| Product | Class C (Moderate) | Class D (High) |
|---|---|---|
| Workers, KV, R2, Durable Objects, Hyperdrive, Queues, Workers Observability, Logs | Yes | Yes |
| D1, Pages, Workflows | Yes | **No** (asterisk: Class C only) |
| Containers, Email Security | No | Yes (dagger: Class D only) |
| Workers AI, AI Gateway, Vectorize, Browser Rendering, Pipelines | Not listed in either | Not listed |

Two points need care:
1. **D1 and Pages are Moderate-only.** If a government customer needs High, SQLite-on-D1 and Pages hosting are out; use Durable Objects (SQLite-backed) or Hyperdrive to an external Postgres, and Workers static assets in place of Pages. Moderate is what most state and local work asks for, so D1 is fine for a MassDOT/BPS pilot at Moderate. Confirm the customer's required level.
2. **Workers AI, AI Gateway and Vectorize are not in the authorization boundary** today. Cloudflare published a commitment to bring them into FedRAMP Moderate and High scope ([summary on daily.dev](https://daily.dev/posts/bringing-cloudflare-s-ai-to-fedramp-high-gwuhn1m5b); original blog URL not retrievable, 404). Third-party Truvisory confirms the gap as of October 2026 ([truvisory](https://truvisory.com/cloudflare/why-build-ai-on-cloudflare)). The official FAQ's service list also omits them.

Minor discrepancy: the Marketplace mirror lists D1 and Pages as "available from April 27, 2023", consistent with the Moderate-only reading; Cloudflare's FAQ list simply omits them.

## StateRAMP / GovRAMP

- **GovRAMP Moderate** authorization for Cloudflare for Government, announced with FedRAMP High; it "can satisfy state and local governments' mandates" ([press release](https://www.cloudflare.com/press/press-releases/2026/cloudflare-achieves-fedramp-high-authorization-to-secure-and-accelerate-the-u-s-governments-critical-missions)). StateRAMP was renamed GovRAMP.
- Whether Massachusetts requires GovRAMP: unverified. Massachusetts is not widely known as a mandate state (unverified).

## CJIS

- No Cloudflare CJIS statement found in this pass. CJIS has no certification; agencies sign agreements with the FBI-linked state CJIS Systems Agency, and contractors sign the Security Addendum ([FBI appendices](https://le.fbi.gov/cjis-division/cjis-security-policy-resource-center/appendicies); GovRAMP says "there is not and will not be a CJIS certification" and offers a CJIS-aligned overlay on Moderate: [GovRAMP](https://govramp.org/news/blog/stateramps-cjis-aligned-task-force-advancing-framework-harmonization-and-compliance)). Not relevant to bridges or school capital data.

## Other attestations

- SOC 2 Type II (security, confidentiality, availability), since 2019, delivered under NDA / dashboard; no SOC 1 or SOC 3 ([Cloudflare](https://www.cloudflare.com/trust-hub/compliance-resources/soc-2)).
- ISO 27001:2022 (since 2019), ISO 27018, ISO 27701 ([Cloudflare](https://www.cloudflare.com/trust-hub/compliance-resources/iso-certifications)).
- PCI DSS Level 1 for certain products ([plans page](https://www.cloudflare.com/plans/) lists PCI DSS 4.0 on Business and up).
- International government: IRAP Protected, Japan ISMAP, Spain ENS High ([Government page](https://www.cloudflare.com/cloudflare-for-government/)).

## Free programs

| Program | Who | What | Source |
|---|---|---|---|
| Athenian Project | U.S. state and local government election sites (voter registration, polling, results) | Enterprise-level services free | [Cloudflare](https://www.cloudflare.com/election-security), [TechCrunch](https://techcrunch.com/2018/07/19/cloudflare-athenian-project) |
| Project Galileo | At-risk arts, human rights, civil society, journalism, democracy groups | Business-level services free | [Cloudflare case study](https://www.cloudflare.com/case-studies/organization-for-transformative-works) |
| Project Cybersafe Schools | U.S. K-12 public districts with up to 2,500 students | Zero Trust email security + Gateway DNS filtering, free, no time limit | [blog](https://blog.cloudflare.com/project-cybersafe-schools) |
| Startup program | Startups | Enterprise credits; notes civic projects go to Athenian/Galileo | [Cloudflare](https://www.cloudflare.com/startups) |

None applies to us directly: BPS (about 45,700 students per [Wikipedia](https://en.wikipedia.org/wiki/Boston_Public_Schools)) is far over the Cybersafe cap; our sites are not election sites; a capital-planning tool is not Galileo's mission. A city could still negotiate a pilot (see [pricing](./pricing-and-free-tiers.md)).

## Contract vehicles and Massachusetts / Boston

- No Cloudflare-specific GSA Schedule or NASPO ValuePoint listing found. Sales to U.S. government typically route through resellers (unverified). A state like Massachusetts would use a statewide contract or a reseller on one; Cloudflare's FedRAMP listing shows no agency authorizations recorded yet ([mirror](https://fedrampcost.com/marketplace/cloudflare-for-government-high-fr2000863987a)).
- Named public-sector references on the Cloudflare Government page include Oklahoma OMES and Estonia CERT ([page](https://www.cloudflare.com/cloudflare-for-government/)); more than 100 U.S. agencies use Cloudflare, including Energy, HHS, Commerce, DHS, Interior, Justice and State ([TechTimes](https://www.techtimes.com/articles/323978/20260811/cloudflare-achieves-fedramp-high-without-building-separate-government-network.htm)).
- **No MassDOT, City of Boston or BPS use of Cloudflare was found** in a web search in this pass. Treat as unknown, not as "none".

## Open questions

- Does MassDOT or BPS already have Cloudflare (many city sites sit behind it invisibly)? Check DNS/headers of mass.gov, boston.gov, bostonpublicschools.org (unverified; not done).
- Which procurement path would a MA pilot use (COMMBUYS statewide contract, reseller, direct, or free pilot)? Not researched.
- Is the Class D dashboard (`fed.cloudflare.com`) available to non-federal customers (state/local on GovRAMP)? Not found.
- Cloudflare's timeline for bringing Workers AI, AI Gateway and Vectorize into the boundary.
