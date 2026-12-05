---
title: Workshop (application builder)
type: concept
domain: platform
confidence: HIGH
sources: [https://www.palantir.com/docs/foundry/workshop/overview/, https://www.palantir.com/docs/foundry/workshop/functions-use/, https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm]
related: [ontology-core.md, action-types.md, functions.md, osdk-and-apis.md, how-it-works-end-to-end.md]
updated: 2026-12-05
---

# Workshop

## What
A low-code builder for operational apps where "all data in a Workshop application is read from the Object Data Layer"; Actions provide writeback, Functions provide logic, derived properties provide runtime calculations ([overview](https://www.palantir.com/docs/foundry/workshop/overview/)).

## Model
- **Widgets** (60+): Object Table, Object List, Chart XY, Map, Inline Action (form/table edits via action types), Button Group, Metric Card, embedded Quiver, AIP Chatbot.
- **Variables**: typed state (object sets, filters, strings, numbers, dates, structs, geopoints, time series) bound to widget inputs/outputs.
- **Events**: user interactions update variables, navigate, open overlays, run actions, refresh data.
- **Layouts**: columns, rows, tabs, toolbars, overlays.
- Function-backed variables, columns and actions plug business logic in ([functions in Workshop](https://www.palantir.com/docs/foundry/workshop/functions-use/)).
- Common patterns: inbox/triage, common operational picture, detail views, forms ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)).
- Extend with OSDK custom widgets (React) or iframe widgets; Slate is the code-first alternative; Pilot generates apps from prompts.

## Rebuild notes
The valuable idea is a generic "object-set variable to widgets to action buttons" runtime, not pixel-perfect widgets. A React app over the OSDK-equivalent API reproduces it.

## Open-source equivalent candidates
Appsmith, ToolJet, Budibase, Refine, Retool alternatives (Windmill apps), Streamlit, Reflex, Next.js with shadcn/ui, React Admin, NocoDB, Superset dashboards, Grafana.

## Open questions
- Workshop's state-sync/event engine internals are not public.
- Which widgets are essential for an inspection-review workflow beyond table, detail, map, action form is our judgment, not verified.
