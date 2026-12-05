---
title: assistant-ui repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/assistant-ui/assistant-ui]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# assistant-ui

**Verdict: USE (AI side panel)** (fit 5/5)

| Field | Value |
|---|---|
| Repo | [assistant-ui/assistant-ui](https://github.com/assistant-ui/assistant-ui) |
| Stars | 13,549 (GitHub API, 2026-12-05) |
| Licence | MIT |
| Last push | 2026-12-05 |
| Language | TypeScript |
| Licence flag | none (permissive) |
| Palantir analogue | AIP chat panel: composable React chat primitives with tool-call rendering |

## What it is

Headless React primitives for chat (thread, composer, tool-call UIs) that plug into Vercel AI SDK, LangGraph and others (unverified list). Tool UI components make approval cards straightforward.

## Risks and caveats

Younger project; check release cadence and breaking changes.

Stars, licence, push date and archived status were read with `gh api repos/assistant-ui/assistant-ui` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
