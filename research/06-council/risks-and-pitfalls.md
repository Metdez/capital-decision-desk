---
title: Risks and pitfalls (hackathon build vs real pilot), ranked
type: council
domain: cross
confidence: MEDIUM
sources: [../01-data/schools/data-traps.md, ../01-data/bridges/README.md, ../01-data/schools/docs/README.md, ../02-palantir/use-cases/procurement.md, ../02-palantir/platform/security-model.md, ../03-open-source/ai-layer/xai-grok.md, ../04-domain/standards/prov-o.md, ../04-domain/standards/recommended-alignment.md, ../04-domain/external-data/top-10.md, https://www.mass.gov/info-details/the-massachusetts-public-records-law]
related: [./license-table.md, ./gov-adoption-checklist.md, ../00-context/README.md]
updated: 2026-12-05
---

# Risks and pitfalls

Perspective: public-sector CIO, procurement officer and privacy counsel. Score = Impact (1-5) x Likelihood (1-5). **Day** = hackathon build and demo. **Pilot** = a real 3-month deployment with a city/state owner. "Phase" names the build phase that should own the fix: P0 ingest and labels, P1 ontology and actions, P2 AI agent, P3 UI and demo, P4 pilot hardening.

Legal and procurement statements not backed by a vault file are `(unverified)` and need counsel; the Massachusetts items come from my memory of the statutes plus the Mass.gov page above.

## Ranked top pitfalls

| Rank | Pitfall | Day | Pilot | Score day / pilot | Phase |
|---|---|---|---|---|---|
| 1 | Simulated data shown as real condition | 5x5 | 5x4 | 25 / 20 | P0, P3 |
| 2 | Data traps make a headline number false | 5x5 | 4x4 | 25 / 16 | P0 |
| 3 | AI answer without a checkable citation (hallucination) | 5x4 | 5x4 | 20 / 20 | P2 |
| 4 | Agent action without a recorded human sign-off | 4x3 | 5x3 | 12 / 15 | P1, P3 |
| 5 | LLM data retention and vendor terms unverified (xAI) | 2x3 | 5x4 | 6 / 20 | P4 |
| 6 | Public-records law: AI outputs and decision logs are discoverable | 2x2 | 5x5 | 4 / 25 | P4 |
| 7 | Copyleft or source-available component in the stack | 3x3 | 4x3 | 9 / 12 | P0 |
| 8 | Accessibility (WCAG 2.1 AA / Section 508) | 3x4 | 4x5 | 12 / 20 | P3, P4 |
| 9 | Demo depends on a live model, live network or live API | 5x3 | 2x2 | 15 / 4 | P3 |
| 10 | Archived, stale or one-maintainer dependency | 2x3 | 4x4 | 6 / 16 | P0, P4 |
| 11 | Security: agent has write access, keys in repo, prompt injection from documents | 3x3 | 5x4 | 9 / 20 | P1, P2, P4 |
| 12 | Procurement: no cost model, no exit plan, no hosting story | 3x4 | 5x4 | 12 / 20 | P4 |

## 1. Simulated data presented as real

- **Why it ranks first:** SIMULATED files reuse real school and bridge names and ids ([data-traps #21](../01-data/schools/data-traps.md)). Three of 18 building systems are invented in all 141 rows and 167 of 251 Critical ratings are simulated ([#5](../01-data/schools/data-traps.md)). Work orders (3,043 bridges, schools too), crews, FCA PDFs, minutes, enrollment projections and cost options are all synthetic. Judges score "works on real data" at 25%; a claim like "Boston has 251 critical building systems" is false.
- **Warning signs:** a number on screen with no provenance chip; an agent answer that mixes a real BERDO figure and a simulated work order in one sentence; a map that colors by `CONDITION` without saying the basis is `Simulated`.
- **Prevention:** `provenance` column (PUBLIC/DERIVED/SIMULATED) on every table and every extracted fact ([prov-o](../04-domain/standards/prov-o.md)); UI chip on each value; agent tool results carry the label and the system prompt forbids dropping it; hard-coded SIMULATED banner on any screen that uses them; report real-anchored and invented systems separately. Keep one "real vs simulated disagree" slide ([top-10](../04-domain/external-data/top-10.md)).
- **Phase:** P0 labels in the loader, P3 chips and banner. Test: a promptfoo case that asks for a "critical count" and fails if the answer lacks the label.

## 2. Data traps that make the demo say something false

Highest-damage items, with source evidence (full lists: [schools](../01-data/schools/data-traps.md), [bridges](../01-data/bridges/README.md)):

| Trap | False statement it produces | Fix at ingest |
|---|---|---|
| Enrollment double counts (47,703 vs 41,711 distinct vs DESE 44,416) | wrong per-student ratios | dedupe on `DESE_SCHOOL_CODE` |
| Capital plan budget repeated per location ($659.9M vs $579.2M real) | inflated capital need; the README itself quotes the inflated figure | group by `project_number` |
| GHG unit (kg vs t, 1,000x jump 2021 to 2023) | emissions 1,000x too high or low | treat 2023 as kg (inferred, flag it) |
| "Not Present" 2015 turned into Poor/Critical (122 rows) | "sprinklers failed" when they never existed | show as "absent" |
| Vacant/closed buildings carry full cost options and work orders | agent recommends capital for empty buildings | status filter + human confirm |
| 34/141 DESE crosswalk wrong; 30 buildings lose enrollment | missing schools in a ranking | `SchoolCrosswalk` human-confirmed |
| `FCI_SIM` is derived from the same systems rows | FCI cited as a second, independent signal | label as derived |
| Work orders do not track condition | "work orders validate the ratings" | do not claim correlation |
| Bridges: history join key, MMYY dates, DDMMSSss lat/long, literal quotes, `N` ratings | wrong inspection dates and map points | decode at ingest ([nbi-code-decoder](../01-data/bridges/nbi-code-decoder.md)) |
| Bridges: orphan crew `D1-BRG3`, 31 reseals in winter blackout | schedule recommends impossible work | validation test, surface as finding |
| FEMA NFHL empty for 60 Western MA bridges | "no flood risk" when there is just no data | treat empty as unknown |
| MassDOT live layer disagrees with NBI for about 10 bridges | stale posting/closure shown | prefer live layer, show both |
| 200 bridges not a random sample (2x Poor, no districts 2, 3, 5) | statewide claims | say "this 200", never "Massachusetts" |
| Bridge names exist only in PDFs | invented names from `FACILITY_CARRIED_007` | never synthesize names |
| SQLite columns all TEXT; BuildBPS not UTF-8; LON sign flip on `BPS-022C` | text-sort errors, map point in wrong hemisphere | cast and force negative |

- **Warning signs:** a total on screen that was not reconciled to a second source; any figure the team cannot re-derive with a SQL query in under a minute.
- **Prevention:** a `data_health` dbt/Pandera test for each row of the table above, shown in the lineage view; the demo quotes only numbers that pass.
- **Phase:** P0.

## 3. AI hallucination without citations

- **Risk:** Grok answers fluent claims about inspection or FCA PDFs. FCA reports include a planted contradiction (BPS-049 roof, minutes contradict FCA, [fca-reports-simulated](../01-data/schools/docs/fca-reports-simulated.md)); a model that smooths it over looks confident and is wrong. Scanned PDFs may be image-only; Files-API OCR is undocumented ([xai-grok](../03-open-source/ai-layer/xai-grok.md)).
- **Warning signs:** extracted value with no page or bbox; quote that is not a substring of the page text; a confidence number with no calibration; agent answers that never say "not found".
- **Prevention:** structured outputs with `source_doc`, `page`, `quote`; substring validator rejects any field whose quote is not in the Docling text; "I could not find this" is a valid typed answer; promptfoo suite of 15-20 cases including the BPS-049 contradiction and a no-answer case; show page image with highlighted box next to every extracted fact.
- **Phase:** P2. Pilot: Ragas faithfulness on a held-out set, error rate published to owner.

## 4. No recorded human sign-off

- **Risk:** the adoptability criterion (20%) names human sign-off and auditability. An agent that "applies" anything, even in a demo, reads as unsafe to a CIO.
- **Prevention:** agent role is read plus `propose_action` only; approvals are rows with `proposed -> approved|rejected -> applied`, signer identity, timestamp, model id, prompt version, evidence ids; UI shows a disabled "Apply" until a human approves; two-person rule above a cost threshold for pilot.
- **Warning signs:** any code path where the model's tool call directly writes an Object.
- **Phase:** P1 schema, P3 approval card. See [gov-adoption-checklist](./gov-adoption-checklist.md).

## 5. LLM data retention and privacy (xAI terms)

- **Facts in the vault:** third-party trackers say 30-day default retention, no training on API data without permission, Zero Data Retention (ZDR) available to team admins (turning it on disables stored responses, Files, Collections, Batch), US-only processing. One source says ZDR is enterprise-only. **Sources conflict; docs site was re-branded; not verified against the primary terms** ([xai-grok](../03-open-source/ai-layer/xai-grok.md)).
- **Risks:** (a) uploading a non-public document (real FCA, personnel, security-sensitive bridge detail) to a vendor under unreviewed terms; (b) Files API and attachment search store documents server-side; (c) server-side tools (web/X search) send queries off-platform; (d) model slugs retire silently (`grok-beta`, `grok-3` redirect), so behavior drifts; (e) no embedding model, so a second vendor appears.
- **Day:** all inputs are public or simulated, so exposure is low. Say that out loud, and do not upload anything non-public.
- **Pilot prevention:** primary-source read of xAI DPA and ZDR terms before any owner data; ZDR on; no Files API (send extracted text chunks instead); disable server-side search tools; model router so Grok is swappable and a self-hosted open-weight fallback exists; send no student-level or personal data; pin model slug and log it per call; owner-controlled keys.
- **Phase:** P4. Day: a one-line "data classification: public/simulated only" banner.

## 6. Public-records law (Massachusetts)

- **Statute `(unverified, from memory; counsel to confirm)`:** M.G.L. c. 66 s. 10 and c. 4 s. 7(26) define public records broadly as any documentary material made or received by a government employee in the course of official duties, regardless of form; exemptions are narrow and the agency bears the burden. Records retention follows the state Records Conservation Board schedule; personal data is also covered by Fair Information Practices Act, c. 66A. Source starting point: [Mass.gov Public Records Law](https://www.mass.gov/info-details/the-massachusetts-public-records-law).
- **Implications for an AI system:**
  1. **AI outputs** an official relies on (a ranked repair list, a draft work order, a memo) are likely public records. They must be retrievable, with the inputs that produced them.
  2. **Decision logs** (who approved, why, model version) are records. That is good: the audit log is the compliance artifact. Design it to be exportable as CSV/JSON/PDF.
  3. **Prompts and chat transcripts** that an employee types may be records too. Do not log casually, and do not delete casually; decide a retention rule up front.
  4. **Exemptions** exist for security-sensitive infrastructure detail (for example bridge vulnerability and scour-critical specifics) and personal privacy `(unverified)`. The agent must not auto-publish them.
  5. **Vendor-held records:** if xAI or a host retains prompts, records may sit outside owner control; ZDR and owner-held logs resolve this.
  6. Predictive or ranking output that is a "draft" may still be producible on request, with a possible deliberative-process exemption `(unverified)`.
- **Prevention:** append-only `decision_events` and `ai_calls` tables in the owner's database; one-click export; a retention-class column; a "sensitive (CIP/security) flag" that blocks the export of precise vulnerability details; owner, not vendor, holds keys.
- **Phase:** P4; on the day show the export button and say the sentence.

## 7. Licenses

See [license-table](./license-table.md). Day risk is low because internal demos tolerate AGPL; pilot risk is real because government counsel will scan dependencies.

- **Avoid:** AGPL (Metabase, Grafana, ToolJet, Teable, Twenty, OpenFoundry forks), SSPL (FalkorDB), BSL (Memgraph, lakeFS), ELv2 (Airbyte, Soda, dbt Fusion; Phoenix only internal), GPL (Neo4j CE, Budibase), source-available (NocoDB, Directus, Open WebUI), unlicensed repos.
- **Subtle ones:** model weights licenses (Marker, Surya), Langfuse `ee/`, AG Grid enterprise, WrenAI AGPL-reserved modules, PostGIS GPL-2.0.
- **Warning signs:** `npm i` of a package nobody checked; a "free" Docker image of a vendor open-core product.
- **Prevention:** license scan in CI; red list in the README.
- **Phase:** P0 (choose), P4 (scan and attest).

## 8. Accessibility (WCAG / Section 508)

- **Why it matters:** public owners need ADA Title II and Section 508-style conformance. The US Title II web rule sets WCAG 2.1 AA as the target, with compliance dates in 2026 and 2027 depending on population `(unverified, verify dates)`. Massachusetts ITD has an enterprise accessibility standard `(unverified)`. Map-and-graph-heavy UIs are the classic failure.
- **Likely failures:** color-only condition ratings (red/amber/green), canvas graph and map with no text alternative, hover-only tooltips, AI chat without live regions, drag-and-drop schedule with no keyboard path, low-contrast dark Palantir-style theme, charts with no data table.
- **Prevention:** shadcn/Radix primitives (keyboard and ARIA built in, from the design patterns); pair every color with an icon or label; every chart and map has a "View as table" toggle; focus-visible; run `axe-core` in CI and show 0 critical violations; keyboard-only run of the approval flow; a VPAT-style one-page statement as a pilot deliverable (not claimed as certified).
- **Phase:** P3 (build in), P4 (audit).

## 9. Demo fragility

- Live Grok call fails or slows (reasoning models are slow; examples use long timeouts), ArcGIS endpoints rate-limit, Wi-Fi at the venue is bad.
- **Prevention:** pre-compute and cache all extractions and the three demo conversations; record golden agent traces; a "replay mode" switch; local DuckDB file; all map tiles and external data cached; a 90-second backup video. Never demo a first-run Docling OCR.
- **Phase:** P3.

## 10. Archived or abandoned dependencies

Already archived/stale in the vault: Vanna (archived), Chainlit (archived 2026), Amundsen, Oso (archived 2026-10), Kuzu (archived), Gel/EdgeDB (wound down), official Postgres/SQLite MCP (archived 2025), agent-inbox/OAP (archived), Tremor, nano-graphrag (stale). Young single-vendor risk: ObjectStack (112 stars, <1 year), foundry-ontology-open (123 stars), Helix Foundry. Acquisition risk: dbt Labs and SQLMesh owned by Fivetran (licensing may change).

- **Prevention:** prefer boring (Postgres, DuckDB, React); pin versions and commit a lockfile; record for each dependency last release date and bus factor in the license table; keep ontology in plain SQL/LinkML so no framework owns it; exit plan = export to Postgres dump + CSV + JSON-LD.
- **Phase:** P0, P4.

## 11. Security

- **Agent over-privilege:** DB role with write; MCP server exposes arbitrary SQL. Prevention: read-only DB role, six narrow tools, no free-form SQL tool (text-to-SQL products rejected).
- **Prompt injection via documents:** scanned PDFs and minutes are untrusted text; an instruction inside a PDF could steer the agent. Prevention: treat document text as data, never as instructions; schema-constrained outputs; no tool that can write without human approval; test with one poisoned PDF.
- **Secrets:** `XAI_API_KEY` in the repo or in screenshots. Use env vars and a `.env` in `.gitignore`; rotate after the event.
- **Auth:** the demo has no login, which a CIO notices. Prevention: show two roles (inspector, engineer approver) with Cerbos or plain-Python checks; row-level security in Postgres at pilot; SSO (SAML/OIDC, Keycloak or the owner's IdP) at pilot.
- **Cube dev mode disables auth, Graphiti MCP has no auth:** do not expose them.
- **Palantir contrast:** Foundry offers markings, restricted views, Checkpoints ([security-model](../02-palantir/platform/security-model.md)); our stack should name which parts it approximates and which it does not.
- **Phase:** P1, P2, P4.

## 12. Procurement fit

- **Facts:** Palantir sells at seven figures per year, often sole-source; criticism centers on opacity, lock-in and data-ownership of derived insight ([procurement](../02-palantir/use-cases/procurement.md)). MA rules and thresholds (COMMBUYS, ITD, Chapter 30B for municipal) were **not researched** in the vault; `(unverified)`: municipal purchases usually follow M.G.L. c. 30B with dollar thresholds that decide how many quotes or an RFP are required; state agencies use COMMBUYS and ITD review.
- **Pitfalls:** no cost-to-run number; no hosting plan (FedRAMP/GovRAMP-capable cloud, data residency); no exit plan; support story "the hackathon team"; claiming compliance (FedRAMP, SOC 2, WCAG, ISO 55000) the build does not have.
- **Prevention:** a one-page TCO (cloud, model tokens, labor) with a monthly number; named open formats and a documented export; say "aligned with", never "compliant with"; list what a pilot would still need (security review, privacy impact assessment, accessibility audit, records retention rule, support SLA); fit under small-purchase thresholds `(unverified)` by pitching a time-boxed pilot.
- **Phase:** P4; on the day, a slide plus the cost line in the demo.

## Hackathon-day ranking (top 5 to defend)

1. Provenance chip on every number (pitfalls 1, 2).
2. Citation with page image and quote check on every AI claim (3).
3. Approval card and audit log you can export (4, 6).
4. Cached replay mode (9).
5. One-slide cost, license and exit story (7, 10, 12).

## Open questions

- Which MA body governs a Boston Public Schools software pilot (City of Boston procurement vs BPS vs MSBA grant rules) and is a city-held AI output a public record before it is approved?
- What does the xAI primary DPA actually say on retention, ZDR availability and sub-processors; does the hackathon key sit under different terms?
- Are exemptions for critical-infrastructure vulnerability detail (bridge scour, security) available under the MA statute, and who decides what the agent may print?
- Who verifies the WCAG deadline dates and the MA ITD accessibility standard cited here from memory?
- Is there a record-retention schedule for AI prompts and drafts, or does the owner need to create one?
