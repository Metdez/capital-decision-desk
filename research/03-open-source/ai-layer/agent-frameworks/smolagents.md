---
title: smolagents (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/huggingface/smolagents, https://huggingface.co/docs/smolagents/v1.22.0/examples/using_different_models]
related: [../xai-grok.md, ../comparison.md]
updated: 2026-12-05
---

# smolagents

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [huggingface/smolagents](https://github.com/huggingface/smolagents) |
| Stars / license | 30,673 / Apache-2.0 |
| Last push / language | 2026-12-05 / Python |

**What it is.** Minimal agent library whose headline mode is agents that write and run Python code (CodeAgent).

**Grok support: YES via LiteLLM (verified).** Official docs have a "Using xAI's Grok Models" section using `LiteLLMModel(model_id="xai/grok-4", stop=REMOVE_PARAMETER)`; examples use old ids ([docs](https://huggingface.co/docs/smolagents/v1.22.0/examples/using_different_models)). `OpenAIServerModel(api_base=...)` also works for OpenAI-compatible endpoints.

**Fit.** Code-writing agents executing against government data need a sandbox (E2B, Docker) which is extra work and a procurement question. No approval primitive.

**Verdict.** Skip for this project; nice for an analyst-sandbox demo only.

## Open questions
- Sandbox options current status (not checked).
