---
title: "03-open-source / ontology-layer (hub)"
type: hub
domain: platform
confidence: MEDIUM
sources: [https://github.com/objectstack-ai/framework, https://github.com/PostgREST/postgrest, https://github.com/linkml/linkml]
related: [../README.md, ../../02-palantir/README.md, ../../CONVENTIONS.md]
updated: 2026-12-05
---

# Ontology / knowledge-graph / semantic layer

Open-source equivalents of Palantir's Ontology: typed Object types, Properties, Link types, Actions (validation, writeback, edit history), Object sets, generated SDKs. Research done 2026-12-05. Star, license and push data were read from GitHub with `gh api` the same day. Capabilities come from READMEs and docs; nothing was run hands-on.

**Bottom line:** no mature open-source project does all of it. Build the ontology on Postgres with the patterns in [patterns.md](patterns.md), use a generated typed API, and keep ObjectStack as a spike-first alternative. See [recommendation.md](recommendation.md).

## Synthesis
| File | What it holds |
|---|---|
| [recommendation.md](recommendation.md) | Top pick and runner-up for 1-day and 3-month builds, and what to avoid |
| [comparison.md](comparison.md) | Matrix of all candidates, capabilities, license flags, setup effort |
| [patterns.md](patterns.md) | Objects, Links, Actions, edit history on plain Postgres (SQL sketch, untested) |

## Foundry-like projects
| File | What it holds |
|---|---|
| [objectstack-framework.md](objectstack-framework.md) | Apache-2.0 "ontology is the software" runtime: objects, actions, approvals, audit, MCP |
| [helix-foundry.md](helix-foundry.md) | HelixDB's read-side ontology builder with provenance; no actions |
| [nvidia-auto-ontology.md](nvidia-auto-ontology.md) | NVIDIA semantic layer drafted from schemas, served over MCP |
| [foundry-ontology-open.md](foundry-ontology-open.md) | Small Python mirror of Foundry types, actions, audit, MCP; copy source |
| [palantir-osdk-and-emulators.md](palantir-osdk-and-emulators.md) | Palantir's client SDKs and the "OpenFoundry" lookalike repos |

## Graph and typed databases
| File | What it holds |
|---|---|
| [typedb.md](typedb.md) | Strongest type system, MPL-2.0, no actions |
| [terminusdb.md](terminusdb.md) | Git-like versioned document graph, Apache-2.0 |
| [apache-age.md](apache-age.md) | Graph extension inside Postgres |
| [neo4j-community.md](neo4j-community.md) | GPL-3.0, no RBAC in Community |
| [memgraph-falkordb.md](memgraph-falkordb.md) | BSL and SSPL/AGPL license flags |
| [kuzu-ladybugdb-ryugraph.md](kuzu-ladybugdb-ryugraph.md) | Archived Kuzu and its forks |
| [gel-edgedb.md](gel-edgedb.md) | Great design, wound down Dec 2025 |

## Schema, standards, semantic layers, memory, API
| File | What it holds |
|---|---|
| [linkml.md](linkml.md) | YAML schema to Pydantic, JSON Schema, SHACL, TypeDB and more |
| [rdf-owl-shacl-stack.md](rdf-owl-shacl-stack.md) | Jena, Oxigraph, RDFLib, pySHACL, Ontop, Protege |
| [cube.md](cube.md) | Cube Core headless metrics layer |
| [wrenai.md](wrenai.md) | WrenAI GenBI semantic layer, multi-path license |
| [metricflow-and-malloy.md](metricflow-and-malloy.md) | dbt MetricFlow and Malloy Publisher |
| [graphiti.md](graphiti.md) | Temporal knowledge graph for agents |
| [cognee.md](cognee.md) | Agent memory platform |
| [postgres-typed-api-layer.md](postgres-typed-api-layer.md) | PostgREST, Supabase, Hasura, PostGraphile, ZenStack as the cheap Ontology SDK |
| [app-platforms-license-flags.md](app-platforms-license-flags.md) | Twenty, Directus, NocoDB license traps |

## Open questions
- Hands-on verification of ObjectStack, Helix Foundry and the patterns.md SQL is outstanding.
- Candidates not individually evaluated: ArcadeDB (Apache-2.0, multi-model), OntoBricks (Databricks Labs, license NOASSERTION), EvoOntology, iblai/ontology (MIT, 17 stars, vendor), OpenMetadata/DataHub/Apache Atlas (metadata catalogs, not ontologies).
