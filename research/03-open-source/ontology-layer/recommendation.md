---
title: "Ontology layer: recommendation"
type: council
domain: platform
confidence: MEDIUM
sources: [comparison.md, patterns.md, https://github.com/objectstack-ai/framework, https://github.com/PostgREST/postgrest, https://github.com/linkml/linkml]
related: [README.md, comparison.md, patterns.md, objectstack-framework.md, postgres-typed-api-layer.md]
updated: 2026-12-05
---

# Recommendation

Judging weights from the brief: owner impact 30%, real data 25%, creativity and execution 25%, adoptable in government 20% (human sign-off, auditability, privacy, procurement). The ontology layer's job is to make Objects, Links and Actions with sign-off and audit visible and trustworthy.

**No open-source project I found delivers the whole Palantir Ontology (objects + links + validated actions + writeback + edit history + generated SDK + agent tools) out of the box and with maturity.** Closest are ObjectStack (young) and foundry-ontology-open (reference quality). Nothing was run hands-on during this research.

## 1-day build (today)
**Top pick: Postgres + the [patterns.md](patterns.md) schema (registry, `action_run`, `edit_log` triggers) + PostgREST or Supabase for the typed API, plus a thin MCP server.**
- Why: hours to working; Objects=tables, Links=FKs, Actions=functions with `proposed -> approved -> applied`, edit history by trigger. Agent role gets read plus `propose_action` only, which directly demonstrates human sign-off and auditability (20% criterion). Lowest-risk, procurable license set (Postgres, MIT, Apache).
- Load the CSVs from `../../Grokathon-main/data/` into typed tables; add `provenance` (PUBLIC, DERIVED, SIMULATED) per table or row.
- Caveat: the SQL in patterns.md is untested; budget an hour to smoke-test it.

**Runner-up: [ObjectStack](objectstack-framework.md)** after a strict 30-minute spike. If `npm create objectstack` plus Postgres works and audit records show field-level before/after, take it: you get objects, actions, approvals, audit, MCP and a Console UI for free, and "agent proposes, human approves" is built in. Abort at 30 minutes if it fights you. Risk: 112 stars, under a year old, own metadata dialect.

Optional garnish if time remains: [Helix Foundry](helix-foundry.md) for a provenance-rich graph explorer (read-only), or Malloy Publisher/Cube for governed metrics. Skip graph databases entirely today.

## 3-month build
**Top pick: Postgres as system of record + LinkML (or Pydantic) as schema source + custom Actions/audit service + generated SDKs + optional Apache AGE for graph queries + Cube Core for metrics.**
- Why: every component is permissively licensed and boring, Postgres is the easiest thing to get approved by a state IT shop, and you control the Action semantics (the actual differentiator). LinkML buys generated Pydantic/JSON Schema/SHACL/docs from one file and a bridge to government interchange formats (see `../../04-domain/README.md`). Add Graphiti only for unstructured documents (inspection narratives, minutes).
- Verify LinkML's Postgres story first (its Postgres DDL generator showed 0% coverage on its own dashboard; route via SQLAlchemy/Alembic or hand DDL).

**Runner-up: TypeDB** (MPL-2.0) if inference and polymorphic graph queries become the core product, or **TerminusDB** (Apache-2.0) if branch-and-merge "what-if" scenarios with full history are the pitch. Both require loading data into a second database and a new query language; neither has Actions, so you still build the action service.

## What not to use
Gel (wound down), Kuzu (archived), FalkorDB (SSPL/AGPL), Memgraph (BSL), Neo4j CE (GPL, no RBAC), Twenty/Directus/NocoDB (license traps), Hasura v3 (tooling proprietary), Cognee as ontology (memory tool, Postgres graph mode is demo-only), u485349-coder/OpenFoundry (no license, marketing).

## Open questions
- Validate patterns.md SQL and ObjectStack in a real spike before the team commits.
- Do judges value an RDF/OWL export enough to spend time on SHACL generation?
- Hosted Supabase vs self-hosted Postgres for state data.
