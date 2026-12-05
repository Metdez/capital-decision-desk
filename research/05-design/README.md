---
title: 05-design hub
type: hub
domain: cross
confidence: MEDIUM
sources: [Mobbin web search via MCP 2026-12-05, https://www.palantir.com/platforms/foundry/, https://blueprintjs.com/docs/]
related: [../CONVENTIONS.md, ../02-palantir/README.md, ../03-open-source/README.md]
updated: 2026-12-05
---

# 05-design: UI references

Mobbin screens (web platform, read-only searches) mapped to open-source components, plus the Palantir look and a recommended direction. Each pattern file lists app + Mobbin ID (link carries full UUID), what to copy and which library implements it. Screens were viewed as images; Mobbin shows consumer and SaaS products, not infrastructure software.

## Synthesis

| File | Holds |
|---|---|
| [design-direction.md](design-direction.md) | Light-default, dense, shadcn/ui-based look; palette, type, components |
| [palantir-visual-language.md](palantir-visual-language.md) | Verified facts on Foundry/Workshop/Blueprint look, and what is unverified |
| [screens-to-build.md](screens-to-build.md) | 6 screens per track with ASCII wireframes |

## Patterns

| File | Holds |
|---|---|
| [pattern-dashboard-kpi.md](pattern-dashboard-kpi.md) | KPI strip + chart dashboards (Sentry, Featurebase, Xero) |
| [pattern-entity-detail.md](pattern-entity-detail.md) | Object view: properties, links, timeline (Apollo, Plain, HubSpot) |
| [pattern-faceted-table-filters.md](pattern-faceted-table-filters.md) | Facets + dense tables (Clay, Apollo, Twenty) |
| [pattern-list-detail-split.md](pattern-list-detail-split.md) | List + detail split (Linear, Plain) |
| [pattern-map-with-list.md](pattern-map-with-list.md) | Map synced with list (Tripadvisor, komoot) |
| [pattern-graph-explorer.md](pattern-graph-explorer.md) | Node graphs (Twingate, WRITER, Retool) |
| [pattern-approval-signoff.md](pattern-approval-signoff.md) | Approve/decline flows (Mercury, Maze, Canva) |
| [pattern-audit-log-version-history.md](pattern-audit-log-version-history.md) | Audit tables, version diff (1Password, Snowflake) |
| [pattern-ai-copilot-citations.md](pattern-ai-copilot-citations.md) | Cited AI answers, agent trace (ChatGPT, Copilot, Grammarly) |
| [pattern-document-viewer-annotations.md](pattern-document-viewer-annotations.md) | PDF highlights/comments (Dropbox, Productboard) |
| [pattern-work-orders-scheduling.md](pattern-work-orders-scheduling.md) | Kanban + crew calendar (Plane, Asana, Deputy) |
| [pattern-budget-scenario-planning.md](pattern-budget-scenario-planning.md) | Scenario compare (Causal, Origin, Monarch) |
| [pattern-comparison-table.md](pattern-comparison-table.md) | Option comparison (Calendly, Webflow) |
| [pattern-command-palette.md](pattern-command-palette.md) | Cmd-K (incident.io, Supabase) |

## Coverage gaps

- Asset/inspection management: Mobbin returned weak matches (Turo, incident.io post-incident, Revolut verify); no bridge/facility inspection app. Use incident.io checklist style (06523c4e) and Turo requirements cards (1da7e13a) loosely.
- Mapbox, Hex, Vercel, Datadog, Attio, Ramp, Figma were not individually searched; only generic queries.
- iOS/mobile field-inspection UI not covered (web only).

## Open questions

- Confirm tools/licences (Twenty, Plane, react-pdf-highlighter, FullCalendar) in `03-open-source` before adopting.
- Real Foundry UI screenshots still unseen; see [palantir-visual-language.md](palantir-visual-language.md).
