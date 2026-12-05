---
title: HumanLayer (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/humanlayer/humanlayer, https://anlyon.com/compare/human-in-the-loop-approval-tools, http://pushary.com/vs/humanlayer]
related: [approval-ui-patterns.md, ../comparison.md]
updated: 2026-12-05
---

# HumanLayer

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [humanlayer/humanlayer](https://github.com/humanlayer/humanlayer) |
| Stars / license | 13,002 / Apache-2.0 |
| Last push / language | 2026-12-03 / TypeScript |

**Status: pivoted, approval SDK deprecated.** The `@require_approval()` / `human_as_tool` SDK (Slack, email approvals) was removed in September 2025; the company now sells a multi-session coding-agent workspace ([anlyon](https://anlyon.com/compare/human-in-the-loop-approval-tools), [pushary](http://pushary.com/vs/humanlayer), both competitors, so treat tone with care; consistent with gh description "get AI coding agents to solve hard problems").

**Verdict.** Do not use for approvals. Keep the idea (route approval to Slack/email) but implement via our own review page.

## Open questions
- Maintained OSS successor for multi-channel approvals not identified.
