---
title: Pattern: approval / sign-off
type: design-ref
domain: cross
confidence: HIGH
sources: [Mobbin web search via MCP, 2026-12-05 (screens viewed as images); open-source notes from memory unless linked]
related: [README.md]
updated: 2026-12-05
---

# Pattern: approval / sign-off

Human sign-off is 20% of judging. These show the compact approve/decline affordance. Mobbin IDs are the first 8 chars of the screen UUID; the link carries the full UUID.

## Screens found (Mobbin, web)

| App | Mobbin ID | What it shows |
|---|---|---|
| Mercury | [8156ac94](https://mobbin.com/screens/8156ac94-1476-4ca2-801e-89444dd78545) | Document left, right panel with Approve / Decline / More and tooltip 'By clicking Approve, I authorize...' |
| Maze | [11300a56](https://mobbin.com/screens/11300a56-b150-4583-b60e-13770fdc603c) | Modal 'Resolve change requests?' - approve resolves requests; inline comments with Approve / Request changes toggle |
| Canva | [476563dd](https://mobbin.com/screens/476563dd-d2bd-418e-8ddf-8ba75b6130c8) | Review queue table: submitter, reviewers, status pill, due date |
| ClassDojo | [8767e826](https://mobbin.com/screens/8767e826-c7af-478c-a797-8a02b71f4006) | 'Needs Review' header, 'Approve item?' with Approve and Return as draft |
| Microsoft Teams | [5cf259ed](https://mobbin.com/screens/5cf259ed-d5bf-4493-b027-9a81d27c58c5) | Simple request list with Approve / Approve all |

## What to copy

- Side-by-side: evidence (report PDF, AI recommendation) left, decision panel right (Mercury).
- Authorisation sentence in a tooltip/confirm that names what the signer is accepting.
- Three outcomes: Approve, Request changes (return to draft), Decline - always with a required reason on decline.
- Queue table with status pills and due dates (Canva).

## Open-source implementation

- shadcn/ui Dialog, AlertDialog, Badge, Textarea; react-hook-form + zod for required reason.
- Palantir analogue: AIP Logic proposals that a human operator approves (see [AIP page](https://www.palantir.com/platforms/aip/): 'Human operators review proposals to approve AI-suggested resolutions').

## Open questions

- Does sign-off need identity (SSO) in the demo, or is a named role selector enough? (Simulate and say so.)
