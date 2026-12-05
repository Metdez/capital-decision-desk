---
title: "Repo eval: Kuzu, LadybugDB, RyuGraph (embedded graph DB lineage)"
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/kuzudb/kuzu, https://github.com/LadybugDB/ladybug, https://github.com/Predictable-Labs/ryugraph, https://szarnyasg.org/posts/kuzu-forks, https://ladybugdb.com/what-is-kuzudb]
related: [comparison.md, graphiti.md, cognee.md]
updated: 2026-12-05
---

# Kuzu (archived) and its forks

| Repo | Stars | License | Last push | Status |
|---|---|---|---|---|
| kuzudb/kuzu | 4,021 | MIT | 2025-10-10 | **Archived.** Apple agreed to acquire Kuzu Inc. in Oct 2025; final release 0.11.3 (per third-party reports, e.g. WhichDB, ArcadeDB blog; not independently confirmed from Apple). |
| LadybugDB/ladybug | 1,993 | MIT | 2026-12-04 | Active fork (C++); markets MCP server and OpenAPI; community-run, young (npm package from March 2026, `0.x` per a third-party issue). |
| Predictable-Labs/ryugraph | 149 | MIT (Kuzu Inc. + Predictable Labs copyright) | 2026-01-20 | Fork, vector + FTS focus; low activity. |
| Kineviz/bighorn | not checked | not checked | | Another fork, per Szarnyas survey. |

## Fit
Embedded, in-process (DuckDB-style) Cypher graph DB: zero-ops, one file. No Actions, no audit, loose typing (node/rel tables do have declared property schemas, which is a plus). Python/Node bindings. Graphiti and Cognee used Kuzu as an embedded backend; check each project's current support after the archive.

## Verdict
Do **not** pick the archived original. LadybugDB is the only fork with momentum, but "fork of a dead project with no corporate backing" is a weak sell to a government judge. Fine for a throwaway hackathon graph; avoid for a 3-month plan.

## Open questions
- Longevity and funding of LadybugDB; which fork Graphiti/Cognee officially support now.
