---
title: "Repo eval: foundry-ontology-open (Python Foundry-style ontology)"
type: repo-eval
domain: platform
confidence: LOW
sources: [https://github.com/cloudbadal007/foundry-ontology-open]
related: [comparison.md, patterns.md, recommendation.md]
updated: 2026-12-05
---

# foundry-ontology-open (cloudbadal007)

**Verified via `gh api` 2026-12-05:** 123 stars, MIT, last push 2026-11-29, Python, created 2026-03-22. Single author, article-driven project.

## What it is
A small Python library that mirrors Foundry concepts: `ObjectType`, `Property`, `LinkType` (with cardinality), `ActionType` with validation rules, Functions, a SQLite `ObjectStore`, an `AuditLog`, an `ActionExecutor`, OWL/RDF and SHACL export, and an MCP server exposing `list_object_types`, `search_objects`, `get_object`, `get_linked_objects`, `execute_action`, `list_actions`, `describe_ontology`.

## Fit
Vocabulary match is exact (this is the closest 1:1 to the brief's Objects/Links/Actions). But it is a reference implementation: SQLite store, in-process audit log, one example scenario. Not verified: tests quality, concurrency, Postgres support, whether audit is persisted.

## Verdict
**Best read-and-copy source for [patterns.md](patterns.md)**, not a dependency to bet a product on. Useful to fork as a starting skeleton in a hackathon (MIT) and swap the store to Postgres.

## Open questions
- Does the audit log persist beyond process lifetime?
- Is the action validation expression language safe (no eval)? Needs code review before use.
