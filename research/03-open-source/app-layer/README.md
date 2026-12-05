---
title: App layer (UI) open-source research hub
type: hub
domain: platform
confidence: MEDIUM
sources: [https://github.com/palantir/blueprint, https://github.com/HelixDB/helix-foundry]
related: [../README.md, ../../02-palantir/README.md, ../../05-design/README.md]
updated: 2026-12-05
---

# App layer: open-source equivalents of Foundry's UI

Maps Workshop (app builder), Object Explorer, Vertex (graph), Map, Quiver/Contour and AIP chat panels to open-source projects. About 50 repos were checked with `gh api` (stars, licence, last push, archived) on 2026-12-05.

## Top-level files

- [recommendation.md](recommendation.md): what to pick and why.
- [reference-stack.md](reference-stack.md): the frontend stack, 1-day vs 3-month, with mermaid diagrams.
- [comparison.md](comparison.md): one table of every project with licence flags.

## Categories

- [palantir-oss/](palantir-oss/README.md): Blueprint.js, OSDK, Foundry SDKs, Plottable.
- [app-builders/](app-builders/README.md): Appsmith, Refine, ToolJet, Budibase, NocoDB, Baserow, Directus, Teable.
- [bi-analysis/](bi-analysis/README.md): Superset, Metabase, Evidence, Lightdash, Grafana, Rill, Streamlit, marimo, Observable.
- [graph-viz/](graph-viz/README.md): Cytoscape.js, Sigma+Graphology, react-force-graph, G6, Reagraph, React Flow.
- [maps/](maps/README.md): MapLibre, deck.gl, kepler.gl, react-map-gl.
- [tables/](tables/README.md): TanStack Table, AG Grid, Glide Data Grid.
- [ui-kits-charts/](ui-kits-charts/README.md): shadcn/ui, Tremor, Mantine, Recharts, ECharts.
- [ai-chat-ui/](ai-chat-ui/README.md): assistant-ui, Vercel AI SDK, CopilotKit, Open WebUI, LibreChat, Chainlit.
- [foundry-clones/](foundry-clones/README.md): open-source Foundry/ontology explorer attempts (Helix Foundry and others).

## Open questions

- No Palantir-grade open-source Workshop exists; Appsmith is the nearest but unproven for this use case.
- Nothing here was run; all fit scores are desk research.
