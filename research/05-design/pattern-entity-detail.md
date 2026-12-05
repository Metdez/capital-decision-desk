---
title: Pattern: entity (object) detail page
type: design-ref
domain: cross
confidence: MEDIUM
sources: [Mobbin web search via MCP, 2026-12-05 (screens viewed as images); open-source notes from memory unless linked]
related: [README.md]
updated: 2026-12-05
---

# Pattern: entity (object) detail page

One Bridge or School = one page: header, properties panel, linked objects, activity timeline. This is the Foundry 'Object View' idea. Mobbin IDs are the first 8 chars of the screen UUID; the link carries the full UUID.

## Screens found (Mobbin, web)

| App | Mobbin ID | What it shows |
|---|---|---|
| Apollo | [35409331](https://mobbin.com/screens/35409331-93b0-457f-8db1-141dac94896d) | Left properties panel (collapsible groups), right tabbed activity feed, Overview/All fields toggle |
| Plain | [b2a70ea0](https://mobbin.com/screens/b2a70ea0-9df9-46d0-a16e-913a3b1dcbca) | Three panes: list, event timeline with status-change audit lines, right properties with Links/Actions |
| Pipedrive | [88631280](https://mobbin.com/screens/88631280-beda-4e91-b556-6c4a7630bf4a) | Summary + related Deals cards left; Focus (upcoming) and History (changelog) right |
| Lightfield | [fac4a061](https://mobbin.com/screens/fac4a061-cb45-4087-85fd-edf77fc1e557) | Main timeline, narrow right 'details' rail with typed icons per property; chat input pinned at bottom |
| HubSpot | [344a79cd](https://mobbin.com/screens/344a79cd-4663-471c-b710-dd920abd0718) | Right-hand AI record summary card ('Breeze') with Ask a question; left about-this-contact |

## What to copy

- Properties as typed rows (icon + label + value), grouped and collapsible; 'See all fields' link.
- Linked-object cards (Bridge -> Inspections, Work orders, Storms; School -> Capital projects, Work orders).
- AI summary card at top of the right rail with a regenerate icon and visible timestamp (HubSpot), plus cites in the text.
- Timeline mixes system events and human notes, with the actor and time on each (Plain).

## Open-source implementation

- shadcn/ui Tabs, Card, Badge, Separator, ResizablePanel.
- [Twenty](https://twenty.com) is an open-source CRM that uses this layout (seen on Mobbin as 'Twenty'; licence unverified, likely AGPL) - read its record-show components for structure, do not copy-paste without checking licence.

## Open questions

- Do we render properties from the ontology schema automatically (generic) or hand-build per object type? Generic is faster to ship.
