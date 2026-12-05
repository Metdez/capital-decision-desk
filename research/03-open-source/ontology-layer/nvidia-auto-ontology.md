---
title: "Repo eval: NVIDIA Auto Ontology"
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/NVIDIA/auto-ontology, https://deepwiki.com/NVIDIA/auto-ontology/4.3-mcp-server-and-agent-skills, https://ibl.ai/blog/palantir-ontology-alternative-self-hosted]
related: [comparison.md, recommendation.md, wrenai.md, cube.md]
updated: 2026-12-05
---

# NVIDIA Auto Ontology (NVIDIA/auto-ontology)

**Verified via `gh api` 2026-12-05:** 19,299 stars, Apache-2.0, last push 2026-12-04, Python, created 2026-04-27. (A third-party blog dated 14 Nov 2026 listed 12,743 stars; star count is climbing fast and may include hype.)

## What it is
A library that **drafts an ontology from existing context** (schemas, metadata, query history) over relational data, reconciles definitions across systems, and serves it to agents over MCP, CLI and API, returning SQL and steps with every answer. README claims #1 on BEAVER and BIRD-Interact text-to-SQL leaderboards (not verified). Quickstart: Docker Compose with Postgres, web app, backend, ingestion service; needs an NVIDIA API key (`nvapi-...`) by default.

## Fit
| Criterion | Assessment |
|---|---|
| Objects + Links | Semantic terms, entities, relationships over existing tables. Read-side. |
| Actions / writeback | None found. A competitor's blog says it lacks "named write operations" and an audit trail (competitor claim, treat with caution). |
| Schema typing / codegen | Not a codegen tool. |
| Postgres | Yes, sample uses Postgres. |
| MCP | Yes, first-class. |
| Setup | Heavy-ish: several containers plus an LLM key. Half a day to get a demo; ontology quality needs expert review (README says so itself). |

## Verdict
Strong for the "AI agent asks a business question and gets a governed, explained SQL answer" layer. Does not replace Objects/Actions. Consider as the semantic read layer if the team wants a text-to-SQL story. Corporate backing (NVIDIA) helps procurement narrative; key dependency on NVIDIA endpoints (can swap model providers per `.env`, unverified).

## Open questions
- Can it run fully offline or with Claude/Grok as the model instead of NVIDIA endpoints?
- Does it ingest Foundry-style link types or only inferred joins?
