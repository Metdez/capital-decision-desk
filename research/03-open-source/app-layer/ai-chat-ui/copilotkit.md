---
title: CopilotKit repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/CopilotKit/CopilotKit]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# CopilotKit

**Verdict: USE (copilot with app-state access)** (fit 4/5)

| Field | Value |
|---|---|
| Repo | [CopilotKit/CopilotKit](https://github.com/CopilotKit/CopilotKit) |
| Stars | 39,143 (GitHub API, 2026-12-05) |
| Licence | MIT |
| Last push | 2026-12-04 |
| Language | TypeScript |
| Licence flag | none (permissive) |
| Palantir analogue | In-app copilot: agent can read app state, render UI, and ask human approval |

## What it is

React SDK with `useHumanInTheLoop`, generative UI render functions, and AG-UI protocol connectors to LangGraph/other agents (source: docs.copilotkit.ai/google-adk/human-in-the-loop excerpt). MIT.

## Risks and caveats

Opinionated runtime; more moving parts than AI SDK alone.

Stars, licence, push date and archived status were read with `gh api repos/CopilotKit/CopilotKit` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
