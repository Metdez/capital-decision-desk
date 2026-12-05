---
title: Pattern: work-order board and crew schedule
type: design-ref
domain: cross
confidence: MEDIUM
sources: [Mobbin web search via MCP, 2026-12-05 (screens viewed as images); open-source notes from memory unless linked]
related: [README.md]
updated: 2026-12-05
---

# Pattern: work-order board and crew schedule

SIMULATED work orders and crew calendars exist for Bridges. Mobbin IDs are the first 8 chars of the screen UUID; the link carries the full UUID.

## Screens found (Mobbin, web)

| App | Mobbin ID | What it shows |
|---|---|---|
| Plane | [f5248d71](https://mobbin.com/screens/f5248d71-a88f-436a-95cc-3d4cc84d48af) | Kanban Backlog/Todo/In Progress/Done with ID, priority, assignee chips |
| Asana | [0a9f2bf5](https://mobbin.com/screens/0a9f2bf5-409a-4af8-9493-531dd6868124) | Board columns with due date and priority tags |
| Wrike | [ce789a3c](https://mobbin.com/screens/ce789a3c-b984-4893-9499-c09ed5b2a1c2) | Board with Gantt/Table switcher in toolbar |
| HubSpot | [f9b9fcf1](https://mobbin.com/screens/f9b9fcf1-0767-4ee5-adad-12003a31331e) | Help desk board with queue sidebar and filter dropdowns |
| Asana | [6959e583](https://mobbin.com/screens/6959e583-bb0f-4cc5-a59e-addbb3bec6b6) | Workload view: daily capacity vs total, overbooked days in red |
| Deputy | [dcc6b94e](https://mobbin.com/screens/dcc6b94e-b619-4d43-9149-4e712eca95a3) | Resource rows by role with timeline hours; 'All shifts published' |
| 7shifts | [a3f56dad](https://mobbin.com/screens/a3f56dad-2058-47b2-b886-14c577f440ef) | Hour grid per employee with cost totals per hour |
| Trello | [148c18f0](https://mobbin.com/screens/148c18f0-f603-4a57-bb4b-3c792857cd86) | Planner week view by member, dark theme |

## What to copy

- Card = ID, short title, priority icon, structure ID link, assignee; column header shows count.
- Crew calendar with capacity bar and red overbooking (Asana workload) so the agent can show 'schedule conflict'.
- Switch same data between Board / Table / Timeline.

## Open-source implementation

- [dnd-kit](https://dndkit.com) for drag; [FullCalendar](https://fullcalendar.io) resource-timeline (premium) or react-big-calendar / Schedule-X for free; shadcn/ui Card.

## Open questions

- FullCalendar's resource timeline is a paid plugin (unverified current terms); use a simple custom grid for the demo.
