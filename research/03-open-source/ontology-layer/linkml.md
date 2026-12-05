---
title: "Repo eval: LinkML"
type: repo-eval
domain: platform
confidence: HIGH
sources: [https://github.com/linkml/linkml, https://linkml.io, https://linkml.io/linkml/generators/dashboard.html, https://linkml.io/linkml/cli/generate.html]
related: [comparison.md, patterns.md, recommendation.md, typedb.md, rdf-owl-shacl-stack.md]
updated: 2026-12-05
---

# LinkML

**Verified via `gh api` 2026-12-05:** 728 stars, Apache-2.0, last push 2026-12-05, Python.

## What it is
A YAML schema language for classes (Object types), slots (Properties, with ranges, patterns, required/multivalued, enums), and references between classes (Link types), with one-to-many generators. Per linkml.io it emits JSON Schema, GraphQL, Protobuf, OWL, ShEx, SHACL, RDF, JSON-LD context, Python dataclasses, **Pydantic**, TypeScript, Java, Rust, SQL DDL, SQLAlchemy, **TypeDB**, TerminusDB, docs and ER diagrams.

## Fit
| Criterion | Assessment |
|---|---|
| Objects + Links | Yes (classes, slots with class ranges). |
| Actions | **No.** Schema and validation only. |
| Typing and codegen | Excellent. The point of the tool. |
| Postgres | Weak spot: the official generator dashboard lists Postgres DDL at **0%** feature coverage versus SQLite DDL 20%, SQLAlchemy and Pydantic about 47% (as of the dashboard fetched 2026-12-05). Use `gen-sqla`/SQLAlchemy then Alembic, or hand-write DDL and use LinkML for Pydantic/JSON Schema/SHACL. |
| Audit | No. |
| MCP | None native; Pydantic/JSON Schema output feeds MCP tool schemas directly. |
| Maturity | Mature in biomedical/biodiversity (NCBO, Monarch); generalist adoption is thinner, docs lean academic. |

## Verdict
Strong candidate for the **schema source of truth** in a 3-month build: one YAML file generates the Pydantic models for the API and MCP tool schemas, JSON Schema for UI forms, SHACL for RDF export, docs for the vault. For 1 day, skip it unless someone already knows it; plain Pydantic is the lighter path. Pairs with the domain-standards work in `../../04-domain/README.md`.

## Open questions
- Does the `gen-sqla` + Alembic route produce usable Postgres foreign keys from LinkML class ranges? Not tested.
- Where do Actions live? They would be a custom annotation convention.
