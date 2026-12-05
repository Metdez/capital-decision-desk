---
title: Reference frontend stack for a Palantir-like app
type: concept
domain: platform
confidence: MEDIUM
sources: [https://github.com/shadcn-ui/ui, https://github.com/visgl/deck.gl, https://github.com/assistant-ui/assistant-ui, https://github.com/vercel/ai, https://www.developersdigest.tech/blog/human-in-the-loop-patterns-for-agents, https://docs.copilotkit.ai/google-adk/human-in-the-loop]
related: [recommendation.md, comparison.md, README.md]
updated: 2026-12-05
---

# Reference stack

Target screen: left nav + **object explorer** (list/detail), **map**, **graph of linked objects**, **table**, **AI side panel**, and **approval actions** (approve repair, fund project: a human signs off, with an audit trail).

## Foundry concept to component

| Foundry | Component | Why |
|---|---|---|
| Workshop shell/layout | Next.js or Vite React + [shadcn/ui](ui-kits-charts/shadcn.md) (Sidebar, Sheet, Dialog, Command) | Fast, agents know it |
| Object Explorer / Object Table | [TanStack Table](tables/tanstack-table.md) + shadcn Table; [AG Grid Community](tables/ag-grid.md) if you need Excel-like feel | Sorting, filter, virtualisation |
| Object view (properties, linked objects) | Custom shadcn cards driven by the ontology JSON | The ontology is data, so render generically |
| Vertex (graph) | [Cytoscape.js](graph-viz/cytoscape.md) for exploration; [React Flow](graph-viz/xyflow.md) for workflow/lineage; [react-force-graph](graph-viz/react-force-graph.md) for a 10-minute demo | Different jobs |
| Map | [MapLibre](maps/maplibre.md) via [react-map-gl](maps/react-map-gl.md) + [deck.gl](maps/deckgl.md) layers | Free tiles, no token |
| Quiver/Contour charts | [Recharts](ui-kits-charts/recharts.md) (via shadcn charts) or [ECharts](ui-kits-charts/echarts.md) | Timelines of NBI ratings, cost bars |
| AIP chat panel | [Vercel AI SDK](ai-chat-ui/vercel-ai-sdk.md) `useChat` + [assistant-ui](ai-chat-ui/assistant-ui.md) or [CopilotKit](ai-chat-ui/copilotkit.md) | Streaming, tool-call cards |
| Actions with sign-off | Tool-approval request rendered as a card; approve/deny writes an audit row | See below |

## Approval pattern (verified from docs excerpts)

AI SDK 7 emits a `tool-approval-request` part and expects a `tool-approval-response` with `approved` true/false; CopilotKit offers `useHumanInTheLoop` with a render function and `respond`. Both let the model propose an Action while a human clicks. Persist every request/response in an `audit_log` table (who, what, when, args). Details: [vercel-ai-sdk.md](ai-chat-ui/vercel-ai-sdk.md), [copilotkit.md](ai-chat-ui/copilotkit.md).

## Version A: 1-day hackathon

```mermaid
flowchart LR
  U[User] --> UI[Next.js + shadcn/ui]
  UI --> T[TanStack Table: objects]
  UI --> M[react-map-gl + MapLibre + deck.gl]
  UI --> G[react-force-graph or Cytoscape]
  UI --> C[AI SDK useChat + approval card]
  C --> API[API route: tools = query objects, propose action]
  API --> DB[(SQLite/DuckDB/Postgres with PUBLIC_/DERIVED_/SIMULATED_ tables)]
  C -->|approve| AL[(audit_log)]
```

Rules for the day: one repo, one framework, no low-code builder, no BI server. Skip Appsmith/Superset (deploy time). If the team is Python-only, use [Streamlit](bi-analysis/streamlit.md) with pydeck and chat elements instead, accepting a less Palantir-like layout. Optional: [Evidence](bi-analysis/evidence.md) for a printable briefing page.

## Version B: 3-month build

```mermaid
flowchart LR
  subgraph Front
    S[shadcn + Refine shell] --> OE[Object Explorer]
    S --> MP[MapLibre + deck.gl]
    S --> VX[Cytoscape / Sigma+Graphology]
    S --> RF[React Flow: workflow + lineage]
    S --> AI[assistant-ui + AI SDK / CopilotKit]
  end
  subgraph Analysis
    SS[Superset or Rill embedded dashboards]
  end
  subgraph Gov
    RB[RBAC + audit log + approval queue]
  end
  Front --> API[Typed ontology API, OSDK-style generated client]
  SS --> DW[(Warehouse)]
  API --> DW
  AI --> RB
  RB --> API
```

Adds: [Refine](app-builders/refine.md) for CRUD/access-control scaffolding, [Superset](bi-analysis/superset.md) (Apache-2.0) for analyst dashboards, [Sigma.js + Graphology](graph-viz/sigma.md) if graphs pass ~5k nodes, a typed client modelled on [osdk-ts](palantir-oss/osdk-ts.md)'s shape, and optionally [Appsmith](app-builders/appsmith.md) for non-engineer owners to assemble pages.

## Avoid

NocoDB, Directus (source-available), ToolJet/Grafana/Metabase (AGPL), Open WebUI as an embedded panel (branding clause), Chainlit (archived). See [comparison.md](comparison.md).

## Open questions

- Not built or timed: the 1-day estimate is a judgement, not a measurement.
- Is blueprint-style density worth pairing with Tailwind kits, or should we pick one design language? See [../../05-design/README.md](../../05-design/README.md).
- Which tile source for MapLibre (verify a free, no-key option with current terms)?
