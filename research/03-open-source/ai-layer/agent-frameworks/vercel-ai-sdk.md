---
title: Vercel AI SDK (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/vercel/ai, https://ai-sdk.dev/providers/ai-sdk-providers/xai, https://docs.x.ai/docs/overview]
related: [../xai-grok.md, ../comparison.md]
updated: 2026-12-05
---

# Vercel AI SDK

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [vercel/ai](https://github.com/vercel/ai) |
| Stars / license | 28,387 / Apache-2.0 (gh reports NOASSERTION; LICENSE file text is Apache-2.0) |
| Last push / language | 2026-12-04 / TypeScript |

**What it is.** TS toolkit for LLM apps: `generateText`, `streamText`, tool calling, structured output (`generateObject`), React `useChat` UI hooks.

**Grok support: YES, first-party provider (verified).** `@ai-sdk/xai`, `xai("grok-4.7")`; xAI's own docs overview uses it as the lead example ([overview](https://docs.x.ai/docs/overview), [provider](https://ai-sdk.dev/providers/ai-sdk-providers/xai)).

**Fit.** Best streaming chat UI story for a TS front end (committee Q&A with citations). It is a toolkit, not a durable workflow engine; approvals are UI-driven (tool without `execute` = client-side confirmation) per my memory (unverified).

**Verdict.** Use for the front-end chat layer only if the UI is Next.js; pair with a Python agent service or Mastra.

## Open questions
- Tool-approval API names in current major version (not verified).
