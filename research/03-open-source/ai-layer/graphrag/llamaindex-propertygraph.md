---
title: LlamaIndex PropertyGraphIndex (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/run-llama/llama_index]
related: [../xai-grok.md, ../comparison.md, lightrag.md]
updated: 2026-12-05
---

# LlamaIndex PropertyGraphIndex

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [run-llama/llama_index](https://github.com/run-llama/llama_index) |
| Stars / license | 53,144 / MIT |
| Last push / language | 2026-12-04 / Python |

**What it is.** Index that builds a labelled property graph (typed nodes/edges, schema-guided or free extractors) over documents, stored in Neo4j/other graph stores, with hybrid vector + graph retrievers (from memory, not re-verified this pass).

**Fit.** Closest to our "Object types and Link types" vocabulary: you can constrain extraction to a schema of entity and relation types. But our ontology is better held in relational tables with human-approved writes than inferred by an LLM graph extractor.

**Grok support.** LlamaIndex has OpenAI-like and an xAI integration per memory (unverified).

**Verdict.** Skip; use only if the team already knows LlamaIndex.

## Open questions
- Does a current `llama-index-llms-xai` package exist? Not checked.
