---
title: Palantir Foundry/AIP visual language
type: design-ref
domain: platform
confidence: MEDIUM
sources: [https://www.palantir.com/platforms/foundry/, https://www.palantir.com/docs/foundry/workshop/concepts-layouts, https://community.palantir.com/t/dark-color-theme-for-foundry/1471, https://www.palantir.com/platforms/aip/, https://blueprintjs.com/docs/, https://learn.palantir.com/deep-dive-building-your-first-application]
related: [design-direction.md, README.md, ../02-palantir/README.md]
updated: 2026-12-05
---

# Palantir Foundry/AIP visual language

What we could verify from public pages, and what we could not. I could not view actual Foundry product screenshots (docs images were not rendered to me), so look-and-feel claims about the in-app UI rest on text sources plus Blueprint, Palantir's open-source toolkit.

## Verified facts

| Claim | Source |
|---|---|
| Foundry's in-app UI is built on Blueprint; Workshop background colours are "five preset shades for both light mode and dark mode, Blueprint colors, and a transparent option" | [Workshop layouts](https://www.palantir.com/docs/foundry/workshop/concepts-layouts) |
| Blueprint is "a React-based UI toolkit ... optimized for building complex data-dense interfaces for desktop applications"; `@blueprintjs/core` has 40+ components. Package versions seen on the docs page: core 6.22.0, table 6.3.1, datetime 6.3.1, select 6.4.1, icons 6.15.0 | [Blueprint docs](https://blueprintjs.com/docs/) |
| Dark mode exists but is patchy: Workshop and Code Repositories have it in settings; most other apps did not (community thread, undated; may be outdated) | [Community thread](https://community.palantir.com/t/dark-color-theme-for-foundry/1471) |
| Workshop layout model: persistent header (horizontal or vertical), pages, sections (Columns, Rows, Tabs, Flow, Toolbar, Loop), overlays as drawers or modals | [Workshop layouts](https://www.palantir.com/docs/foundry/workshop/concepts-layouts) |
| Section header styles: Block, Contained, Floating. Borders: Bordered, Outer drop shadow, Inner shadow, Borderless (to fake elevation) | same |
| Padding presets: Compact 16px, Regular 24px top/bottom + 48px sides, Large 40px + 62px | same |
| Workshop builds apps from Ontology objects, variables, events and Actions (writeback), not dashboards on tables | [Learn: first application](https://learn.palantir.com/deep-dive-building-your-first-application) |
| AIP marketing frames: AI proposes resolutions, "Human operators review proposals to approve AI-suggested resolutions", operators see execution rules and history, and can "View underlying Logic" | [AIP](https://www.palantir.com/platforms/aip/) |
| palantir.com marketing site fonts: Alliance No.1 (body), Alliance No.2 (headings); colours scraped by Firecrawl branding: text #1E2124, accent/link #4E8AF7, secondary #454256, 4px base unit, square (0 radius) buttons. This is the marketing site, light scheme, not the product | [Foundry page](https://www.palantir.com/platforms/foundry/) |

## What it adds up to (inference, labelled)

- **Panels, not pages.** Header + tabs, then sections split into columns/rows, with right-hand drawers for object detail (inference from the layout docs).
- **Density over whitespace.** Blueprint targets desktop data-dense UI. Compact padding is 16px, small by consumer standards.
- **Flat with subtle elevation.** Borders and inner/outer shadows, not gradients.
- **Object-centric.** Everything you click is an object with properties, links and Actions; there is a consistent object view/drawer. This is the vocabulary used across the vault.
- **Dark is optional**, and relatively recent. Do not assume Palantir = dark.

## Blueprint details from memory (unverified)

- Dark mode is a CSS class on a container (`bp5-dark` in v5; v6 prefix likely `bp6-`), compact density via a compact class, base font around 14px, 4px grid unit (docs have Typography, Dark theme and Grids sections but I could not load them).
- Blueprint Table, Select, DateRangePicker, Tree, Omnibar, Overlay2/Drawer, HTMLTable and Card are the components that make the Foundry look.
- Licence Apache-2.0 (unverified; check repo before shipping).

## Open questions

- Get real Foundry/Workshop screenshots (docs images, Palantir YouTube) to confirm the colour of the object-view drawer and table density; none verified here.
- Confirm Blueprint v6 class prefix and dark-theme token names from the docs before theming.
