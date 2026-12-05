---
title: Blueprint.js repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/palantir/blueprint]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# Blueprint.js

**Verdict: USE only for Palantir look** (fit 4/5)

| Field | Value |
|---|---|
| Repo | [palantir/blueprint](https://github.com/palantir/blueprint) |
| Stars | 22,261 (GitHub API, 2026-12-05) |
| Licence | Apache-2.0 |
| Last push | 2026-12-04 |
| Language | TypeScript |
| Licence flag | none (permissive) |
| Palantir analogue | The React UI kit Foundry-style apps are visually built on (dense, enterprise, dark mode) |

## What it is

React UI toolkit for data-dense desktop apps: core, select, table, datetime2, icons, popover, dialogs, omnibar. Latest release seen: @blueprintjs/datetime2@3.3.6 (2026-12-04). The look is the closest free approximation of Foundry's chrome. Source for the 'Foundry is built on it' claim: Palantir's own docs and README framing (unverified in this pass beyond the repo description 'A React-based UI toolkit for the web').

## Risks and caveats

Dense visual style is dated next to shadcn; styling uses its own Sass/CSS, so mixing with Tailwind kits is awkward. Table component is not virtualised like AG Grid (unverified).

Stars, licence, push date and archived status were read with `gh api repos/palantir/blueprint` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
