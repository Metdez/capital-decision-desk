---
title: Pattern: document viewer with highlights and comments
type: design-ref
domain: cross
confidence: MEDIUM
sources: [Mobbin web search via MCP, 2026-12-05 (screens viewed as images); open-source notes from memory unless linked]
related: [README.md]
updated: 2026-12-05
---

# Pattern: document viewer with highlights and comments

For inspection reports (some scanned) and committee minutes. Mobbin IDs are the first 8 chars of the screen UUID; the link carries the full UUID.

## Screens found (Mobbin, web)

| App | Mobbin ID | What it shows |
|---|---|---|
| Dropbox | [bb6e1f0f](https://mobbin.com/screens/bb6e1f0f-1d20-49bb-9897-e99018f3ad3b) | PDF with highlight/draw toolbar, right Comments rail |
| Evernote | [6b738832](https://mobbin.com/screens/6b738832-02bc-4614-96df-7b11d0f2e827) | PDF annotation toolbar (pen, highlight, shapes) with page thumbnails |
| Productboard | [39369d64](https://mobbin.com/screens/39369d64-b5d9-4c5a-8fec-e29ba075ba89) | Yellow highlighted text with floating comment card |
| Ferndesk | [5a0a9d00](https://mobbin.com/screens/5a0a9d00-4005-41b2-93e7-59ed3bc6a2ab) | Chat left, tracked-changes view right with green/red inline edits and 'Review 1 of 1 change' |

## What to copy

- Citation click jumps to page and flashes a yellow highlight over the quoted span.
- Right rail comments tied to a highlight; thumbnails left for multi-page reports.

## Open-source implementation

- [react-pdf-highlighter](https://github.com/agentcooper/react-pdf-highlighter) or [PDF.js](https://mozilla.github.io/pdf.js/) via react-pdf (unverified maintenance state); scanned PDFs need OCR bbox data to place highlights.

## Open questions

- Do scanned reports carry OCR text layers? If not, highlights are page-level only.
