---
title: "Repo eval: TypeDB"
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/typedb/typedb, https://github.com/typedb/typedb-mcp, https://linkml.io]
related: [comparison.md, linkml.md, recommendation.md, terminusdb.md]
updated: 2026-12-05
---

# TypeDB

**Verified via `gh api` 2026-12-05:** 4,540 stars, **MPL-2.0** (file-level copyleft, weak; generally acceptable), last push 2026-12-04, Rust (3.x rewrite; latest tag 3.16.0-rc0 on 2026-12-02). `typedb/typedb-mcp`: 13 stars, Apache-2.0, Python, pushed 2026-11-23.

## Fit
| Criterion | Assessment |
|---|---|
| Objects + Links + Actions | Types yes: entities (objects), relations with named roles (links, n-ary, relations can own attributes and play roles), attributes (properties), inheritance and interfaces, `@key`/`@unique` constraints. TypeDB 3.0 adds Functions (reusable subqueries) for derived logic. **No Actions concept**: writes are TypeQL transactions you wrap yourself. |
| Schema typing and codegen | Strong schema enforced at write time. LinkML has a `gen-typedb` generator (per LinkML docs), so a LinkML schema can emit TypeQL. Language drivers (Python, Rust, Java, Node etc., unverified list). |
| Postgres/DuckDB/SQLite | No. Separate database server; data must be loaded into it. |
| Audit/edit history | None built in. Add your own event log (see [patterns.md](patterns.md)). |
| MCP / agents | Official `typedb-mcp` repo exists (small, young). Typed schema is good LLM grounding. |
| Setup | 1 day: feasible but a new query language (TypeQL) plus separate loader is a real tax. 3 months: attractive if inference and polymorphic queries become central. |
| Maturity | Long-running company (Vaticle/TypeDB), 3.x is a ground-up rewrite so ecosystem docs may mix 2.x and 3.x. Community Edition vs Cloud/Enterprise feature split not verified. |

## Verdict
Best-typed open graph database for an ontology purist. Too much friction for a one-day build against CSV data; consider for a 3-month build only if graph reasoning is a core requirement. See [recommendation.md](recommendation.md).

## Open questions
- Which features (clustering, HA, auth) are Enterprise-only in 3.x?
- Maturity of the 3.x Python/Node drivers and Studio.
