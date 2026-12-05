---
title: Pattern: command palette and global search
type: design-ref
domain: cross
confidence: HIGH
sources: [Mobbin web search via MCP, 2026-12-05 (screens viewed as images); open-source notes from memory unless linked]
related: [README.md]
updated: 2026-12-05
---

# Pattern: command palette and global search

Cmd-K to jump to any bridge/school or run an action. Mobbin IDs are the first 8 chars of the screen UUID; the link carries the full UUID.

## Screens found (Mobbin, web)

| App | Mobbin ID | What it shows |
|---|---|---|
| incident.io | [907900ee](https://mobbin.com/screens/907900ee-1dca-4726-ae50-9e043eecfbe4) | Actions and Navigation groups, hint footer (navigate / select) |
| Devin | [274435b9](https://mobbin.com/screens/274435b9-f420-4a7c-ab68-82514c1419f9) | Action with prompt, keyboard shortcut chips |
| Supabase | [9b4725f5](https://mobbin.com/screens/9b4725f5-e038-4fc7-98ad-64a59f74b4d7) | Shortcuts, Queries, Actions groups with key chips |
| Vapi | [593d7acd](https://mobbin.com/screens/593d7acd-2e16-4365-bcd6-02ce52f48f3b) | Dark palette with Recent section, result count |
| Mistral | [8450c1c7](https://mobbin.com/screens/8450c1c7-7c10-40a3-9af3-c9c234ac4b53) | Search for pages and actions, grouped |

## What to copy

- Groups: Objects (search by name/BIN/id), Actions, Navigation, Recent. Footer with key hints.
- Typing a question falls through to 'Ask the copilot'.

## Open-source implementation

- [cmdk](https://cmdk.paco.me) (used by shadcn/ui Command component).

## Open questions

- None blocking.
