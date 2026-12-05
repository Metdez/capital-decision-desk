---
title: App-layer comparison table
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/palantir, gh api repos/OWNER/REPO]
related: [README.md, reference-stack.md, recommendation.md]
updated: 2026-12-05
---

# App-layer comparison

All stars, licences and push dates came from `gh api` on 2026-12-05. The warning mark means a non-permissive or mixed licence (AGPL, GPL, source-available, open-core); read the repo file before relying on it. "Fit" is my judgement for a Palantir-like operations app built in one day on Massachusetts school/bridge data.

| Project | Category | Stars | Licence | Last push | Fit | Verdict |
|---|---|---|---|---|---|---|
| [Blueprint.js](palantir-oss/blueprint.md) | palantir-oss | 22,261 | Apache-2.0 | 2026-12-04 | 4/5 | USE only for Palantir look |
| [OSDK TypeScript (osdk-ts)](palantir-oss/osdk-ts.md) | palantir-oss | 118 | Apache-2.0 ⚠ | 2026-12-05 | 2/5 | STUDY, do not depend |
| [foundry-platform-typescript / foundry-platform-python](palantir-oss/foundry-platform-typescript.md) | palantir-oss | 215 | Apache-2.0 | 2026-12-04 | 1/5 | IGNORE for build; reference only |
| [Plottable](palantir-oss/plottable.md) | palantir-oss | 3,136 | MIT | 2026-12-03 | 2/5 | SKIP |
| [Appsmith](app-builders/appsmith.md) | app-builders | 41,346 | Apache-2.0 | 2026-12-05 | 4/5 | USE for 3-month path; optional for 1-day |
| [ToolJet](app-builders/tooljet.md) | app-builders | 41,361 | AGPL-3.0 ⚠ | 2026-12-05 | 3/5 | WATCH (licence) |
| [Budibase](app-builders/budibase.md) | app-builders | 28,459 | GPL-3.0 overall ⚠ | 2026-12-04 | 3/5 | OPTIONAL |
| [Refine](app-builders/refine.md) | app-builders | 36,105 | MIT | 2026-09-10 | 4/5 | USE (1-day candidate) |
| [NocoDB](app-builders/nocodb.md) | app-builders | 65,688 | Sustainable Use License ⚠ | 2026-12-05 | 2/5 | AVOID for production claims |
| [Baserow](app-builders/baserow.md) | app-builders | 6,440 | MIT core ⚠ | 2026-12-04 | 2/5 | OPTIONAL |
| [Directus](app-builders/directus.md) | app-builders | 38,852 | Monospace Sustainable Core License 1.0 ⚠ | 2026-12-05 | 2/5 | AVOID unless needed |
| [Teable](app-builders/teable.md) | app-builders | 22,057 | AGPL-3.0 core ⚠ | 2026-12-05 | 2/5 | SKIP |
| [Apache Superset](bi-analysis/superset.md) | bi-analysis | 75,802 | Apache-2.0 | 2026-12-05 | 4/5 | USE (3-month) / skip for 1-day |
| [Metabase](bi-analysis/metabase.md) | bi-analysis | 50,804 | AGPL-3.0 core ⚠ | 2026-12-05 | 3/5 | OPTIONAL |
| [Evidence](bi-analysis/evidence.md) | bi-analysis | 7,170 | MIT | 2026-12-04 | 4/5 | USE (1-day report pages) |
| [Lightdash](bi-analysis/lightdash.md) | bi-analysis | 6,280 | Open-source core ⚠ | 2026-12-05 | 3/5 | OPTIONAL if team uses dbt |
| [Grafana](bi-analysis/grafana.md) | bi-analysis | 78,465 | AGPL-3.0 ⚠ | 2026-12-05 | 2/5 | SKIP for this problem |
| [Rill](bi-analysis/rill.md) | bi-analysis | 3,022 | Apache-2.0 | 2026-12-05 | 3/5 | OPTIONAL |
| [Streamlit](bi-analysis/streamlit.md) | bi-analysis | 46,639 | Apache-2.0 | 2026-12-05 | 4/5 | USE (1-day Python-only teams) |
| [marimo](bi-analysis/marimo.md) | bi-analysis | 23,913 | Apache-2.0 | 2026-12-05 | 3/5 | OPTIONAL |
| [Observable Framework + Plot](bi-analysis/observable-framework.md) | bi-analysis | 3,700 | ISC | 2026-05-15 | 3/5 | OPTIONAL |
| [Cytoscape.js](graph-viz/cytoscape.md) | graph-viz | 11,326 | MIT | 2026-12-05 | 5/5 | USE (default graph for object link exploration) |
| [Sigma.js + Graphology](graph-viz/sigma.md) | graph-viz | 12,270 | MIT | 2026-11-27 | 4/5 | USE if graph is large |
| [react-force-graph](graph-viz/react-force-graph.md) | graph-viz | 3,387 | MIT | 2026-11-27 | 4/5 | USE (1-day fast graph) |
| [AntV G6](graph-viz/antv-g6.md) | graph-viz | 12,415 | MIT | 2026-12-04 | 4/5 | USE (strong alternative to Cytoscape) |
| [Reagraph](graph-viz/reagraph.md) | graph-viz | 1,102 | Apache-2.0 | 2026-06-25 | 3/5 | OPTIONAL |
| [React Flow (xyflow)](graph-viz/xyflow.md) | graph-viz | 39,296 | MIT | 2026-12-03 | 5/5 | USE (workflow/lineage, ontology schema diagram) |
| [MapLibre GL JS](maps/maplibre.md) | maps | 12,254 | BSD-3-Clause | 2026-12-04 | 5/5 | USE |
| [deck.gl](maps/deckgl.md) | maps | 14,866 | MIT | 2026-12-05 | 5/5 | USE |
| [kepler.gl](maps/kepler.md) | maps | 12,127 | MIT | 2026-12-05 | 3/5 | OPTIONAL |
| [react-map-gl](maps/react-map-gl.md) | maps | 8,514 | MIT | 2026-10-24 | 5/5 | USE |
| [TanStack Table](tables/tanstack-table.md) | tables | 28,716 | MIT | 2026-12-04 | 5/5 | USE |
| [AG Grid Community](tables/ag-grid.md) | tables | 15,708 | MIT for community packages ⚠ | 2026-12-05 | 4/5 | USE community only |
| [Glide Data Grid](tables/glide-data-grid.md) | tables | 5,464 | MIT | 2026-12-05 | 3/5 | OPTIONAL |
| [shadcn/ui](ui-kits-charts/shadcn.md) | ui-kits-charts | 130,013 | MIT | 2026-12-05 | 5/5 | USE (default UI kit) |
| [Tremor](ui-kits-charts/tremor.md) | ui-kits-charts | 3,762 | Apache-2.0 | 2025-10-10 | 3/5 | OPTIONAL |
| [Mantine](ui-kits-charts/mantine.md) | ui-kits-charts | 32,075 | MIT | 2026-12-04 | 4/5 | USE (alternative to shadcn) |
| [Recharts](ui-kits-charts/recharts.md) | ui-kits-charts | 27,885 | MIT | 2026-12-05 | 4/5 | USE |
| [Apache ECharts](ui-kits-charts/echarts.md) | ui-kits-charts | 67,875 | Apache-2.0 | 2026-12-05 | 4/5 | USE (when charts need depth) |
| [assistant-ui](ai-chat-ui/assistant-ui.md) | ai-chat-ui | 13,549 | MIT | 2026-12-05 | 5/5 | USE (AI side panel) |
| [Vercel AI SDK (UI + core)](ai-chat-ui/vercel-ai-sdk.md) | ai-chat-ui | 28,387 | Apache-2.0 | 2026-12-04 | 5/5 | USE (agent plumbing + hooks) |
| [CopilotKit](ai-chat-ui/copilotkit.md) | ai-chat-ui | 39,143 | MIT | 2026-12-04 | 4/5 | USE (copilot with app-state access) |
| [Open WebUI](ai-chat-ui/open-webui.md) | ai-chat-ui | 160,292 | Custom 'Open WebUI License' with branding-preser ⚠ | 2026-12-05 | 2/5 | USE only as stand-alone chat, not embeddable |
| [LibreChat](ai-chat-ui/librechat.md) | ai-chat-ui | 47,859 | MIT | 2026-12-05 | 3/5 | OPTIONAL as stand-alone |
| [Chainlit](ai-chat-ui/chainlit.md) | ai-chat-ui | 12,497 | Apache-2.0 ⚠ | 2026-09-18 | 1/5 | AVOID (archived) |
| [Helix Foundry](foundry-clones/helix-foundry.md) | foundry-clones | 2,350 | Apache-2.0 | 2026-12-04 | 4/5 | STUDY and possibly run |
| [foundry-ontology-open](foundry-clones/foundry-ontology-open.md) | foundry-clones | 123 | MIT | 2026-11-29 | 3/5 | STUDY |
| [OpenFoundry (smilebank7)](foundry-clones/openfoundry-smilebank7.md) | foundry-clones | 7 | Apache-2.0 | 2026-02-22 | 2/5 | STUDY architecture only |
| [OpenFoundry (Shamdon, Go)](foundry-clones/openfoundry-shamdon.md) | foundry-clones | 14 | AGPL-3.0 ⚠ | 2026-05-13 | 1/5 | IGNORE |
| [OpenFoundry (u485349-coder, Rust+Svelte)](foundry-clones/openfoundry-u485349.md) | foundry-clones | 183 | NOASSERTION ⚠ | 2026-04-23 | 1/5 | IGNORE |
| [ibl.ai Agentic Ontology](foundry-clones/iblai-ontology.md) | foundry-clones | 17 | MIT | 2026-12-04 | 2/5 | STUDY |

## Licence red flags

- AGPL-3.0: ToolJet, Grafana, Teable core, Metabase core, Shamdon/openfoundry.
- GPL-3.0: Budibase (overall).
- Source-available: NocoDB (Sustainable Use License), Directus (MSCL-1.0-GPL, a custom sustainable licence), Open WebUI (branding clause).
- Open-core with commercial directories: Baserow (premium/enterprise), Lightdash (ee), AG Grid (Enterprise), Metabase (enterprise).
- Archived: Chainlit (archived flag true, last push 2026-09-18), palantir/tslint (archived).
- Stale: Tremor (last push 2025-10-10).

## Open questions

- Do any of the AGPL tools matter if the team only runs them internally for a demo? Probably not for a hackathon, but it matters for the government-adoption story.
