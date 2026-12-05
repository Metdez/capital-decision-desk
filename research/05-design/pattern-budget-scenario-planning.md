---
title: Pattern: budget and scenario planning
type: design-ref
domain: cross
confidence: MEDIUM
sources: [Mobbin web search via MCP, 2026-12-05 (screens viewed as images); open-source notes from memory unless linked]
related: [README.md]
updated: 2026-12-05
---

# Pattern: budget and scenario planning

Schools committee needs 'what if we fund these 5 projects with $X'. Mobbin IDs are the first 8 chars of the screen UUID; the link carries the full UUID.

## Screens found (Mobbin, web)

| App | Mobbin ID | What it shows |
|---|---|---|
| Causal | [c40c1200](https://mobbin.com/screens/c40c1200-8716-4dd1-892e-5e928acccec1) | Scenarios dropdown (Default + add), variable table with drivers, Versions button |
| Origin | [1c7eb6cd](https://mobbin.com/screens/1c7eb6cd-d2b3-4023-b55e-3760f498f64c) | 'Compare scenarios' card, exploration suggestions with checkbox, summary sentence |
| Monarch | [90c787f4](https://mobbin.com/screens/90c787f4-57ef-4d25-ba9f-dbd2f532046c) | Forecast chart with event markers, assumptions side panel with sliders, table below |
| Quicken | [18a5aa1b](https://mobbin.com/screens/18a5aa1b-99dc-4ffd-9f5f-4f8c466d7f21) | Envelope rows: spent bar vs planned, 'left this month' donut |

## What to copy

- Assumptions panel (right) with sliders and toggles; chart and table update live (Monarch).
- Named scenarios saved and comparable side by side; one-sentence AI summary above the chart (Origin).
- Budget bar per project: planned vs remaining (Quicken).

## Open-source implementation

- Recharts + shadcn/ui Slider, Select; compute scenarios client-side (knapsack/greedy by risk per dollar).

## Open questions

- Optimisation objective for schools (FCI reduction per $, enrolment-weighted?) is a domain decision, see 04-domain.
