---
title: "Ontology layer: comparison matrix"
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/objectstack-ai/framework, https://github.com/HelixDB/helix-foundry, https://github.com/NVIDIA/auto-ontology, https://github.com/typedb/typedb, https://github.com/terminusdb/terminusdb, https://github.com/apache/age, https://github.com/linkml/linkml, https://github.com/PostgREST/postgrest]
related: [README.md, recommendation.md, patterns.md]
updated: 2026-12-05
---

# Comparison matrix

Stars, license, last-push read with `gh api` on 2026-12-05. Capability cells come from READMEs and docs, **not from running the tools** (nothing here was hands-on tested). Y = yes, P = partial, N = no, ? = not verified.

## Ontology capabilities
| Candidate | Stars | License | Last push | Objects+Links | Actions (validate, writeback) | Typed schema / codegen | Runs on Postgres/SQLite/DuckDB | Audit / edit history | MCP / agent |
|---|---|---|---|---|---|---|---|---|---|
| [ObjectStack](objectstack-framework.md) | 112 | Apache-2.0 (+MIT ui) | 2026-12-05 | Y | Y (permission-checked, approvals) | Y (typed metadata, SDK) | Y Postgres, SQLite | Y claimed, depth ? | Y built in |
| [Helix Foundry](helix-foundry.md) | 2,350 | Apache-2.0 | 2026-12-04 | Y (drafted) | **N** (never writes) | P | Reads Postgres; stores in HelixDB | Provenance Y, edits N | Y |
| [NVIDIA Auto Ontology](nvidia-auto-ontology.md) | 19,299 | Apache-2.0 | 2026-12-04 | P (semantic terms) | N | N | Y Postgres | N | Y |
| [foundry-ontology-open](foundry-ontology-open.md) | 123 | MIT | 2026-11-29 | Y | Y (validated actions) | P (Python classes, OWL/SHACL export) | SQLite | P (in-process log) | Y |
| [TypeDB](typedb.md) | 4,540 | **MPL-2.0** | 2026-12-04 | Y (strong) | N | Y (LinkML gen-typedb) | N | N | P (young MCP) |
| [TerminusDB](terminusdb.md) | 3,502 | Apache-2.0 | 2026-12-05 | Y (docs graph) | N | Y (LinkML gen-terminusdb) | N | **Y (git-like)** | ? |
| [Apache AGE](apache-age.md) | 4,963 | Apache-2.0 | 2026-11-23 | Y (graph) | N | N | **Y in Postgres** | N | ? |
| [Neo4j CE](neo4j-community.md) | 17,535 | **GPL-3.0** | 2026-11-23 | Y | N | N | N | N | Y (3rd-party+official) |
| [Memgraph](memgraph-falkordb.md) | 4,689 | **BSL 1.1** | 2026-12-05 | Y | N | N | N | N | Y |
| [FalkorDB](memgraph-falkordb.md) | 10,584 | **SSPL or AGPL** | 2026-12-05 | Y | N | N | N | N | Y |
| [Kuzu (archived)](kuzu-ladybugdb-ryugraph.md) | 4,021 | MIT | 2025-10-10 | Y | N | P | embedded | N | N |
| [LadybugDB](kuzu-ladybugdb-ryugraph.md) | 1,993 | MIT | 2026-12-04 | Y | N | P | embedded | N | Y (claimed) |
| [Gel (EdgeDB)](gel-edgedb.md) | 14,188 | Apache-2.0 | 2025-12-24 | Y | P | Y | Y Postgres | P | N; **wound down** |
| [LinkML](linkml.md) | 728 | Apache-2.0 | 2026-12-05 | Y (schema) | N | **Y (30+ generators)** | P (Postgres DDL gen weak) | N | N native |
| [Jena/Fuseki](rdf-owl-shacl-stack.md) | 1,519 | Apache-2.0 | 2026-12-04 | Y (RDF/OWL) | N | P | N | N | N |
| [Oxigraph](rdf-owl-shacl-stack.md) | 2,087 | Apache-2.0 | 2026-12-04 | Y | N | N | N | N | N |
| [Ontop](rdf-owl-shacl-stack.md) | 1,053 | Apache-2.0 | 2026-11-10 | Y (virtual) | N | P | **Y over SQL** | N | N |
| [pySHACL](rdf-owl-shacl-stack.md) | 382 | Apache-2.0 | 2026-10-28 | N | P (validation only) | N | n/a | N | N |
| [Graphiti](graphiti.md) | 33,323 | Apache-2.0 | 2026-12-04 | Y (Pydantic types) | N | P | N (Neo4j/Falkor/Neptune) | **Y temporal** | Y (no auth) |
| [Cognee](cognee.md) | 33,853 | Apache-2.0 | 2026-12-04 | P | N | P | Postgres = demo only | N | Y |
| [PostgREST + Postgres](postgres-typed-api-layer.md) | 27,774 | MIT | 2026-12-05 | Y | Y (RPC functions) | Y (OpenAPI) | **Y native** | DIY triggers | wrap yourself |
| [Supabase](postgres-typed-api-layer.md) | 115,874 | Apache-2.0 | 2026-12-05 | Y | Y (functions) | Y (gen types) | **Y native** | DIY | Y (supabase-mcp) |
| [ZenStack](postgres-typed-api-layer.md) | 2,969 | MIT | 2026-12-05 | Y | P | Y | Y | DIY | ? |
| [Hasura v2/v3](postgres-typed-api-layer.md) | 32,123 | Apache-2.0 (v3 tooling proprietary) | 2026-12-03 | Y | Y (actions/events) | Y | Y | DIY | ? |

## Semantic / metrics layers (read-side, no objects or actions)
| Candidate | Stars | License | Last push | Role | MCP | Note |
|---|---|---|---|---|---|---|
| [Cube Core](cube.md) | 21,340 | Apache-2.0 (+MIT parts) | 2026-12-05 | Metrics API (SQL, REST, GraphQL) | Y, fuller toolset reportedly paid | Dev mode disables auth |
| [WrenAI](wrenai.md) | 18,477 | Multi-path (Apache-2.0 now; AGPL reserved) | 2026-12-04 | GenBI semantic layer | Y | Relicensing watch |
| [MetricFlow](metricflow-and-malloy.md) | 1,909 | Apache-2.0 | 2026-12-02 | Metrics YAML | dbt-mcp semantic tools need dbt platform APIs | Needs dbt |
| [Malloy](metricflow-and-malloy.md) | 2,633 | MIT | 2026-12-05 | Modeling language + Publisher | Y (Publisher) | DuckDB friendly |

## Setup effort (my estimate, unverified by hands-on)
| Option | 1-day hackathon | 3-month product |
|---|---|---|
| Postgres + patterns + PostgREST/Supabase | Hours to a working demo | Solid, boring |
| ObjectStack | Half a day if spike works | Risky until proven |
| foundry-ontology-open (fork) | Quick skeleton, SQLite | Rewrite needed |
| Helix Foundry | Quick for read-side demo | Depends on HelixDB maturity |
| TypeDB / TerminusDB | A day lost on query language and loader | Viable if reasoning/versioning is core |
| Graph DBs (Neo4j/Memgraph/Falkor) | Not needed | License or RBAC issues |
| RDF stack | Poor | Good as export/validation bridge |

## License flags (government adoption)
- **Avoid or review:** FalkorDB (SSPL/AGPL), Memgraph (BSL 1.1), Neo4j CE (GPL-3.0, no RBAC), Twenty (AGPL), Directus (MSCL), NocoDB (Sustainable Use), Hasura v3 tooling (proprietary), Cognee Postgres graph (demo only), WrenAI (AGPL reserved for future modules), TypeDB (MPL-2.0 is file-level weak copyleft, usually fine).
- **Clean:** Postgres stack, PostgREST (MIT), Supabase (Apache-2.0), AGE, LinkML, Jena, Oxigraph, RDFLib, TerminusDB, Graphiti, Auto Ontology, Helix Foundry, ObjectStack.

## Open questions
- Hands-on verification of ObjectStack and Helix Foundry setup times.
- Whether any evaluator will reward true RDF/OWL standards compliance vs a working workflow.
