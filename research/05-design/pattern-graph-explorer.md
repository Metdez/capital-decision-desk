---
title: Pattern: node/graph explorer (ontology + lineage)
type: design-ref
domain: cross
confidence: MEDIUM
sources: [Mobbin web search via MCP, 2026-12-05 (screens viewed as images); open-source notes from memory unless linked]
related: [README.md]
updated: 2026-12-05
---

# Pattern: node/graph explorer (ontology + lineage)

For showing Bridge -> Inspection -> Work order -> Storm links and the ontology itself. Mobbin has few true 'link analysis' screens; closest are workflow/graph canvases. Mobbin IDs are the first 8 chars of the screen UUID; the link carries the full UUID.

## Screens found (Mobbin, web)

| App | Mobbin ID | What it shows |
|---|---|---|
| Twingate | [a3f36399](https://mobbin.com/screens/a3f36399-4127-4a6b-baa5-2ed6a509b2ce) | Access graph with focus mode, filter dropdowns and detail card top right |
| Retool | [e3b951fe](https://mobbin.com/screens/e3b951fe-fa7d-4f92-82da-a4e45bf024da) | Block palette left, nodes with inline data/JSON preview, run status tick |
| WRITER | [8af7c34a](https://mobbin.com/screens/8af7c34a-1370-4c2e-af2f-d3e1eb6c3676) | Node cards with typed ports, minimap, zoom control bottom-left |
| FLORA | [d0f0341a](https://mobbin.com/screens/d0f0341a-5527-4ed9-94f4-2c6b45a6d630) | Dark canvas, left icon toolbar, task counter bottom-right |

## What to copy

- Node card = type icon + name + 1 key property; edges labelled with the link-type name.
- 'Focus on this node' with a Cancel bar (Twingate) to avoid hairballs: show 1-2 hops only.
- Minimap + zoom controls bottom-left.

## Open-source implementation

- [React Flow / @xyflow/react](https://reactflow.dev) with dagre or elkjs layout; Cytoscape.js if hundreds of nodes.

## Open questions

- Does a graph view add value for judges, or is it a Foundry cliche? Keep it to one 'Ontology map' screen.
