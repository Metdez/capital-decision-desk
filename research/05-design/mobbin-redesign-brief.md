---
title: Redesign brief — Mobbin references + open-source components, no mock data
type: design-ref
updated: 2026-12-05
related: [design-direction.md, screens-to-build.md, pattern-approval-signoff.md, pattern-ai-copilot-citations.md, pattern-audit-log-version-history.md]
---

# Redesign brief (for the cloud design agent)

Read [design-direction.md](design-direction.md) first: it sets the palette, density and type, and every rule there still holds. This brief adds the Mobbin screens pulled on 2026-12-05, described in words because the screenshots can't travel. Each one is mapped to a screen of ours.

## Hard rule: no mock data
Every number, name, date and quote on screen comes from the live API (D1), and D1 holds only the hackathon inputs and extracted PDFs.
- No hardcoded sample rows, no placeholder numbers, no "e.g." values, no lorem.
- Empty or missing data shows an honest empty state, for example "No work orders recorded". Never fill it in.
- Organizer-provided SIMULATED values stay, with a visible SIMULATED badge.

## Open-source sources we copy from (looks and patterns, not new dependencies)
| Source | License | What we take |
|---|---|---|
| shadcn/ui (ui.shadcn.com) | MIT | Card, Badge, Table, Tabs, Sheet/side-panel anatomy, neutral tokens, 6px radius |
| Blueprint (blueprintjs.com) | Apache-2.0 | Dense table rhythm, intent colours, Callout for warnings, monospace IDs |
| U.S. Web Design System (designsystem.digital.gov) | Public domain | Accessible colour contrast (AA), Alert and Tag patterns, a plain-language, government-adoptable tone |
| Lucide icons (lucide.dev) | ISC | The only icon set. Add `lucide-react` only if you need more than ~6 icons; otherwise inline the SVG paths |

## Screen → Mobbin reference → what to build

### 1. Desk (building queue)
- **Searchable "You have 14 outstanding issues"** ([screen](https://mobbin.com/screens/1c85a710-adcf-4dfb-8da7-a42087b25aef)):
  - A big plain-language headline with severity pills under it (3 high · 7 medium · 4 low), then a table with a severity pill per row.
  - **Ours:** "5 buildings need a decision before the School Committee". The pills count conflicts, MSBA needs-human and SIMULATED-only rows, computed from /api/buildings and /api/conflicts.
- **n8n Overview** ([screen](https://mobbin.com/screens/47f9cac3-8839-42d1-ab30-a69713dad2df)):
  - A single bordered KPI strip of 5 cells (label above, big number below), then tabs, then a table; error rows are tinted red.
  - **Ours:** a KPI strip filled from /api/facts and /api/buildings, with these cells:
    - buildings (141)
    - FY27 capital plan as published vs deduped
    - open work orders
    - doc-vs-table conflicts
    - MSBA needs-human
  - Each cell carries its provenance badge.
  - Tint conflict rows lightly.
- **incident.io Alerts** ([screen](https://mobbin.com/screens/17cf085a-f013-4461-832f-b1c914b0d153)):
  - A quiet table: a status dot plus label, a small priority pill and a muted source column.
  - A filter chip bar on top: "Filters and views", plus search on the right.
  - **Ours:** the building table and the filter bar.
- **Slite Knowledge Management** ([screen](https://mobbin.com/screens/b69e67f9-1e42-4e44-81d4-c754fd278516)):
  - Soft coloured count tiles above a filterable table ("0 outdated docs", ...).
  - **Ours:** use this if the KPI strip feels too heavy.

### 2. Building page
- **Plane work item** ([screen](https://mobbin.com/screens/db93d465-4ab3-4461-80e0-885dd2e07935)):
  - A main column (title, status, description, tabs All / Activity / Comments).
  - A right "Properties" panel of key-value rows (parent, labels as coloured dots, created/updated).
  - An activity list at the bottom: "alexsmith set the state to In Progress · 19 minutes ago".
  - **Ours:**
    - Main column: conflicts first, then evidence, systems, work orders, money and MSBA.
    - Right panel: building facts as key-value rows, each with a PUBLIC / DERIVED / SIMULATED badge.
    - Bottom: the action/audit activity for this building.
- **Contra project** ([screen](https://mobbin.com/screens/3b1b223e-0d92-4c65-9035-f3ecb0474425)):
  - An activity timeline (avatar, "X signed the proposal and sent for review", timestamp) next to a "details" side card.
  - Same idea as Plane; use it for the timeline styling.

### 3. Conflict + citation
- **Grammarly Citation Finder** ([screen](https://mobbin.com/screens/5b3ad81a-9ff1-47cc-a27b-b78a1c301093)):
  - The claimed text is highlighted inline. Clicking it opens a popover with the source domain, URL, title and the quoted passage, plus "Insert citation" / "Copy" / "Dismiss".
  - A right panel shows "Claims cited 0/1" with a progress bar.
  - **Ours:** a conflict card that shows "FCA PDF: 1998 · rating 4" vs "Systems table: 2016 · rating 2" side by side.
    - The PDF side is the highlighted exact quote. Clicking it opens the citation viewer at that page.
    - The table side shows the row and column with a SIMULATED badge.
- **Pi Sources drawer** ([screen](https://mobbin.com/screens/8fbd56fa-2291-45ba-9f1d-0c138b22c8a8)):
  - A right drawer that lists sources: favicon, name, URL.
  - **Ours:** the "Sources" list under an AI answer: doc name, page, quote snippet.

### 4. AI panel (Ask / brief)
- **Productboard agent** ([screen](https://mobbin.com/screens/db6c7fee-a662-45a1-a4db-9f30b0b8b86e)):
  - A right-side chat next to the document.
  - The answer ends with an explicit **"Two data gaps to flag:"** paragraph that says what it could not verify.
  - A linked "Open document" chip.
  - **Ours:** every AI answer and brief ends with a "Data gaps" line when tools came back empty or values are SIMULATED.
- **Slite Ask in bulk** ([screen](https://mobbin.com/screens/6c325475-11f7-426b-b4e3-7edbc6a57225)):
  - A table with Question / Result / Sources columns; sources are small chips with a doc icon.
  - **Ours:** the brief's claims table: claim · provenance badge · source chips.
- AI-authored content gets the violet AI marker from design-direction.md, so a human can always tell AI from record.

### 5. Approvals inbox
- **Canva approval** ([screen](https://mobbin.com/screens/3a341797-d5da-4391-a44a-288975929bb2)):
  - A right column with: the title, a card showing the submitter and their note, a due-date badge, a primary "Quick approve" and a secondary "Review", then an "Approval activity" list.
- **Upwork offer** ([screen](https://mobbin.com/screens/5131f77b-ffff-48aa-a608-d252676b712c)):
  - The status is red text, "Awaiting your response". A table of what is being agreed.
  - Actions: a filled "Approve", an outlined "Edit" and a text-link "Decline".
- **Ours:**
  - The run detail shows "Proposed by Agent (Grok 4.7) on behalf of Director", the rationale card, the evidence chips and the check results.
  - Then the actions: Approve as a filled button, Reject as a text button (the note is required to reject).
  - Then the activity: proposed → decided → applied, with who, when and the model.
  - If the current persona is the proposer, show why approving is blocked (the API returns 403); don't just disable the button.

### 6. Audit log
- **Productboard History** ([screen](https://mobbin.com/screens/a8b17f8e-b9ba-4568-9dc6-13c93b606de4)):
  - Plain sentences, "Alex Smith assigned this … · 8 minutes ago", right-aligned relative time.
  - **Ours:** the audit log as sentences, with a model column for AI calls and a link to /api/prov/:runId.

## Do not
- Copy any app's brand, logo, illustration or exact colours. These are pattern references only.
- Add a dark mode, animations or charts that nobody asked for.
- Change API shapes. The frontend reads what the API already returns.
