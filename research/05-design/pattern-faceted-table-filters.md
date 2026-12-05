---
title: Pattern: filterable table with faceted sidebar
type: design-ref
domain: cross
confidence: MEDIUM
sources: [Mobbin web search via MCP, 2026-12-05 (screens viewed as images); open-source notes from memory unless linked]
related: [README.md]
updated: 2026-12-05
---

# Pattern: filterable table with faceted sidebar

The Object Explorer / Quiver-table feel. Mobbin IDs are the first 8 chars of the screen UUID; the link carries the full UUID.

## Screens found (Mobbin, web)

| App | Mobbin ID | What it shows |
|---|---|---|
| Apollo | [614b0e8b](https://mobbin.com/screens/614b0e8b-c6c3-4a51-b0fd-85f97779de5f) | Left collapsible facets, dense table, saved search, AI filter |
| Clay | [0f5e9e0c](https://mobbin.com/screens/0f5e9e0c-f7f1-422b-9aac-d9dc8c50dd9c) | Facets left, live preview table center, AI assistant right with example prompts |
| Lightfield | [c5b21839](https://mobbin.com/screens/c5b21839-3725-424d-8864-8ea507e2228f) | Filter popover with field submenu (Industry, Revenue, Owner...), tag-pill cells |
| Twenty | [4896dd71](https://mobbin.com/screens/4896dd71-fc2f-4222-b22b-2bab9b3ec225) | Dense row table with column-visibility panel and footer aggregates (count, max, % empty) |
| Square | [7d869088](https://mobbin.com/screens/7d869088-c92f-4412-8088-6ecdb40d68fd) | Right drawer filter with search inside facet and checkbox list |

## What to copy

- Footer aggregates per column (count, min/max) - good for 'worst 10 bridges' framing.
- Filter chips under the toolbar that can be cleared individually; saved views.
- Row count 'Showing 50 of N results' always visible.

## Open-source implementation

- [TanStack Table](https://tanstack.com/table) (headless) + shadcn/ui DataTable recipe; TanStack Virtual for 200+ rows.
- Blueprint.js Table / Select if Palantir style wanted.

## Open questions

- Server vs client filtering: 200 bridges and 141 schools fit client-side, so skip backend filtering for the demo.
