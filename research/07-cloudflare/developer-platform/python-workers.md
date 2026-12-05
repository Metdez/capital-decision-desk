---
title: Python Workers
type: concept
domain: platform
confidence: MEDIUM
sources: [https://developers.cloudflare.com/workers/languages/python/]
related: [workers.md, containers.md, d1.md]
updated: 2026-12-05
---

# Python Workers

**What:** First-class Python on Workers (Pyodide/Wasm based; the "Pyodide" detail is from memory, unverified). Entry point is a `Default` class extending `WorkerEntrypoint` with a `fetch` handler. Tooling is `pywrangler` (needs `uv` and Node); `pywrangler init`, `pywrangler dev`, `pywrangler deploy`. Docs mention packages such as FastAPI, Langchain, Pydantic, a JS FFI to all Runtime APIs, and bindings to KV, D1, Durable Objects, R2, Workflows, Queues, Workers AI, Vectorize, secrets and service bindings. Source: https://developers.cloudflare.com/workers/languages/python/

**Status:** The docs page does not state beta/GA (previously beta, unverified). **Limits/pricing:** same as [workers.md](workers.md).

## Use for us
Lets us reuse pandas-free Python glue (FastAPI routes, Pydantic models for Object types) at the edge. Heavy data science (pandas, DuckDB, PDF OCR) belongs in a [container](containers.md) or off-platform; compiled-package support in Python Workers is limited (unverified).

## Open questions
- Is Python Workers still labelled beta? Which packages (pandas, pyarrow) are supported?
