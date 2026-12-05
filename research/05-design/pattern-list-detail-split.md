---
title: Pattern: list + detail split view
type: design-ref
domain: cross
confidence: MEDIUM
sources: [Mobbin web search via MCP, 2026-12-05 (screens viewed as images); open-source notes from memory unless linked]
related: [README.md]
updated: 2026-12-05
---

# Pattern: list + detail split view

Inbox/triage layout: narrow list left, detail right, keyboard up/down. Mobbin IDs are the first 8 chars of the screen UUID; the link carries the full UUID.

## Screens found (Mobbin, web)

| App | Mobbin ID | What it shows |
|---|---|---|
| Linear | [d0f8ebba](https://mobbin.com/screens/d0f8ebba-34b7-469c-a708-1069e55a3e02) | Grouped issue list (status groups, counts) with right properties panel |
| Linear | [1ea32209](https://mobbin.com/screens/1ea32209-1221-46de-b4ad-875a8f1b5777) | Issue detail: title, description, sub-issues, activity, right Properties/Labels/Project rail |
| Plain | [b2a70ea0](https://mobbin.com/screens/b2a70ea0-9df9-46d0-a16e-913a3b1dcbca) | List of threads left, conversation centre, properties right; prev/next arrows |

## What to copy

- Grouped list with sticky group headers and counts (group by priority / condition band).
- Up/Down arrows or j/k to move; Esc to close detail.
- Properties rail on the right with inline-editable values.

## Open-source implementation

- shadcn/ui ResizablePanelGroup (wraps react-resizable-panels), ScrollArea, Command.
- [Plane](https://plane.so) is an open-source Linear alternative (seen on Mobbin; licence unverified).

## Open questions

- None blocking.
