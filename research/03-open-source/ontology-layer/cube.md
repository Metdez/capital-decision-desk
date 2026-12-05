---
title: "Repo eval: Cube Core"
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/cube-js/cube, https://cube.dev/articles/semantic-layer-for-ai-agents-2026, https://anfra.ai/blog/open-source-semantic-layers]
related: [comparison.md, wrenai.md, metricflow-and-malloy.md, nvidia-auto-ontology.md]
updated: 2026-12-05
---

# Cube Core

**Verified via `gh api` 2026-12-05:** 21,340 stars, repo LICENSE says Apache-2.0 by default with some MIT packages (GitHub shows NOASSERTION), pushed 2026-12-05, Rust/TypeScript.

## Fit
- Headless **semantic layer**: measures, dimensions, joins, access rules defined in YAML/JS, served via SQL (Postgres-compatible wire), REST, GraphQL, and an MCP server. Row-level security applied at query compile time.
- It models **metrics and analytical joins, not editable objects**. No Actions, no writeback, no audit of edits.
- Postgres supported (also DuckDB per ecosystem; unverified here).
- Caveat: a third-party review (anfra.ai, a competitor) reports the fuller MCP toolset (editing/publishing data model) is on paid plans; test Core's MCP before depending on it.
- Dev mode (`CUBEJS_DEV_MODE=true`) disables auth, per Cube's README. Do not demo it that way with real data.
- Setup: Docker one-liner; model YAML for ~10 measures in an hour.

## Verdict
Good for the "capital-need-per-school / backlog-by-district" **metrics and chart API** behind agent answers. Optional for 1 day (SQL views do the same); a good 3-month component. Not an ontology.

## Open questions
- Which MCP tools ship in Core versus Cloud?
