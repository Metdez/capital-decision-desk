---
title: "Repo eval: Apache AGE (graph on Postgres)"
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/apache/age, https://age.apache.org/]
related: [comparison.md, patterns.md, recommendation.md]
updated: 2026-12-05
---

# Apache AGE

**Verified via `gh api` 2026-12-05:** 4,963 stars, Apache-2.0, last push 2026-11-23, C. Releases exist per Postgres version (PG15, PG17, PG18 tags seen; latest rc tags 2026-07 to 2026-09 for v1.8.0-rc0). Apache top-level project.

## Fit
- **Runs inside Postgres** as an extension: openCypher plus SQL in one query, multiple graphs, property indexes.
- Does not model Actions, typing is loose (labels and JSON-like properties, no enforced property schema). Typing and constraints still come from your relational tables.
- Audit: use Postgres triggers ([patterns.md](patterns.md)).
- MCP: none official found; any Postgres MCP server reaches it via SQL wrapping `cypher()` (unverified).
- Setup: needs a Postgres image with AGE installed (Docker image exists; managed Postgres hosts such as Supabase may not allow it, unverified).
- Maturity: stable, slower-moving; some Cypher features missing versus Neo4j (unverified detail).

## Verdict
Good **optional add-on** for multi-hop traversal ("which schools share a roof contractor") while keeping the system of record in plain Postgres. Not needed for a 1-day build; recursive CTEs cover 2-3 hop link traversals. Permissive license, good for government.

## Open questions
- Does AGE load fast enough from the hackathon CSVs? Not tested.
- PG version support matrix vs what Supabase local ships.
