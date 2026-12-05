---
title: Competitors and adjacent tools for infrastructure and asset management, plus Enlaye and the judges' orgs
type: concept
domain: cross
confidence: MEDIUM
sources:
  - https://www.aashtoware.org/wp-content/uploads/2023/10/Bridge_Management_Product_Brochure_FY_2023.pdf
  - https://www.bentley.com/software/assetwise-inspections
  - https://www.trimble.com/en/blog/construction/article/7-cityworks-tools-for-managing-infrastructure
  - https://govtechlist.com/best/asset-management-software-for-government
  - https://www.enlaye.com/en
  - https://enr.com/articles/63134-ai-powered-construction-risk-analysis-platform-enlaye-raises-5-million
related:
  - ./procurement.md
  - ./patterns.md
  - ./README.md
updated: 2026-12-05
---

# Competitors and who is in the room

## Bridge and infrastructure asset-management incumbents

| Product | What it does | Facts and pricing | Gap we can fill |
|---|---|---|---|
| **AASHTOWare Bridge Management (BrM)** | System of record for NBI/NBE inventory and inspection, deterioration (Markov) modeling, life-cycle cost, capital program recommendations | 40+ agencies; annual license tiers: up to 250 bridges $12,650, up to 1,000 bridges $25,300, super site $59,500; version 7.0 overhaul underway ([AASHTOWare brochure FY2023](https://www.aashtoware.org/wp-content/uploads/2023/10/Bridge_Management_Product_Brochure_FY_2023.pdf), [FAQ](https://www.aashtoware.org/wp-content/uploads/2018/03/BrM-Frequently-Asked-Questions-FAQ-Document-061120.pdf)) | Reads structured data well; does not read scanned inspection narratives or draft work orders. Our agent sits beside it |
| **Bentley AssetWise Inspections** | Mobile inspection capture, FHWA/NBI/SNBI reporting; works with BrM | Cloud-hosted; for DOTs and counties ([Bentley](https://www.bentley.com/software/assetwise-inspections)) | Capture-centric; limited cross-source prioritization |
| **Trimble Cityworks / Unity Maintain** (with AgileAssets) | GIS-centric work orders, inspections, risk scoring on Esri; Unity Maintain merges Cityworks AMS and AgileAssets ([Reliamag](https://reliamag.com/topics/guides/best-cmms-utilities), [Trimble](https://www.trimble.com/en/blog/construction/article/7-cityworks-tools-for-managing-infrastructure)) | Quote-based | Needs GIS admin; no document AI |
| **Esri ArcGIS** | Spatial system of record, dashboards, field apps | Annual per-user licenses | Map layer we could use as display |
| **IBM Maximo** | Enterprise EAM and predictive maintenance | Entry tier "under $40K/year" per one listing ([Guideflow](https://www.guideflow.com/blog/infrastructure-asset-management-software), unverified) | Heavy; utility and plant oriented |
| **Brightly (reported rebranded Siemens Asset Management Software)** | Facility maintenance and capital planning for buildings; the old SchoolDude lineage | Rebrand reported by one directory ([GovTechList](https://govtechlist.com/best/asset-management-software-for-government)); not verified against Siemens or Brightly | Schools: work orders and facility condition. Weak on AI over minutes and reports |
| Cartegraph, OpenGov EAM, AssetWorks, Infor | Local government EAM with funding scenario planning | See [StackRundown comparison](https://stackrundown.com/best-asset-management-software-local-governments) | Planning-first, still manual document handling |
| **Snowflake** | Data platform; GovRAMP, FERPA claims; Iceberg open format to "avoid vendor lock-in" ([Snowflake](https://www.snowflake.com/en/solutions/industries/public-sector/state-local-government)) | Usage priced | No ontology or action layer out of the box |
| **Databricks** | Lakehouse; pitching DOTs "from data complexity to trusted decisions" (RIDOT AI Symposium, Aug 20 2026) ([deck](https://ridotaisymposium.org/pres/d2-ts6-justin-odaniel.pdf)) | Usage priced | Same: platform, not workflow |

Takeaway: incumbents own the **system of record**. Nobody in this list is clearly strong at the cross-source triage queue + AI document reading + human-approved action, which is what Palantir sells. That is the opening.

## Enlaye (cohost)

- Boston, founded 2023 at Harvard Innovation Labs; **AI-native "Risk Lifecycle Management" for construction and infrastructure** for builders, owners, developers, insurers and lenders. $5M seed in June 2026 led by Glasswing Ventures, co-led by Link Ventures ([ENR](https://enr.com/articles/63134-ai-powered-construction-risk-analysis-platform-enlaye-raises-5-million), [TAMradar](https://www.tamradar.com/funding-rounds/enlaye-seed-5m)).
- Reads documents, schedules, contracts, field reports and drawings with graph neural networks and multimodal AI to flag geotechnical, contractual, financial and commercial risk; deployed on $17B+ of VINCI projects (same sources).
- Public posture to echo: "corroborate the AI's responses with sources", "goodbye AI black boxes", data privacy, integrates with Autodesk Construction Cloud, Procore, SharePoint ([enlaye.com](https://www.enlaye.com/en)). Owners use it to catch RFP errors and compare bids.
- Implication: judges from Enlaye will reward **source-cited AI, human review, and risk-register thinking**. Our agent should show the evidence behind every flag.

## Judges' organizations

| Judge | Org | What we verified | Implication |
|---|---|---|---|
| Stamati Liapis | Enlaye (CTO) | See above | Evidence-backed AI, graph structure of linked records |
| Gabriela Torres | MA AI Hub | Public-private initiative under the state Office of Economic Development; pillars: startup acceleration, workforce and education, GPU business development, applied AI infrastructure; stresses human-centered AI ([press release](https://www.desmoinesregister.com/press-release/story/154196/influential-women-gabriela-torres-connects-government-startups-people-to-advance-responsible-ai-in-massachusetts), paid-placement style; low confidence) | Responsible AI, human agency, local ecosystem |
| Nathan Spielberg | Tamarin AI (CTO), BUILD617 | Procurement and spend analytics; focus on cleaning and classifying fragmented spend data before agents ([MGMT Boston Lantern](https://www.youtube.com/watch?v=yp-uw2C2L3o), [post](https://www.linkedin.com/posts/matthewhcrane_welcome-nathan-spielberg-cto-co-founder-activity-7442562717875474432-yDgb)) | Rewards data-cleaning rigor and measurable outcomes; our MassDOT bid-price data fits a cost-benchmarking angle |
| Michael Evans | City of Boston Office of Emerging Technology | Director since Apr 2024; previously Program Director at Mayor's Office of New Urban Mechanics; co-authored an MIT piece on generative AI for civic engagement ([LinkedIn](https://www.linkedin.com/in/mlevans)) | Cares about civic use, staff adoption, trust. Palantir-style opacity will not play well; Boston has a pending FOIA on Palantir contracts (see [procurement](./procurement.md)) |

## Open questions

- Enlaye's exact public-sector customers (the VINCI numbers are private-side): not verified.
- Whether any US state DOT actually pairs BrM with an AI document reader today: not found.
- BrM tier pricing is FY2023; current fees unknown.
