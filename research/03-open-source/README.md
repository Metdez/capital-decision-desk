---
title: 03-open-source hub — plug-and-play repos by layer
type: hub
domain: platform
confidence: MEDIUM
sources: [gh api snapshots 2026-12-05]
related: [../06-council/architecture-decision.md, ../06-council/license-table.md, ../02-palantir/README.md]
updated: 2026-12-05
---

# 03-open-source: the parts list

Each layer maps to a part of Foundry/AIP. Every repo eval has stars, license, last push and language from `gh api` (2026-12-05). Nothing here was installed or run. The **decided** stack is in [06-council/architecture-decision.md](../06-council/architecture-decision.md); the consolidated license table is [06-council/license-table.md](../06-council/license-table.md).

| Layer | Foundry equivalent | Hub | Recommendation |
|---|---|---|---|
| Ontology | Ontology, Actions, OSDK | [ontology-layer/README.md](ontology-layer/README.md) | [recommendation](ontology-layer/recommendation.md) · [Postgres patterns](ontology-layer/patterns.md) |
| Data platform | Data Connection, datasets, Pipeline Builder, lineage, markings | [data-platform/README.md](data-platform/README.md) | [recommendation](data-platform/recommendation.md) · [reference architecture](data-platform/reference-architecture.md) |
| AI | AIP Logic, Agent Studio, Evals | [ai-layer/README.md](ai-layer/README.md) | [recommendation](ai-layer/recommendation.md) · [xAI Grok facts](ai-layer/xai-grok.md) |
| App/UI | Workshop, Object Explorer, Vertex, Map | [app-layer/README.md](app-layer/README.md) | [recommendation](app-layer/recommendation.md) · [reference stack](app-layer/reference-stack.md) |

## Headline findings
- **No open-source project replicates Foundry's ontology with maturity.** Closest ideas: Helix Foundry (graph explorer, no write-back), ObjectStack (young). Plain Postgres + the [patterns](ontology-layer/patterns.md) is the reliable path.
- **Store conflict resolved by council:** Postgres is the system of record; DuckDB reads raw files only ([contradictions](../06-council/contradictions.md)).
- **AI picks:** Pydantic AI (native xAI provider, built-in approval), Docling (page + bbox citations, MIT), promptfoo.
- **UI picks:** Next.js + shadcn/ui + TanStack Table + MapLibre + assistant-ui / Vercel AI SDK. Palantir's own Blueprint.js is Apache-2.0 if you want the Palantir look.
- **Avoid (license or dead):** AGPL Metabase/Grafana/ToolJet/Twenty; BSL lakeFS/Memgraph; SSPL FalkorDB; ELv2 Airbyte/Soda; archived Vanna, Kuzu, Chainlit, Amundsen, Oso.

## Open questions
- None of the picks were run on this data. Docling accuracy on the scanned bridge reports is the biggest unknown.
