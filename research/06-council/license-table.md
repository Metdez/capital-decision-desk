---
title: Consolidated license table for every recommended component
type: council
domain: cross
confidence: MEDIUM
sources: [../03-open-source/ai-layer/comparison.md, ../03-open-source/app-layer/comparison.md, ../03-open-source/data-platform/comparison.md, ../03-open-source/ontology-layer/comparison.md, ../03-open-source/ontology-layer/app-platforms-license-flags.md, ../03-open-source/ai-layer/recommendation.md, ../03-open-source/app-layer/recommendation.md, ../03-open-source/data-platform/recommendation.md, ../03-open-source/ontology-layer/recommendation.md]
related: [./risks-and-pitfalls.md, ./gov-adoption-checklist.md, ../03-open-source/README.md]
updated: 2026-12-05
---

# License table: every recommended component

Licenses were read by the 03-open-source authors via `gh api` / LICENSE files on 2026-12-05; this council did not re-read them. Anything not in a comparison table is `(unverified)`. Status: **GREEN** permissive, use freely; **AMBER** usable with a stated condition; **RED** do not ship to a government owner.

## 1. Components we recommend (1-day pick and 3-month pick)

| Layer | Component | License | Status | Condition / note |
|---|---|---|---|---|
| Data | DuckDB | MIT | GREEN | |
| Data | DuckLake (optional) | MIT | GREEN | No branches yet |
| Data | dlt | Apache-2.0 | GREEN | |
| Data | dbt-core + dbt-duckdb | Apache-2.0 | GREEN | **Never dbt Fusion (ELv2).** Pin `dbt-core`, not "dbt" the new engine |
| Data | Dagster | Apache-2.0 | GREEN | |
| Data | Pandera | MIT | GREEN | |
| Data | Cerbos | Apache-2.0 | GREEN | |
| Data | pgaudit | PostgreSQL License | GREEN | 3-month |
| Data | Postgres | PostgreSQL License | GREEN | |
| Data | PostGIS (only if needed) | GPL-2.0 | AMBER | Extension used as a DB service, not linked into our code; counsel to confirm. Skip for 1 day |
| Data | Dolt (3-month) | Apache-2.0 | GREEN | |
| Data | OpenMetadata, OpenLineage/Marquez, OPA, OpenFGA (3-month) | Apache-2.0 | GREEN | |
| Ontology | PostgREST | MIT | GREEN | |
| Ontology | Supabase (self-hosted) | Apache-2.0 | GREEN | Hosted Supabase = third-party data custody, see risks |
| Ontology | ObjectStack (runner-up) | Apache-2.0 (+MIT ui) | AMBER | License fine; 112 stars, under a year old: maintenance risk, not legal |
| Ontology | LinkML | Apache-2.0 | GREEN | Postgres DDL generator weak |
| Ontology | Apache AGE (optional) | Apache-2.0 | GREEN | |
| Ontology | Cube Core | Apache-2.0 (+MIT parts) | GREEN | Dev mode disables auth |
| Ontology | Helix Foundry (read-only explorer) | Apache-2.0 | GREEN | |
| Ontology | Graphiti (docs only, 3-month) | Apache-2.0 | GREEN | Needs a graph DB: see RED list |
| Ontology | TypeDB / TerminusDB (runner-ups) | MPL-2.0 / Apache-2.0 | AMBER / GREEN | MPL-2.0 is file-level copyleft; fine unless we modify TypeDB source |
| AI | Pydantic AI | MIT | GREEN | |
| AI | LangGraph | MIT | GREEN | |
| AI | FastMCP | Apache-2.0 | GREEN | |
| AI | Docling | MIT | GREEN | Check bundled model weights terms `(unverified)` |
| AI | LangExtract | Apache-2.0 | GREEN | |
| AI | Instructor | MIT | GREEN | |
| AI | OCRmyPDF | MPL-2.0 | AMBER | File-level copyleft; run as a CLI tool, do not fork |
| AI | Unstructured (backup) | Apache-2.0 | GREEN | |
| AI | LightRAG (optional) | MIT | GREEN | |
| AI | promptfoo | MIT | GREEN | |
| AI | Langfuse (3-month) | MIT + `ee/` dir | AMBER | Do not enable or copy `ee/` features |
| AI | Phoenix (optional tracing) | **ELv2** | AMBER | OK for internal demo only; replace with Langfuse for a pilot (ELv2 bars offering it as a managed service) |
| AI | OpenLLMetry, Ragas, DeepEval | Apache-2.0 | GREEN | |
| AI | `xai-sdk` (Python) | Apache-2.0 | GREEN | The **API terms** are separate from the SDK license: see risks |
| App | Next.js, shadcn/ui, Recharts, TanStack Table, Mantine | MIT | GREEN | Next.js license `(unverified)` here; MIT from memory |
| App | MapLibre, react-map-gl, deck.gl | MIT (MapLibre BSD-3 `(unverified)`) | GREEN | |
| App | Cytoscape.js, Sigma, react-force-graph, AntV G6, React Flow | MIT | GREEN | |
| App | Apache ECharts, Streamlit, marimo, Rill, Superset | Apache-2.0 | GREEN | |
| App | Evidence, Refine, CopilotKit, assistant-ui, LibreChat | MIT | GREEN | LibreChat only stand-alone |
| App | Vercel AI SDK | Apache-2.0 | GREEN | |
| App | AG Grid Community | MIT (community packages only) | AMBER | Never import `ag-grid-enterprise` |
| App | Appsmith (3-month) | Apache-2.0 | GREEN | |
| App | Blueprint (optional look) | Apache-2.0 | GREEN | |
| Standards | `prov` Python lib, W3C PROV-O | MIT / W3C document license | GREEN | |

## 2. Red list: do not pick (with reason)

| Component | License | Why red |
|---|---|---|
| Metabase | AGPL-3.0 core (+ commercial) | Network-copyleft; embedding triggers source obligations |
| Grafana | AGPL-3.0 | Same |
| ToolJet, Teable | AGPL-3.0 | Same |
| Twenty | AGPL-3.0 + enterprise-gated files | Same, plus mixed |
| taut-sq / zhusihan-python OpenFoundry, Shamdon OpenFoundry | AGPL-3.0 | Same; also no adoption |
| u485349-coder/OpenFoundry | none | No license = no right to use |
| FalkorDB | SSPL or AGPL | SSPL is not OSI-approved, service-source clause |
| Memgraph | BSL 1.1 | Production-use limits until change date |
| lakeFS | BSL 1.1 | Same |
| Airbyte, Soda Core, dbt Fusion | ELv2 | Managed-service and key-circumvention limits; not OSI |
| Neo4j Community | GPL-3.0, no RBAC | Copyleft and no role-based access |
| Neo4j MCP server | GPL notice | Same |
| Budibase | GPL-3.0 overall | Copyleft |
| NocoDB | Sustainable Use License | Source-available, not OSI |
| Directus | MSCL-1.0-GPL | "Competing Use" clause bites a vendor shipping it to an agency |
| Open WebUI | Custom, branding-preserving | Cannot embed or rebrand |
| Hasura v3 | Tooling proprietary | Closed pieces |
| Marker / Surya | Apache code, restricted weights (OpenRAIL-M-style) | Weights carry use limits |
| MinerU | Custom (Apache + thresholds) | Odd terms; counsel read |
| WrenAI | Multi-path; AGPL reserved for some modules | Relicensing watch, 3-month only after review |
| Chainlit, Vanna, Amundsen, Oso, agent-inbox, Official Postgres/SQLite MCP, Kuzu, Gel/EdgeDB | Various, **archived or wound down** | Unmaintained; no security patches |
| Tremor, nano-graphrag | Permissive but **stale** | Maintenance risk |

## 3. Rules for the build

1. One `LICENSES.md` in the repo generated from `pip-licenses` and `license-checker` output at the end of the day; fail the build on AGPL/GPL/SSPL/BSL/ELv2/unknown.
2. Source-available is not open source: say "open-source" in the pitch only for OSI-approved components.
3. Copyleft in a *network service* (AGPL, SSPL) matters even when run internally in the demo, because the pilot hand-off is what government counsel reads.
4. Pre-trained weights carry their own license, separate from code (Docling models, Marker/Surya, any embedder). List them.

## Open questions

- Has anyone read the actual LICENSE text for Docling model weights, Next.js and MapLibre? Not done in this vault.
- Does the hackathon supply a Grok key under event terms that differ from standard xAI API terms?
- Is PostGIS needed at all (could DuckDB spatial or plain lat/lon suffice and drop the GPL-2.0 question)?
