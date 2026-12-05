---
title: AIP Logic (no-code LLM functions)
type: concept
domain: platform
confidence: HIGH
sources: [https://www.palantir.com/docs/foundry/logic/overview/, https://www.palantir.com/docs/foundry/logic/blocks/, https://palantir.com/docs/foundry/logic/getting-started, https://palantir.com/docs/foundry/logic/compute-usage]
related: [llm-grounding-ontology-as-tools.md, action-types.md, automate.md, aip-evals.md, functions.md]
updated: 2026-12-05
---

# AIP Logic

## What
A no-code environment to build, test, release LLM-powered **functions**. A Logic function takes inputs (objects, strings), runs a chain of **blocks**, and returns a value (primitive/object) or a set of Ontology edits ([overview](https://www.palantir.com/docs/foundry/logic/overview/)). Runs under the platform security model (user and function permissions); developed on Foundry branches; metrics for success/failure/duration.

## Blocks and tools
- **Use LLM** block: prompt + selected model + tools; native tool calling used automatically when all models support it, else prompted tool calling.
- Tools: **Apply actions** (LLM may edit via Actions), **Call function** (code functions or other Logic functions), **Query objects** (chosen object types and properties, for token efficiency), **Calculator**.
- Deterministic blocks: **Apply action** (no LLM in parameter filling), **Execute function** ([blocks](https://www.palantir.com/docs/foundry/logic/blocks/)).
- "LLMs do not have direct access to tools; LLMs can only ask to use tools, and these tool calls are then executed by AIP Logic within the invoking user's permissions" ([blocks](https://www.palantir.com/docs/foundry/logic/blocks/)).
- **Debugger** shows chain-of-thought and proposed edits; proposed edits are NOT applied in the debugger. Edits only persist when the Logic function is called from an action or an automation ([getting started](https://palantir.com/docs/foundry/logic/getting-started)). Logic can stage edits for human review.
- Compute is metered by tokens, block executions and tool calls ([compute usage](https://palantir.com/docs/foundry/logic/compute-usage)).

## Example uses
Extract structured data from unstructured text, classify/route requests, summarize, recommend ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)).

## Open-source equivalent candidates
LangGraph, PydanticAI, DSPy, LlamaIndex Workflows, Haystack, Mastra, Vercel AI SDK, Instructor, Outlines, Langflow, Flowise, n8n, Dify, LiteLLM, Model Context Protocol.

## Open questions
- Branch/version semantics of Logic functions under Global Branching not verified.
- Which models are "native tool calling" capable varies by enrollment.
