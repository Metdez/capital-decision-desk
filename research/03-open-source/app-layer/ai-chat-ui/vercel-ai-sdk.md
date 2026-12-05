---
title: Vercel AI SDK (UI + core) repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/vercel/ai]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# Vercel AI SDK (UI + core)

**Verdict: USE (agent plumbing + hooks)** (fit 5/5)

| Field | Value |
|---|---|
| Repo | [vercel/ai](https://github.com/vercel/ai) |
| Stars | 28,387 (GitHub API, 2026-12-05) |
| Licence | Apache-2.0 (LICENSE verified; GitHub reports NOASSERTION) |
| Last push | 2026-12-04 |
| Language | TypeScript |
| Licence flag | none (permissive) |
| Palantir analogue | Streaming chat hooks (useChat), tool calling, structured output; has a tool-approval flow |

## What it is

Provider-agnostic TypeScript toolkit; `useChat` hook, streaming tool calls, and in AI SDK 7 a `toolApproval` configuration producing `tool-approval-request` parts the UI answers with approve/deny (source: developersdigest.tech article, https://www.developersdigest.tech/blog/human-in-the-loop-patterns-for-agents, read via search excerpt only). Works with any model including xAI Grok through a provider package (unverified).

## Risks and caveats

Approval API has changed (needsApproval deprecated in v7 per that article), so pin versions.

Stars, licence, push date and archived status were read with `gh api repos/vercel/ai` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
