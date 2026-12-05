---
title: Pattern: comparison table
type: design-ref
domain: cross
confidence: MEDIUM
sources: [Mobbin web search via MCP, 2026-12-05 (screens viewed as images); open-source notes from memory unless linked]
related: [README.md]
updated: 2026-12-05
---

# Pattern: comparison table

Compare repair options (A/B/C) or schools on the same criteria. Mobbin IDs are the first 8 chars of the screen UUID; the link carries the full UUID.

## Screens found (Mobbin, web)

| App | Mobbin ID | What it shows |
|---|---|---|
| Calendly | [c3a7b2d3](https://mobbin.com/screens/c3a7b2d3-de35-4e07-8a04-6e23f3b6d0a6) | Sticky column headers, grouped feature rows, ticks, tabs per category |
| 7shifts | [0a9b21b2](https://mobbin.com/screens/0a9b21b2-170c-4eb4-b758-ead8060acd38) | Collapsible sections, 'current plan' column marked in purple |
| Webflow | [1f702cb2](https://mobbin.com/screens/1f702cb2-bd88-41e0-a1c1-9fa54542f3de) | Grouped rows with info tooltips, current column differentiated |

## What to copy

- Sticky header; 'current / recommended' column highlighted; grouped rows; tooltips for definitions.
- Cell types: tick, number with unit, cost, risk badge.

## Open-source implementation

- shadcn/ui Table; TanStack Table for sticky headers.

## Open questions

- None blocking.
