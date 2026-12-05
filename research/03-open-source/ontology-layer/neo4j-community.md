---
title: "Repo eval: Neo4j Community Edition"
type: repo-eval
domain: platform
confidence: HIGH
sources: [https://github.com/neo4j/neo4j, https://github.com/neo4j-contrib/mcp-neo4j, https://github.com/neo4j/mcp, https://shortlisted.tools/products/neo4j, https://flur.ee/blog/neo4j-limitations]
related: [comparison.md, memgraph-falkordb.md, graphiti.md]
updated: 2026-12-05
---

# Neo4j Community Edition

**Verified via `gh api` 2026-12-05:** neo4j/neo4j 17,535 stars, **GPL-3.0**, pushed 2026-11-23, Java. `neo4j-contrib/mcp-neo4j` 994 stars, MIT, pushed 2026-09-09, Python. `neo4j/mcp` (official Go server) 310 stars, GitHub shows "NOASSERTION" (license file `LICENSE.txt`, not read).

## Fit
- Most mature property-graph DB, best tooling and the most LLM training exposure for Cypher. Official and community MCP servers exist.
- **Community Edition limits** (third-party sources): single user database, no role-based access control, no online backup, no clustering, no key/type constraints. RBAC is Enterprise (commercial, not open source).
- GPL-3.0: network use does not trigger copyleft, but distributing it inside a product does (third-party reading, not legal advice). Flag for government procurement.
- No Actions, no typed object layer, no built-in audit. Default backend for Graphiti.

## Verdict
Fine as a graph engine behind Graphiti. Not the ontology layer itself, and the missing RBAC conflicts with the "human sign-off, auditability, privacy" rubric unless the app enforces it. Prefer Postgres (+ optional AGE).

## Open questions
- Licence terms of `neo4j/mcp` (NOASSERTION): read LICENSE.txt before depending on it.
