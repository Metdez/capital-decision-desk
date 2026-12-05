---
title: Mastra (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/mastra-ai/mastra, https://mastra.ai/models/providers/xai, https://github.com/mastra-ai/mastra/blob/main/LICENSE.md]
related: [../xai-grok.md, ../comparison.md]
updated: 2026-12-05
---

# Mastra (TypeScript)

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [mastra-ai/mastra](https://github.com/mastra-ai/mastra) |
| Stars / license | 30,019 / NOASSERTION (custom: see below) |
| Last push / language | 2026-12-05 / TypeScript |

**License flag.** LICENSE.md says portions under any `ee/` directory (auth, agent-builder, editor) are under the Mastra Enterprise Edition License (not OSI); the rest is the base license (Apache-2.0 per my memory, unverified in this pass). Avoid `ee/` features.

**What it is.** TS agent framework: agents, workflows with suspend/resume, memory, evals, built-in Studio UI, MCP support.

**Grok support: YES (verified).** Model router ids `xai/grok-4.7`, `xai/grok-4.6`, `xai/grok-4.5`, `xai/grok-4.3`, `xai/grok-4.20-*` ([Mastra xAI page](https://mastra.ai/models/providers/xai)).

**Fit.** Good if the team builds a Next.js UI and wants one language. Our extraction stack (Docling, LangExtract, DuckDB) is Python-first, so a TS agent adds an IPC boundary.

**Verdict.** Credible if the team is TypeScript-only; otherwise not first choice.

## Open questions
- Workflow suspend/resume approval API maturity (not read).
- Confirm the base license text.
