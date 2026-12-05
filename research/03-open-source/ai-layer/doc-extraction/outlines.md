---
title: Outlines (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/dottxt-ai/outlines]
related: [../xai-grok.md, ../comparison.md, instructor.md]
updated: 2026-12-05
---

# Outlines

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [dottxt-ai/outlines](https://github.com/dottxt-ai/outlines) |
| Stars / license | 16,037 / Apache-2.0 |
| Last push / language | 2026-12-01 / Python |

**What it is.** Constrained decoding (grammar/regex/JSON schema) for models you run locally or via supported servers (from memory, unverified this pass). Its value is guaranteeing schema validity at the token level, which a hosted API already gives via xAI strict structured outputs.

**Verdict.** Skip: only pays off with self-hosted open-weight models.

## Open questions
- Whether it supports remote OpenAI-compatible APIs as a thin wrapper (irrelevant to the pick).
