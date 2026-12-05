---
title: Functions (TypeScript and Python functions on objects)
type: concept
domain: platform
confidence: HIGH
sources: [https://www.palantir.com/docs/foundry/functions/overview/, https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm, https://www.palantir.com/docs/foundry/workshop/functions-use/, https://www.palantir.com/docs/foundry/action-types/function-actions-overview/]
related: [action-types.md, osdk-and-apis.md, workshop.md, aip-logic.md, llm-grounding-ontology-as-tools.md]
updated: 2026-12-05
---

# Functions

## What
Server-side code run "quickly in operational contexts" in an isolated environment, with first-class Ontology support: read properties, traverse links, aggregate, and make Ontology edits ([overview](https://www.palantir.com/docs/foundry/functions/overview/)). Languages: TypeScript (v1 and v2) and Python. Ontology SQL functions are read-only parameterized queries ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)).

## Uses (from the overview)
Return object sets/values to Workshop; function-backed table columns; chart aggregations; function-backed actions (complex multi-object edits); backends for Slate; custom metrics in Quiver; external functions (webhooks) querying other systems; streaming results for LLM UIs; Python as a sidecar in Pipeline Builder ([overview](https://www.palantir.com/docs/foundry/functions/overview/)).

## Flavours
| Kind | Notes |
|---|---|
| Query function | Read-only; returns values/object sets |
| Ontology edit function (`@OntologyEditFunction()`) | Mutates objects; becomes the logic of a function-backed action |
| Function-backed column | Computed per displayed row in Workshop tables |
| AIP Logic function | No-code LLM function, callable like any function |

TypeScript v1 registers with `@Function()` on class methods; v2 as default export of a file with OSDK and Node runtime; Python with `@function`. TS v1 loads sets with `.all()`; v2 and Python push filters/counts to the Ontology ([Workshop functions](https://www.palantir.com/docs/foundry/workshop/functions-use/), [platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)). Pilot/summary notes: TS v2 and Python functions cannot be modified on a global branch (you can reference specific versions).

## Rebuild notes
Treat a function as a typed, versioned, permission-scoped callable registered in a catalog. Expose the same catalog to UI widgets, actions and LLM tool-calling (the key reuse).

## Open-source equivalent candidates
FastAPI, Pydantic, Temporal activities, OpenFaaS, Knative, Windmill, Modal-style runners (self-hosted: Ray Serve), tRPC, Deno, DuckDB for in-process compute, MCP servers (tool exposure).

## Open questions
- Resource limits and execution timeouts per language not verified.
- Whether TS v1 vs v2 feature gaps (webhooks, models) still hold; the platform summary says v1 has them, v2 does not.
