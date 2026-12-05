---
title: Pattern: map with synchronised list
type: design-ref
domain: cross
confidence: MEDIUM
sources: [Mobbin web search via MCP, 2026-12-05 (screens viewed as images); open-source notes from memory unless linked]
related: [README.md]
updated: 2026-12-05
---

# Pattern: map with synchronised list

Map is the home screen for 200 bridges and 141 schools. Mobbin IDs are the first 8 chars of the screen UUID; the link carries the full UUID.

## Screens found (Mobbin, web)

| App | Mobbin ID | What it shows |
|---|---|---|
| Tripadvisor | [d76549d7](https://mobbin.com/screens/d76549d7-705d-4724-91a6-30e8010dcef5) | List left, map right, 'search as I move the map' checkbox, ranked numbers |
| komoot | [4f82409b](https://mobbin.com/screens/4f82409b-0c71-4479-812b-1e2d3527cb40) | Floating list card over full-bleed map, filter chips on top, layers control bottom-left |
| GetYourGuide | [7d8762de](https://mobbin.com/screens/7d8762de-2deb-4393-8667-dd8751d3b206) | Pins with price/rating chips and clustering numbers; list left |
| DoorDash | [44b254ed](https://mobbin.com/screens/44b254ed-92b9-4a00-96d0-d7b2e41858ea) | Grey vs black pin states for selected vs not |
| PamPam | [b48d9528](https://mobbin.com/screens/b48d9528-5e3f-47b3-a31e-1c9f9087cf5d) | Numbered pins in an editable list; draw tools |

## What to copy

- Hover list row -> highlight pin; click pin -> scroll list. 'Search as I move the map' toggle.
- Cluster circles with counts; colour pins by condition rating (not by brand).
- Layers control (condition, storm exposure, work-order status).
- Mapbox/Google basemap style here is consumer; use a muted grey basemap so condition colours pop.

## Open-source implementation

- [MapLibre GL JS](https://maplibre.org) + react-map-gl or MapLibre React wrapper; free tiles from [OpenFreeMap](https://openfreemap.org) or Protomaps (unverified current availability).
- deck.gl optional for heat layers.

## Open questions

- Which free basemap tiles are acceptable on conference wifi (offline fallback?).
