---
title: "Repo eval: Gel (formerly EdgeDB)"
type: repo-eval
domain: platform
confidence: HIGH
sources: [https://github.com/geldata/gel, https://www.edgedb.com/blog/gel-joins-vercel, https://whichdb.com/edgedb-gel]
related: [comparison.md, recommendation.md]
updated: 2026-12-05
---

# Gel (EdgeDB)

**Verified via `gh api` 2026-12-05:** 14,188 stars, Apache-2.0, last push **2025-12-24**, Python/Rust. 

**Status: wound down.** Gel Data Inc. shut down and the team joined Vercel on 2025-12-02; Gel Cloud closed 2026-01-31; the code stays Apache-2.0 on GitHub (official blog: https://www.edgedb.com/blog/gel-joins-vercel). Last push is almost a year old.

## Fit (historically)
A very good object-relational model on top of Postgres: typed objects, links, computed properties, access policies, built-in migrations, codegen for TS/Python/Go/Rust, SQL interface. That is nearly exactly an "Ontology SDK on Postgres". But there is no maintainer.

## Verdict
**Do not adopt.** Steal ideas (link traversal syntax, access policies in schema, generated query builders). Community fork viability unknown.

## Open questions
- Is any community fork of Gel active? Not searched.
