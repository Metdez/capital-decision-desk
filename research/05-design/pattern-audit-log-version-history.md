---
title: Pattern: audit log and version history
type: design-ref
domain: cross
confidence: HIGH
sources: [Mobbin web search via MCP, 2026-12-05 (screens viewed as images); open-source notes from memory unless linked]
related: [README.md]
updated: 2026-12-05
---

# Pattern: audit log and version history

Auditability is a judging criterion. Two sub-patterns: org-wide event table, and per-record version compare. Mobbin IDs are the first 8 chars of the screen UUID; the link carries the full UUID.

## Screens found (Mobbin, web)

| App | Mobbin ID | What it shows |
|---|---|---|
| 1Password | [a5632ec1](https://mobbin.com/screens/a5632ec1-f072-43e2-8f2b-ad047df4ca04) | Date, event, actor (avatar+email), plain-English description, IP; filters Date/Actor/Events; Download |
| PlanetScale | [be9aadee](https://mobbin.com/screens/be9aadee-f4bd-498b-9404-046564f8bc65) | Actor filter chip, action code in monospace pill, UTC timestamp |
| Fibery | [96626867](https://mobbin.com/screens/96626867-28de-4fa1-b7ec-4fb2d2e4510c) | Entity, event, when, who, fields-changed chips; Restore button |
| Customer.io | [d56c279e](https://mobbin.com/screens/d56c279e-cb13-4599-b12f-6e57ecb1ba64) | Expandable rows, auto-refresh toggle, 'processed at' column |
| Firecrawl | [c06acf2e](https://mobbin.com/screens/c06acf2e-919e-4a3d-b1ca-9e1fce24c57c) | Status text COMPLETED/FAILED, credits column, download action |
| Snowflake | [87a5cccb](https://mobbin.com/screens/87a5cccb-7753-4fa7-9055-5dc353f26380) | Version history modal: side-by-side diff, version list at right, Restore this version |
| Plane | [a18b90f3](https://mobbin.com/screens/a18b90f3-07df-4255-b09e-75e5c78021a5) | Compare versions, red/green inline diff on a page |
| Semrush | [ed82aafc](https://mobbin.com/screens/ed82aafc-c4dc-442d-87fc-359f7347f940) | Original vs New with word-level highlights and Keep original / Continue with new |

## What to copy

- Every AI recommendation and every human decision writes an immutable row: actor (human or agent), model, inputs, cited sources, decision, timestamp.
- Plain-English description column with linked object names (1Password).
- Diff view for 'AI draft vs approved text' (Semrush, Snowflake).

## Open-source implementation

- TanStack Table; react-diff-viewer-continued or jsdiff for text diff; append-only Postgres/SQLite table with created_at and hash chain (optional).

## Open questions

- Hash-chained log is overkill for a day; mention as roadmap?
