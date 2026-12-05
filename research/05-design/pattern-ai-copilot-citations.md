---
title: Pattern: AI copilot side panel with citations
type: design-ref
domain: cross
confidence: MEDIUM
sources: [Mobbin web search via MCP, 2026-12-05 (screens viewed as images); open-source notes from memory unless linked]
related: [README.md]
updated: 2026-12-05
---

# Pattern: AI copilot side panel with citations

Chat is not the product; the answer must show its sources and be actionable. Mobbin IDs are the first 8 chars of the screen UUID; the link carries the full UUID.

## Screens found (Mobbin, web)

| App | Mobbin ID | What it shows |
|---|---|---|
| ChatGPT | [88d5e839](https://mobbin.com/screens/88d5e839-cf2b-447b-887c-a4beeead8040) | Inline source chips at answer end; right panel 'Citations' list with title, domain, excerpt |
| Microsoft Copilot | [ae62408b](https://mobbin.com/screens/ae62408b-0082-4e4b-a874-4eb1058be971) | Numbered References list; right 'See my thinking' step log (Reading, Thinking, Searching) |
| Google Gemini | [bcc65f48](https://mobbin.com/screens/bcc65f48-0e66-49d4-b648-0566d26b6c56) | Collapsible thinking narrative with domain chips under 'Researching websites' |
| Grammarly | [5b3ad81a](https://mobbin.com/screens/5b3ad81a-9ff1-47cc-a27b-b78a1c301093) | Claim-level popover: highlighted sentence, candidate sources, Insert / Dismiss |
| Mistral | [76e16697](https://mobbin.com/screens/76e16697-0e20-4bfc-8162-e93d6f1fc8ff) | Chat left, editable document canvas right with 'Ask about this' on selection |
| Clay | [0f5e9e0c](https://mobbin.com/screens/0f5e9e0c-f7f1-422b-9aac-d9dc8c50dd9c) | 'Sculptor' assistant panel with suggested prompts that configure the filters |

## What to copy

- Superscript numbers in text -> hover shows file, page, quote; click opens document viewer at that highlight.
- Agent trace (collapsible): tools called, rows read, in plain words. Good for 'auditability'.
- Claim-level accept/dismiss (Grammarly) maps to human sign-off.
- Suggested prompts that configure the page (Clay), e.g. 'Show bridges rated 4 or below with open work orders'.

## Open-source implementation

- [assistant-ui](https://www.assistant-ui.com) (React chat primitives, has tool-call UI) and/or Vercel AI SDK `useChat`; shadcn/ui Popover/HoverCard for citation cards; react-markdown.

## Open questions

- Citation granularity: page-level for PDFs, row-id for tables? Decide with the data team.
