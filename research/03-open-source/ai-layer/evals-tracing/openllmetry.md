---
title: OpenLLMetry (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/traceloop/openllmetry]
related: [../xai-grok.md, ../comparison.md, langfuse.md, phoenix.md]
updated: 2026-12-05
---

# OpenLLMetry (Traceloop)

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [traceloop/openllmetry](https://github.com/traceloop/openllmetry) |
| Stars / license | 7,568 / Apache-2.0 |
| Last push / language | 2026-12-02 / Python |

**What it is.** OpenTelemetry instrumentation for LLM SDKs (OpenAI client, LangChain, LlamaIndex, vector DBs, and more per memory, unverified list). Emits standard OTel spans to any backend (Langfuse, Phoenix, Jaeger, Grafana).

**Fit.** Vendor-neutral glue so that tracing is not locked to one backend: relevant for procurement. xAI via the OpenAI-compatible client is instrumented as OpenAI (untested).

**Verdict.** Use at 3 months if we want OTel as the backbone; for a day, the backend's own wrapper is less work.

## Open questions
- Semantic-convention drift between OpenLLMetry and the OTel GenAI conventions.
