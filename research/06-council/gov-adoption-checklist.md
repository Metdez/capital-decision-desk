---
title: Government adoptability checklist and 3-minute demo script
type: council
domain: cross
confidence: MEDIUM
sources: [../02-palantir/use-cases/procurement.md, ../02-palantir/platform/security-model.md, ../03-open-source/ai-layer/recommendation.md, ../03-open-source/data-platform/recommendation.md, ../04-domain/standards/prov-o.md, ../04-domain/standards/recommended-alignment.md, ../05-design/pattern-approval-signoff.md, ../05-design/pattern-audit-log-version-history.md, ../05-design/pattern-ai-copilot-citations.md]
related: [./risks-and-pitfalls.md, ./license-table.md]
updated: 2026-12-05
---

# Adoptable-in-government checklist (20% of the score)

Each row is a pass/fail item the build must satisfy, the exact artifact that proves it, and how it appears in a 3-minute demo. Mark an item PASS only if a judge can see it without being told. Never claim certification; say "aligned with".

## Checklist

| # | Requirement | What the build must have (pass condition) | Demo proof (seconds) |
|---|---|---|---|
| 1 | **Human sign-off** | Agent can only `propose_action`; apply requires a named human; rejection and override paths exist (`ApproveRepair`, `OverrideAIExtraction`) | Click Approve on a proposed work order; show Apply was disabled before (0:55-1:20) |
| 2 | **Audit log** | Append-only `decision_events`: who, what, when, why, evidence ids, model id, prompt version, before/after | Open the log row of the approval just made; click Export CSV (1:20-1:35) |
| 3 | **Provenance and citations** | Every AI-extracted fact carries doc, page, quote, extraction run, reviewer (PROV-O naming); substring validator passes | Click a number; PDF page opens with highlighted box (0:30-0:55) |
| 4 | **Provenance class** | PUBLIC / DERIVED / SIMULATED chip on every value; SIMULATED banner | Point at a chip; toggle "hide simulated" and watch totals change (0:15-0:30) |
| 5 | **Data stays in owner control** | Runs on owner-hosted Postgres/DuckDB; no data copied to a SaaS; model call sends only extracted text; ZDR or no-retention setting noted; keys are owner's | One architecture slide with a "data boundary" line; say what leaves and what does not (2:10-2:25) |
| 6 | **Open formats and exit plan** | Data as Postgres dump, CSV, GeoJSON; schema as LinkML/SQL; audit log CSV/JSON; optional JSON-LD PROV export | Click "Export everything" and show the zip listing; contrast with Palantir lock-in (2:25-2:40) |
| 7 | **Role-based access** | At least two roles (inspector read, engineer approve) enforced server-side (Cerbos or Postgres RLS), not just hidden buttons | Switch role: the Approve button disappears and the API refuses (1:35-1:50) |
| 8 | **Explainability** | Every ranking shows formula and inputs (FCI numerator, rating rule, BERDO exposure); rules cite section numbers (NBIS 650.311/.313) | Hover a priority score: formula, inputs, source rule appear (1:50-2:05) |
| 9 | **Cost to run per month** | One-page TCO with a monthly figure (cloud, model tokens, storage, labor to maintain) | A single line on the last slide, for example "X USD/month" computed from real token counts (2:40-2:50) |
| 10 | **Accessibility** | Keyboard-only path through approve flow; no color-only meaning; "View as table" for charts and map; axe-core shows 0 critical | Tab through the approval card once on screen (during #1) |
| 11 | **Public-records readiness** | Decisions, AI outputs and logs retrievable and exportable; retention-class column; sensitive-flag blocks precise vulnerability export | Say one sentence while exporting (#2) |
| 12 | **Licensing** | CI license scan, red list excluded, `LICENSES.md` generated | Footer line: "0 AGPL, 0 SSPL, 0 BSL, 0 ELv2 dependencies" (2:50-2:55) |
| 13 | **Privacy** | Building- and structure-level only; no student-level data; no personal data in prompts | Say it with the data-boundary slide (#5) |
| 14 | **Evals** | promptfoo suite results (15-20 cases) with pass rate, including a no-answer case and a poisoned PDF | Show the pass-rate table (2:55-3:00) |
| 15 | **Fit to how owners buy** | Pilot scope, exit plan, support model and what is *not* yet done (security review, PIA, accessibility audit) stated honestly | Closing line (2:55-3:00) |

## 3-minute demo script (adoptability beats woven into the owner story)

| Time | Beat | Adoptability item shown |
|---|---|---|
| 0:00-0:15 | Owner problem in one sentence (which bridge or school do we fix first, and who signs?) | |
| 0:15-0:30 | Dashboard: totals with provenance chips; toggle simulated off | 4 |
| 0:30-0:55 | Click a Critical finding; PDF page with highlighted box and quote | 3 |
| 0:55-1:20 | Agent proposes a work order with evidence; Approve button; engineer approves | 1, 10 |
| 1:20-1:35 | Audit log row, export | 2, 11 |
| 1:35-1:50 | Switch to inspector role: cannot approve | 7 |
| 1:50-2:05 | Priority score explained by formula and rule citation | 8 |
| 2:05-2:25 | Architecture slide: what stays in owner control | 5, 13 |
| 2:25-2:40 | Export everything; open formats; exit plan | 6 |
| 2:40-3:00 | Cost per month, license line, eval pass rate, honest "what a pilot still needs" | 9, 12, 14, 15 |

## Scoring rubric for self-review (0-2 each)

0 = absent, 1 = stated but not demonstrated, 2 = demonstrated on screen. Target 24 or more of 30. Any 0 on items 1, 2, 3, 4 caps the adoptability score regardless of the rest, because those four are the ones a public CIO will test first.

## Do not say

- "Compliant with" FedRAMP, SOC 2, WCAG, NBIS or MA public-records law. Say "designed to support".
- "Open source" for any source-available component.
- Any figure that came from a SIMULATED table without the word simulated.
- "Zero data retention" until verified on xAI's primary terms ([xai-grok](../03-open-source/ai-layer/xai-grok.md)).

## Open questions

- Will judges give credit for a 3-minute demo of audit export, or do they expect a live deployment hosted by the owner?
- Which exact roles does the owner use (BPS capital planner, MassDOT district bridge engineer) and who is the legal signer for an approved repair?
- Can we compute a defensible monthly cost before the event from real token logs, or should the line be labelled an estimate?
- Should the PROV-O JSON-LD export be a shipped feature or a README claim (time versus signal)?
