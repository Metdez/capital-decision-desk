---
title: Pattern: data-dense dashboard with KPI strip
type: design-ref
domain: cross
confidence: MEDIUM
sources: [Mobbin web search via MCP, 2026-12-05 (screens viewed as images); open-source notes from memory unless linked]
related: [README.md]
updated: 2026-12-05
---

# Pattern: data-dense dashboard with KPI strip

Portfolio overview: a row of KPI tiles, then charts and a ranked table. Mobbin IDs are the first 8 chars of the screen UUID; the link carries the full UUID.

## Screens found (Mobbin, web)

| App | Mobbin ID | What it shows |
|---|---|---|
| Featurebase (dark) | [368b2a57](https://mobbin.com/screens/368b2a57-0906-4e2f-b894-682cb11187cb) | Dark, KPI header tabs with big numbers, sparkline area, two ranked tables below |
| Sentry | [2818819b](https://mobbin.com/screens/2818819b-b4a3-4271-9403-41227413ad23) | Light, big single-number tiles plus chart widgets and a status table; widget grid with filter bar on top |
| Xero | [c20aa549](https://mobbin.com/screens/c20aa549-ffe7-4507-88c0-f74359e12a37) | Widget dashboard with period compare (current vs prior) and share/export in toolbar |
| Shopify | [35153b56](https://mobbin.com/screens/35153b56-4d7f-4398-ae6b-2fefaba5d024) | KPI tiles with sparklines, then breakdown list with linked row labels |
| Adaline | [4ff7d2c3](https://mobbin.com/screens/4ff7d2c3-8b4a-4740-b543-8d964db2704b) | Minimal chart grid: one big number, delta arrow, small area chart per metric |

## What to copy

- KPI tile = label, big number, delta arrow, optional sparkline; 4 to 6 per row, then one hero chart.
- Global filter bar (project, time range) above all widgets, as in Sentry.
- Every number is a link to the filtered object list (drill-down), as in Shopify's blue labels.
- Condition-rating distribution (bridges 0-9, schools FCI) as a stacked bar rather than a pie.

## Open-source implementation

- [Recharts](https://recharts.org) or [Tremor](https://www.tremor.so) (React charts, MIT; unverified licence detail) inside shadcn/ui Card.
- [Blueprint.js](https://blueprintjs.com/docs/) Card, Tag, HTMLTable if the Palantir look is wanted.

## Open questions

- Which charting lib renders best in print/PDF for committee packets?
