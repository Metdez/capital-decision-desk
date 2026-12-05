---
title: LibreChat repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/danny-avila/LibreChat]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# LibreChat

**Verdict: OPTIONAL as stand-alone** (fit 3/5)

| Field | Value |
|---|---|
| Repo | [danny-avila/LibreChat](https://github.com/danny-avila/LibreChat) |
| Stars | 47,859 (GitHub API, 2026-12-05) |
| Licence | MIT |
| Last push | 2026-12-05 |
| Language | TypeScript |
| Licence flag | none (permissive) |
| Palantir analogue | Multi-provider chat app with agents, MCP, artifacts |

## What it is

MIT multi-model chat with agent and MCP support (unverified). Stand-alone app, not a library.

## Risks and caveats

Embedding it in a Palantir-like shell means iframe-ing.

Stars, licence, push date and archived status were read with `gh api repos/danny-avila/LibreChat` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
