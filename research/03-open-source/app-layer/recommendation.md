---
title: App-layer recommendation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [comparison.md, https://github.com/palantir/blueprint, https://github.com/HelixDB/helix-foundry]
related: [reference-stack.md, comparison.md, README.md]
updated: 2026-12-05
---

# Recommendation

**Bottom line:** there is no open-source Foundry Workshop. Build the shell in code with a modern React stack and spend the day on the ontology, data and agent. Do not adopt a low-code builder for the 1-day build.

## Pick for the hackathon (1 day)

1. UI: Next.js + [shadcn/ui](ui-kits-charts/shadcn.md) (MIT, 130k stars, agents write it well).
2. Table: [TanStack Table](tables/tanstack-table.md).
3. Map: [MapLibre](maps/maplibre.md) + [react-map-gl](maps/react-map-gl.md) + [deck.gl](maps/deckgl.md).
4. Graph: [Cytoscape.js](graph-viz/cytoscape.md) (or [react-force-graph](graph-viz/react-force-graph.md) if time is short).
5. Charts: [Recharts](ui-kits-charts/recharts.md) via shadcn charts.
6. AI panel with human sign-off: [Vercel AI SDK](ai-chat-ui/vercel-ai-sdk.md) + [assistant-ui](ai-chat-ui/assistant-ui.md); [CopilotKit](ai-chat-ui/copilotkit.md) is the alternative if the agent should read app state. Render proposed Actions as approval cards and log to an audit table. This speaks directly to the "adoptable in government" criterion.
7. Python-only team: [Streamlit](bi-analysis/streamlit.md).

## Pick for 3 months

Add [Refine](app-builders/refine.md) (MIT) for admin scaffolding, [Superset](bi-analysis/superset.md) for analysts, [React Flow](graph-viz/xyflow.md) for workflow/lineage, [Sigma+Graphology](graph-viz/sigma.md) at scale, [Appsmith](app-builders/appsmith.md) as the Workshop-like builder for owners. Study [Helix Foundry](foundry-clones/helix-foundry.md) (Apache-2.0) as the only credible open ontology-explorer reference, and use [Blueprint](palantir-oss/blueprint.md) only if you want the Palantir look.

## Do not use

NocoDB, Directus (non-OSI licences), ToolJet, Grafana, Metabase embedding (AGPL/commercial), Open WebUI embedding, Chainlit (archived). Tremor is stale.

## Caveats

Nothing was installed or run. Capability notes marked (unverified) rest on general knowledge. Licence texts were read only at the top of each LICENSE file for the NOASSERTION repos.

## Open questions

- Does the team prefer Python (Streamlit) or TypeScript? This decides the 1-day stack.
- Should the demo mimic Palantir's look (Blueprint) or look modern (shadcn)? Judges score creativity, not fidelity.
- Is Helix Foundry runnable on our data in an hour? Worth a spike by the ontology agent.
