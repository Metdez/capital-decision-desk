---
title: AIP Agent Studio (now AIP Chatbot Studio)
type: concept
domain: platform
confidence: HIGH
sources: [https://www.palantir.com/docs/foundry/agent-studio/overview/, https://www.palantir.com/docs/foundry/chatbot-studio/core-concepts/, https://palantir.com/docs/foundry/chatbot-studio/tools, https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm]
related: [llm-grounding-ontology-as-tools.md, aip-logic.md, aip-evals.md, workshop.md, automate.md]
updated: 2026-12-05
---

# AIP Agent Studio / Chatbot Studio

Renamed: AIP Agent Studio is now **AIP Chatbot Studio**; agents are **AIP Chatbots** ([overview](https://www.palantir.com/docs/foundry/agent-studio/overview/)). Builds interactive assistants powered by LLMs, the Ontology, documents and custom tools; deployable in AIP Threads, Workshop, and externally via OSDK and platform APIs (sessions, streaming/blocking messages, history).

## Core concepts ([core concepts](https://www.palantir.com/docs/foundry/chatbot-studio/core-concepts/))
- **Instructions + tool descriptions + variable descriptions** compile into the raw system prompt.
- **Application state** (variables) customizes behaviour; maps to Workshop variables.
- **Retrieval context**: ontology objects, documents (embeddings), or function outputs retrieved per message (RAG).
- **Tools**: Action (auto-run or confirm-first), Object query (filter, aggregate, inspect, traverse links), Function (any Foundry function incl. Logic), Update application variable, Command (drive other Palantir apps), Request clarification, legacy Ontology semantic search ([tools](https://palantir.com/docs/foundry/chatbot-studio/tools)). Modes: prompted (sequential, all models) or native (parallel, subset of models).
- **Tiers**: ad-hoc, task-specific, agentic app, automated (publish as a function used by Automate) ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)).

## Open-source equivalent candidates
LangGraph, OpenAI Agents SDK, Claude Agent SDK, PydanticAI, CrewAI, AutoGen, Mastra, LlamaIndex, Letta, Open WebUI, Dify, assistant-ui, CopilotKit, pgvector, Qdrant, Model Context Protocol servers.

## Open questions
- Confirm-before-run UX details and approval logging for Action tools not read.
