---
title: Helix Foundry repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/HelixDB/helix-foundry]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# Helix Foundry

**Verdict: STUDY and possibly run** (fit 4/5)

| Field | Value |
|---|---|
| Repo | [HelixDB/helix-foundry](https://github.com/HelixDB/helix-foundry) |
| Stars | 2,350 (GitHub API, 2026-12-05) |
| Licence | Apache-2.0 |
| Last push | 2026-12-04 |
| Language | Go |
| Licence flag | none (permissive) |
| Palantir analogue | Closest working 'ontology explorer': agent drafts ontology from DBs/docs, graph Explorer with provenance, cited Q&A |

## What it is

README (read via Tavily extract): connects databases/tools/documents, agent drafts an ontology, loads into HelixDB graph, Explorer shows an entity's properties and relationships, answers trace back to source rows. Runs locally with Docker and any model incl. Ollama. Apache-2.0 including HelixDB. Explicitly does NOT write back to sources (no Actions).

## Risks and caveats

No governed Actions/approval; HelixDB is young (unverified maturity). Possible to borrow its Explorer layout.

Stars, licence, push date and archived status were read with `gh api repos/HelixDB/helix-foundry` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
