---
title: Recommended design direction
type: design-ref
domain: cross
confidence: MEDIUM
sources: [palantir-visual-language.md, Mobbin screens cited in pattern files, https://ui.shadcn.com, https://blueprintjs.com/docs/]
related: [palantir-visual-language.md, screens-to-build.md, README.md]
updated: 2026-12-05
---

# Recommended design direction

Goal: look like a serious operational system (Foundry-grade), but be readable by a school committee and a bridge engineer in one demo.

## Decision: light theme by default, optional dark "analyst" toggle

- Audience 1: school committee members, families, a judge on a projector or printed packet. Light reads better in a bright room, prints cleanly and looks like a public document. Contrast failures are rarer.
- Audience 2: MassDOT engineers do long sessions; offer dark as a toggle only if time remains (CSS variables make it cheap). Dark is not the Palantir default (see [visual language](palantir-visual-language.md)), so no authenticity loss.
- Reference light-mode dense products: Sentry (2818819b), Linear (d0f8ebba), Apollo (35409331), Mercury approval (8156ac94). Dark: Featurebase (368b2a57), Vapi (593d7acd).

## Palette (proposed, not verified against any brand)

| Role | Value | Note |
|---|---|---|
| Background | #F6F7F9 | slate-50-ish; cards #FFFFFF |
| Border | #D8DDE3 | 1px, no heavy shadows |
| Text | #1E2124 / muted #5C6670 | #1E2124 matches Palantir site text colour |
| Accent | #2D72D2 | Blueprint-style blue (value from memory, unverified) |
| Condition scale | green #1C8C5E, amber #D9822B, red #C23030, dark red #7A1F1F, grey #8A93A0 for unknown | colour-blind check needed; always pair with number or label |
| AI marker | violet #6B4FBB | only for AI-authored content, so humans can tell AI from record |

Rule: colour carries meaning (condition, AI vs human, status). Never decorative.

## Density and type

- Body 13-14px, table rows 32px (comfortable 40px for the committee view), card padding 12-16px (Blueprint "Compact" is 16px).
- Font: Inter (free) for UI, JetBrains Mono for IDs (BIN, structure number, work order IDs), tabular numerals on all numbers.
- Radius 4-6px, 1px borders, shadow only on popovers and drawers.

## Components (all open source)

| Need | Component |
|---|---|
| Base kit | shadcn/ui (Radix + Tailwind). Fastest to ship; copy-in components |
| Tables | TanStack Table + TanStack Virtual |
| Maps | MapLibre GL JS (muted basemap) |
| Graph | React Flow (@xyflow/react) |
| Charts | Recharts |
| Chat | assistant-ui or Vercel AI SDK UI |
| Command palette | cmdk (shadcn Command) |
| PDF | react-pdf-highlighter / PDF.js |
| Panels | react-resizable-panels (shadcn Resizable) |
| Drag/drop | dnd-kit |

Alternative if the Palantir feel is the pitch: Blueprint.js (core, table, select, datetime). Trade-off: heavier, less Tailwind-friendly, mixing with shadcn is messy. Recommendation: **shadcn/ui, styled to feel like Blueprint** (square-ish radius, dense rows, flat borders). Only pull in Blueprint if a team member already knows it.

## Signature interactions (what judges remember)

1. Every claim has a citation chip that opens the source at the highlight.
2. Every AI proposal is a **card with Approve / Request changes / Decline**, and the decision lands in the audit log.
3. Objects are clickable everywhere (the ontology feel): bridge name -> right drawer, same component everywhere.
4. Simulated data is badged `SIMULATED` on every screen where it appears (CONVENTIONS rule 6).

## Print and projection

- A "Committee brief" print stylesheet (A4/Letter, black on white) for Schools; a one-page "Repair decision memo" for Bridges.
- Minimum 14px text and 4.5:1 contrast for projection (WCAG AA target; not tested).

## Open questions

- Does a team member prefer Blueprint? That flips the component choice.
- Is dark toggle worth 30 minutes on hackathon day? Probably no.
- Colour-blind test the condition scale before final.
