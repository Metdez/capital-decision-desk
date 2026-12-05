---
title: Open-source "Foundry alternative" stacks found on GitHub
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/HelixDB/helix-foundry, https://github.com/smilebank7/OpenFoundry, https://github.com/syzygyhack/open-foundry, https://github.com/u485349-coder/OpenFoundry, https://github.com/cloudbadal007/foundry-ontology-open, https://github.com/jachenms/OntoForge, https://textql.com/discover/palantir-foundry-alternatives]
related: [../comparison.md, ../recommendation.md, README.md]
updated: 2026-12-05
---

# Full "Foundry alternative" projects

Conclusion first: **there is no real, mature, single open-source Foundry replacement.** Every credible source says the honest answer is a composed stack (TextQL summary: "There is no single open-source replacement for Palantir Foundry"). The repos below are early or marketing-heavy. Stars/license/push from `gh api` on 2026-12-05. Only READMEs and search excerpts were read; none were installed or run.

| Repo | Stars | License | Last push | Lang | What it claims | Take |
|---|---|---|---|---|---|---|
| [HelixDB/helix-foundry](https://github.com/HelixDB/helix-foundry) | 2,350 | Apache-2.0 | 2026-12-04 | Go | Connects DBs/APIs/files, an agent drafts an ontology, loads into HelixDB; DuckDB for transforms, S3 snapshots; AI answers backed by executed SQL | Most credible and active, but built around HelixDB (a young graph DB) and ontology drafting by LLM. Worth a look for ideas (agent drafts ontology, SQL-backed answers). Not run by us. |
| [syzygyhack/open-foundry](https://github.com/syzygyhack/open-foundry) | 148 | Apache-2.0 | 2026-11-29 | TypeScript | Ontology platform for operational digital twins; define a domain in a schema and it compiles to services | Ontology-layer focus (other vault agents cover that). Small. |
| [cloudbadal007/foundry-ontology-open](https://github.com/cloudbadal007/foundry-ontology-open) | 123 | MIT | 2026-11-29 | Python | Foundry Ontology architecture with OWL/SHACL export | Ontology-layer; interesting standards bridge. Small. |
| [u485349-coder/OpenFoundry](https://github.com/u485349-coder/OpenFoundry) | 183 | NOASSERTION (not verified) | 2026-04-23 | n/a | Rust + Svelte full platform claim | Roadmap-stage README; license unclear. Do not rely. |
| [smilebank7/OpenFoundry](https://github.com/smilebank7/OpenFoundry) | 7 | Apache-2.0 | 2026-02-22 | n/a | Composes Airbyte, Dagster, dbt, Iceberg+MinIO, Trino, Superset, OpenMetadata, Soda, Keycloak, OPA with an "Ontology Layer" | **Useful as a mapping table, not as code.** Its Foundry-to-OSS table matches our own picks (it uses Soda, which is ELv2, and Airbyte, ELv2). 7 stars: a design sketch. |
| [taut-sq/OpenFoundry](https://github.com/taut-sq/OpenFoundry) and [zhusihan-python/OpenFoundry](https://github.com/zhusihan-python/OpenFoundry) | 0 / 0 | **AGPL-3.0** | 2026-09 / 2026-12 | n/a | "Open data operating system", Go monorepo | AGPL and zero adoption: avoid. |
| [jachenms/OntoForge](https://github.com/jachenms/OntoForge) | 2 | MIT | 2026-11-08 | Python | Objects/links/actions plus declarative materialization pipeline | Tiny; idea source only. |
| [CaviraOSS/Akashic](https://github.com/CaviraOSS/Akashic) | 179 | NOASSERTION | 2026-10-21 | TypeScript | Self-hosted "Palantir alternative" for connecting and exploring data | Not verified; license unclear. |
| simplifaisoul/osiris and clones | 12,066 | MIT | 2026-12-05 | n/a | OSINT dashboard branded "Palantir alternative" | Description carries a crypto-token string: looks like promotional/spam; not a data platform. Ignore. |

## What to take from them
- Convergent design: Airbyte/dlt for ingestion, Dagster for orchestration, dbt for transform, Iceberg or DuckDB for storage, OpenMetadata for catalog, OPA for policy. Our recommendation is the same shape, scaled down.
- The thing Foundry has that none of these have: the **ontology plus Actions with write-back and approval**, which must be built on top (ontology agents' folders).

## Open questions
- Helix Foundry looked promising in LinkedIn posts; we did not install it or measure whether its ontology drafting holds up on our schemas.
- Whether any government user has run any of these in production: no evidence found.
