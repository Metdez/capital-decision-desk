---
title: How LLMs are grounded in the Ontology ("ontology as tools for LLMs")
type: concept
domain: platform
confidence: HIGH
sources: [https://blog.palantir.com/reducing-hallucinations-with-the-ontology-in-palantir-aip-288552477383, https://www.palantir.com/docs/foundry/logic/blocks/, https://palantir.com/docs/foundry/chatbot-studio/tools, https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm, https://www.palantir.com/docs/foundry/aip/overview/]
related: [aip-logic.md, aip-agent-studio.md, action-types.md, functions.md, security-model.md, osdk-and-apis.md]
updated: 2026-12-05
---

# LLMs grounded in the Ontology

## The pattern
Palantir groups ontology-driven tools into **data, logic, action** ([AIP Logic blocks](https://www.palantir.com/docs/foundry/logic/blocks/)):
1. **Data**: *Query objects* tool. Ontology metadata (object types and properties) augments the prompt so the LLM writes a structured query that AIP runs; this is the grounding step against hallucination ([Palantir blog](https://blog.palantir.com/reducing-hallucinations-with-the-ontology-in-palantir-aip-288552477383)).
2. **Logic**: *Call function* (deterministic code, e.g. a Haversine distance function, other Logic functions) so the LLM delegates computation instead of guessing.
3. **Action**: *Apply action* so every write goes through an action type with parameters, submission criteria, permissions and logging, giving human oversight over AI-suggested decisions (same blog).

## Mechanics that matter
- The LLM only *asks* to use tools; the platform executes calls within the **invoking user's permissions** ([blocks](https://www.palantir.com/docs/foundry/logic/blocks/)).
- Native tool calling (parallel) where models support it, otherwise prompted tool calling; tools expose only selected object types/properties to cut tokens ([chatbot tools](https://palantir.com/docs/foundry/chatbot-studio/tools)).
- Chatbots add retrieval context (objects, documents via embeddings, function outputs) and can run actions with or without user confirmation.
- Edits proposed by Logic are staged (debugger) and persist only via an action/automation.
- Same ontology is exposed to outside agents by **Ontology MCP** (OAuth-scoped tools: read objects, run actions) ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)).
- Safety caveat: row/column policies filter what the model reads but not what it outputs or edits; use markings for propagation ([Logic overview](https://www.palantir.com/docs/foundry/logic/overview/)).

## Why it works (design insight)
The Ontology gives the LLM a small, typed, permissioned tool surface (find objects, call vetted functions, propose governed actions) instead of raw SQL or free-form API access. Typed parameters and submission criteria make agent writes safe and reviewable.

## Rebuild recipe
Generate MCP/tool-calling schemas from the object/link/action registry; execute tool calls server-side as the end user; keep a human-approval gate in the action layer; log tool calls and action submissions.

## Open-source equivalent candidates
Model Context Protocol (FastMCP), LangGraph, PydanticAI, Instructor, Outlines, pgvector, Qdrant, LlamaIndex, OpenFGA/OPA (permission checks on tool calls), Langfuse/OpenTelemetry (traces), Guardrails AI.

## Open questions
- How "Ontology context" retrieval (replacing legacy semantic search) ranks and cites objects is not documented in what I read.
- Prompt templates Palantir injects for object-type metadata are not public.
