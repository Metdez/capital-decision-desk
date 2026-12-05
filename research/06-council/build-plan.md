---
title: Build plan (hackathon day first, then 3-month roadmap)
type: council
domain: cross
confidence: MEDIUM
sources:
  - ./architecture-decision.md
  - ./unified-ontology.md
  - ../03-open-source/ai-layer/recommendation.md
  - ../03-open-source/data-platform/recommendation.md
  - ../03-open-source/app-layer/recommendation.md
  - ../05-design/design-direction.md
  - ../05-design/screens-to-build.md
related:
  - ./architecture-decision.md
  - ./unified-ontology.md
  - ../00-context/kickoff-transcript.md
  - ../03-open-source/ontology-layer/patterns.md
updated: 2026-12-05
---

# Build plan

GSD-style: each phase has a **goal**, **tasks**, and a **done-when** check you can run in under a minute. Stack and rationale: [ADR-001](./architecture-decision.md). Objects, links, Actions, traps: [unified-ontology](./unified-ontology.md). Time estimates are my judgement; nothing here was timed.

Roles for a team of 4 (collapse for 3; the critical path is P0 -> P1 -> P2 -> P6):
- **A. Data/DB**: `load.py`, schema, traps, derived functions.
- **B. Backend**: FastAPI, Actions, audit, auth, PROV export.
- **C. AI**: extraction, agent, evals.
- **D. UI**: Next.js app and demo script.

Scope guard: **one thin vertical slice per track beats breadth.** The slice is: *scanned or digital report -> cited findings -> agent proposes an Action -> a different person approves -> audit trail*. Bridges: inspection -> work order. Schools: building -> SOI draft. Everything else is a stretch.

---

## Part 1. Hackathon day (about 5 hours of build + 30 min demo prep)

| Clock (from start) | Phases | Who |
|---|---|---|
| 0:00 to 0:30 | P0 | all |
| 0:30 to 1:30 | P1 (A) / P2 start (B) / P3 start (C) / P5 shell (D) | parallel |
| 1:30 to 2:30 | P2 finish, P3 finish | B, C |
| 2:30 to 3:15 | P4 | C (with B) |
| 1:00 to 4:00 | P5 | D (+ B pairs) |
| 4:00 to 4:45 | P6 integration and hardening | all |
| 4:45 to 5:30 | P7 stretch / demo rehearsal | all |

### Phase 0: Setup and gates (30 min)

**Goal:** everyone can run the same stack and the three risky assumptions are tested before anything is built on them.

Tasks:
1. Repo, `docker-compose.yml` (postgres:16, api, web), `.env` with `XAI_API_KEY`. Seed data path points to `Grokathon-main/data/`.
2. **Gate 1 (Grok):** `GET https://api.x.ai/v1/models`, pick the flagship slug (expected `grok-4.7`); one call through Pydantic AI `xai:` with a Pydantic `output_type` and one tool at once ([gotchas](../03-open-source/ai-layer/xai-grok.md)). If the strict schema rejects a model, flatten it (no recursion, no circular `$ref`). If the native provider fails, use the OpenAI-compatible provider with `base_url=https://api.x.ai/v1`.
3. **Gate 2 (Docling):** run Docling on one real report (`bridges/docs/PUBLIC_inspection_reports/`) and one scan (`SIMULATED_scanned/`); record time, check that blocks carry `page` + `bbox` and the OCR text is usable.
4. **Gate 3 (Postgres):** `docker compose up postgres` works on the venue network, or choose the fallback (hosted free-tier Postgres, or SQLite with the same schema).
5. Decide UI stack by headcount (Next.js + shadcn, or Streamlit if no TypeScript developer).
6. Agree on the vertical slice and the 4 hackathon Actions ([§6 hackathon cut](./unified-ontology.md#6-action-types)).

Done when: `docker compose up` shows healthy `postgres`; a script prints a Grok response with parsed Pydantic output; Docling prints page and bbox for a real PDF; the decisions are written in the README. If Gate 2 fails on scans, switch the scan path to "page PNG -> Grok vision, page-level citation" and note it.

### Phase 1: Load the data and fix the traps (60 min, role A)

**Goal:** typed, keyed, provenance-labelled tables for both tracks, with the documented traps handled and tested.

Tasks:
1. `schema.sql`: schemas `raw`, `ont`, `audit`. Tables: `asset`, `bridge`, `school_building`, `school`, `component` (+ `bridge_element`, `building_system`), `assessment`, `component_rating`, `finding`, `work_order`, `crew`, `cost_estimate`, `capital_project`, `weather_event`, `energy_report`, `document`, `evidence`, `extraction_run`, `actor`, `action_run`, `edit_log`, registry tables. Every object table has `provenance text check (provenance in ('PUBLIC','DERIVED','SIMULATED'))`.
2. `load.py`: DuckDB reads CSV/SQLite/TXT (`all_varchar`, `latin-1` for BuildBPS), casts, writes `raw.*` then populates `ont.*`. Apply the ingestion rules from [§5](./unified-ontology.md#5-data-traps-to-handle-at-ingestion): at minimum X1, S1, S2, S3, S4, S8, B1, B2, B3, B4, B5, B6, B9, B10. Load statewide NBI (5,311) as PUBLIC alongside the 200.
3. Derived-property SQL views/functions: `is_poor`, `inspection_due`, `fci`, `immediate_cost`, `priority_score` (returns components).
4. `tests/test_traps.py`: about 15 assertions (examples: 200 bridges and 141 buildings; `lowest_rating` reproduces `BRIDGE_CONDITION` on all 200; FY27 BPS budget grouped = $579.2M not $659.9M; `BPS-022C` lon < 0; 154 of 200 `DATE_OF_INSPECT_090` parse to a valid month; structure number from a public report resolves to a row).
5. Registry seed: `object_type`, `property_def` (provenance, source file and column, formula), `link_type` (join SQL), `action_type`.
6. Append-only `edit_log` and the generic `log_edit()` trigger on mutable `ont` tables; revoke update/delete on `edit_log`. **Smoke-test this SQL**; `patterns.md` states it never ran.

Done when: `pytest tests/test_traps.py` is green; `select count(*)` per object matches the unified-ontology counts; an `update` on a `ont` table writes one `edit_log` row; `property_def` has a provenance label for every column in `ont`.

### Phase 2: API, Actions, approval and audit (60 min, role B; overlaps P1)

**Goal:** the only write path is a validated, approved Action; every write is attributable.

Tasks:
1. FastAPI skeleton: `GET /ontology`, `GET /objects/{type}` (whitelisted filter operators, parameterized SQL), `GET /objects/{type}/{id}`, `GET /objects/{type}/{id}/links/{link}`, `GET /metrics/{name}`.
2. `Action` base class: `Params` (Pydantic), `check()` returning `[{rule_id, passed, message, citation}]`, `apply()`. Implement the 4 hackathon Actions with rule ids from the [handbook rules](../01-data/bridges/docs/inspection-rules.md) and the MSBA rules.
3. `POST /actions/{type}/propose`, `POST /actions/runs/{id}/decide`: one transaction; `SET LOCAL app.actor`, `app.action_run_id`; re-validate at apply; `CHECK (decided_by <> proposed_by)`.
4. Roles: 4 seeded personas plus the `agent` service principal; Postgres role `agent_role` has `SELECT` on `ont` views and `INSERT` on `action_run` only. Server resolves the user from `X-Demo-User` and checks `can(role, action_type)`.
5. `GET /audit` (timeline, filterable by object) and `GET /prov/action_run/{id}` (JSON-LD with `prov:` terms per the [mapping](./architecture-decision.md#prov-o-mapping-what-audit-means-in-tables)).
6. pytest: agent role cannot update `ont`; proposer cannot approve; failing rule blocks propose; approve of a stale proposal re-validates and fails; `edit_log` rows carry `action_run_id`.

Done when: `curl` can propose -> approve as a second user -> object changed -> `/audit` shows 1 run and N edit rows with before/after; the 4 pytest invariants pass.

### Phase 3: Document extraction with citations (45 to 60 min, role C; overlaps P2)

**Goal:** a PDF becomes `Assessment` + `Finding` + `Evidence` rows, each citing page and bbox, with unverifiable quotes caught.

Tasks:
1. `ingest_pdf.py`: Docling -> blocks stored in `document_block(doc_id, page, block_id, bbox, text)` and page PNGs; `document.sha256`.
2. `extract.py`: Pydantic AI agent with `output_type` = the inspection schema ([bridges](../01-data/bridges/docs/inspection-extraction-schema.md)) reduced to the slice fields (bridge identity, inspection date and type, Items 58-62 ratings, deficiencies with severity, urgency, quantity, unit, **`quote` + `block_id` per value**). Same for one FCA ([schools](../01-data/schools/docs/fca-extraction-schema.md)) if time.
3. Output validator: whitespace-normalised substring check of `quote` inside the cited block; retry once; otherwise mark `needs_review`. Rule checks R3 (severity/urgency), R5 (rating crossing 4 or 3), R12 flagged, not fixed.
4. Resolve `structure_number_008` (strip hyphens) to a Bridge; unresolved goes to `needs_review`.
5. **Pre-run** on a curated set: 6 bridge reports (2 PUBLIC, 3 SIMULATED digital, 1 SIMULATED scanned including one with R3 mismatch, such as `B-16-061`) and 3 FCAs; cache outputs in the repo. Record `extraction_run` with model id, prompt hash.
6. `GET /documents/{id}/page/{n}` returns the page PNG; `GET /evidence/{id}`.

Done when: for each curated doc, `select count(*) from finding where status='needs_review'` > 0; 100% of accepted-for-review findings have a span evidence whose quote is found in its block (a SQL check); the scanned report produces text via OCR or the vision fallback; provenance is `SIMULATED` where applicable.

### Phase 4: Agent with grounded tools (45 min, role C with B)

**Goal:** a Grok agent that answers with citations and can only *propose* Actions.

Tasks:
1. Nine tools generated from the registry: `describe_ontology`, `search_objects`, `get_object`, `get_linked_objects`, `run_metric`, `search_documents` (Postgres `tsvector`), `get_evidence`, `propose_action`, `get_action_status`. Tools execute as the calling user.
2. System prompt = the **answer contract**: every claim has `evidence:[ids]`; label PUBLIC/DERIVED/SIMULATED; if nothing retrieved, say so; never present SIMULATED as real; never claim an Action ran, only that it was proposed.
3. `output_type = Answer{blocks[], citations[], proposals[]}`; `POST /agent/chat` returns it as JSON.
4. Two scripted scenarios you will demo: (Bridges) "Which Poor bridges in District 6 have an overdue inspection and a post-flood finding? Propose a work order for the worst." (Schools) "Which buildings should we put forward for an Accelerated Repair SOI for roofs, and why?" Check the Schools answer excludes Vacant/Closed buildings and states SIMULATED condition data.
5. promptfoo: 10 cases (`xai:grok-4.7`): 3 refusal/grounding (no data -> "I don't know"), 3 citation-present, 2 simulated-labelling, 2 "agent never claims execution".

Done when: both scripted questions return cited answers with no uncited numbers (spot-check 5 claims against rows); `propose_action` creates a `proposed` run visible in the API; the agent attempting a direct update fails at the DB role; promptfoo suite >= 8 of 10 green.

### Phase 5: App UI (90 to 120 min, role D, starts at 1:00)

**Goal:** four screens that make ontology, evidence and sign-off visible. Light theme per [design direction](../05-design/design-direction.md).

Tasks:
1. Shell: shadcn Sidebar + top command palette (cmdk) + persona switcher (top right; this is "auth" for the demo).
2. **Explorer + map** (TanStack Table with faceted filters and a MapLibre panel; toggle Bridges / Schools). Provenance badge component used everywhere; condition-scale colours always paired with number.
3. **Object drawer** (right sheet, same component for Bridge and SchoolBuilding): properties with badge and "how computed" popover, linked objects, assessments and findings, **History tab** from `edit_log`.
4. **AI panel + approval card:** chat with citation chips; proposals render as a card with parameters, rule-check list (pass/fail with handbook or CMR citation), evidence chips, Approve / Request changes / Decline (disabled for the proposer).
5. **Document viewer:** PDF.js page image with a bbox overlay opened from any citation chip; findings list beside it; accept/override per finding.
6. **Audit timeline** screen (per object and global) with "Export PROV JSON-LD".
7. Print stylesheet for a one-page "Repair decision memo" (Bridges) or committee brief (Schools) if time.

Done when: a screenshot walk of the demo script works end to end with seeded data; every number on screen has a provenance badge; clicking a chip opens the highlighted page; the approve button is disabled for the proposer.

### Phase 6: Integration and hardening (45 min, all)

**Goal:** the demo path never breaks.

Tasks:
1. Seed script resets DB to a known state (`make reset && make demo-data`), including the cached extractions and two prepared proposals.
2. Dry-run the demo twice on the venue network; record a 90-second fallback video.
3. Failure modes: xAI timeout (cached answer for the two scripted questions with a "cached" flag), Docling slow (pre-extracted), Postgres down (reset script).
4. README: architecture diagram (Diagram A), "what is real vs simulated", how Actions and audit work, limitations.

Done when: two clean consecutive runs of the demo script; reset takes under 2 minutes; README lists SIMULATED surfaces.

### Phase 7: Stretch, in this order, only if P6 is done

1. PROV-O JSON-LD export screen and one-line `prov:` explanation (30 min).
2. Rule-check panel for `EscalateCriticalFinding` showing the escalation chain from the handbook (Mermaid in UI).
3. Second extraction family (FCA or meeting minutes) on the Schools side.
4. `ScheduleCrew` Action with the winter rule (small, visual, memorable).
5. Statewide toggle (5,311 bridges) with the bias note (B12).
6. Dark mode only if someone asks.

### Demo script (3 minutes)

1. "Two owners, one ontology": map toggle, provenance badges, trap callout (34 stale DESE codes).
2. Upload or open a scanned inspection; show cited findings; click a chip -> page with box.
3. Ask the agent the Bridges question; show the proposed work order card with rule checks.
4. Switch persona to the district engineer; approve; show audit timeline and PROV JSON-LD.
5. Schools: SOI question; the agent refuses Vacant buildings, labels simulated evidence; draft SOI; "no auto-submit, signatures are human."
6. Close on the adoptability claim: agent role cannot write, approver != proposer, every change attributable.

### Risk register (hackathon)

| Risk | Likelihood | Mitigation |
|---|---|---|
| Grok strict schema rejects our Pydantic model | medium | Gate 1; flatten models; fall back to JSON mode with validation |
| Docling OCR poor on scans | medium | Gate 2; vision fallback with page-level citation |
| Docker unavailable | low to medium | Hosted Postgres or SQLite fallback chosen in P0 |
| Trigger/PLpgSQL bugs (untested SQL in `patterns.md`) | medium | Tests in P1/P2; keep triggers generic and tiny |
| UI slips | high | Cut to Explorer + drawer + approval card; do the document viewer last |
| Scope creep to second extraction family | high | Stretch list is ordered; P6 gate |

---

## Part 2. Three-month roadmap (pilot with one agency, one track first)

Assume 2 to 3 engineers plus an owner-side domain lead. Twelve weeks, six two-week phases. Choose the first track by owner access (the owner questions in [schools](../01-data/schools/owner-questions.md) and [bridges](../01-data/bridges/owner-questions.md)); the second track reuses the spine. Each phase ends with a demo to the owner.

### Phase M1 (weeks 1-2): Discovery, security envelope, and productionise the slice

**Goal:** the hackathon slice runs on real owner data with real identities, and the security/privacy envelope is agreed.

Tasks:
1. Interview 5 owner users per role (inspector, DBIE, facilities supervisor, capital planner); answer the open questions on who is system of record and who signs what; fix the Action list and thresholds.
2. Replace persona picker with **Keycloak** OIDC; map groups to roles; agent service principal.
3. Move DDL to Alembic migrations; CI (pytest, lint, registry-vs-schema test).
4. Threat model and data classification: PII (inspector names, resident comments), model-hosting constraints, xAI retention/ZDR position, where the data may live (see Cloudflare placeholder in the ADR).
5. Procurement pack v0: dependency list with licenses (psycopg LGPL flagged), SBOM generation, architecture diagram.

Done when: an owner user logs in with SSO and approves a real draft Action; CI green; written data-classification and hosting decision; owner confirms the Action list.

### Phase M2 (weeks 3-4): Pipelines, lineage, contracts

**Goal:** data refreshes itself and every table has a contract and a lineage.

Tasks:
1. **dlt** connectors: NTAD NBI/ArcGIS (statewide 5,311), MassDOT bridge layer, NWS storms, BERDO, Boston CKAN capital plan, MSBA lists; incremental loads with load ids.
2. **dbt-core** models for `ont` and derived properties; dbt tests replace the P1 assertions (unique, not null, relationships, accepted_values, custom trap tests).
3. **Dagster** assets, schedules, asset checks; **Pandera** contracts per object type.
4. Provenance carried through as a dbt tag and a column; simulated sources swap to real feeds behind the same interface (design rule from the schools ontology draft: connector for CMMS and consultant FCAs).
5. Registry authored in **LinkML** (spike first: verify the Postgres DDL path via SQLAlchemy/Alembic); generate Pydantic, JSON Schema, JSON-LD context.

Done when: a nightly Dagster run refreshes NBI and storms with green checks; breaking a source column fails a check, not the app; `linkml` generates the models the API imports; lineage graph visible.

### Phase M3 (weeks 5-6): Extraction at scale with a review queue

**Goal:** all documents of the first track extract with human review of low-confidence items.

Tasks:
1. docling-serve behind a queue (Dagster sensor or simple worker); OCRmyPDF archival copy; page PNG store.
2. Extraction families and schemas versioned; per-field confidence; review queue UI (side-by-side PDF and extracted fields; accept/override logged as `OverrideAIExtraction`).
3. Eval set from owner-approved extractions (100+ fields): promptfoo in CI with field-level accuracy and citation-validity metrics; Langfuse traces (decide on hosting weight).
4. Change detection between consecutive inspections and FCAs ([change-detection](../01-data/bridges/docs/change-detection.md)): a "rating dropped across 4 or 3" task for the DBIE (R5).
5. Model router (Grok default, one alternate for resilience), prompt hash recorded.

Done when: >= 95% of accepted fields have valid span evidence; measured extraction accuracy reported against owner-labelled set; reviewers clear a 50-document backlog in the queue; rerun reproduces results (same prompt hash, same output on cached model version where possible).

### Phase M4 (weeks 7-8): Policy, two-person rule, tamper-evident audit

**Goal:** government-grade approvals and audit.

Tasks:
1. **Cerbos** policies for every Action (role x action x resource attributes such as district, owner, cost); unit-tested policies; decision logs kept.
2. Postgres **RLS** by district/owner and classification tags; read-only agent role verified by tests; **pgaudit** on.
3. Two-person approval above owner-set cost; delegation and expiry; reason codes; undo/compensating Actions.
4. Hash-chained `edit_log` plus periodic anchor export; audit export to SIEM/object store; retention policy.
5. Security review of the agent surface: prompt-injection tests via document text (documents are untrusted input), output filtering, tool allowlists.

Done when: policy test suite green; a red-team script of injection attempts cannot cause a write; an auditor can reconstruct any change from `audit` tables alone; owner signs the Action matrix.

### Phase M5 (weeks 9-10): Second track, map/graph, MCP, retrieval

**Goal:** prove the unified ontology by adding the second track and opening the tool surface.

Tasks:
1. Load the second track through the same spine (Assessment, Finding, WorkOrder, CostEstimate, CapitalProject); add missing Actions; reuse approval UI.
2. FastMCP server exposing the same tools with per-user permissions (so agency staff or other agents can use them).
3. pgvector + BM25 retrieval over document blocks with a local embedder; optional cross-document summarisation over minutes.
4. FloodZone and spatial signals (PostGIS if needed): FEMA NFHL, Boston Climate Ready; React Flow lineage/ontology graph screen; Superset for analyst dashboards (if the agency wants them).
5. Performance: indexes, `EXPLAIN` on top queries, pagination, caching for metrics.

Done when: a cross-track question is answered with citations on both tracks; MCP client can propose but not approve; p95 object query < 300 ms on statewide data.

### Phase M6 (weeks 11-12): Pilot hardening and handover

**Goal:** an agency team can run, audit and extend it.

Tasks:
1. Usability testing with 5 owner users; fix top 10 issues; accessibility pass (WCAG AA target, colour-blind check of the condition scale).
2. Ops: backup/restore drill, monitoring, runbooks, deploy pipeline, secrets handling.
3. Documentation: data dictionary from the registry, Action catalogue with rule citations (re-verify regulation text against primary sources), user guide, model card (what the agent can and cannot do), limitations and bias note (e.g. subset vs statewide).
4. Procurement pack v1: licence report, SBOM, privacy impact assessment, model-hosting statement.
5. Decision on scale-out: lake storage, Dolt/TerminusDB for scenarios, OpenMetadata, more agencies.

Done when: restore drill passes; pilot users complete their top 3 tasks unaided; documentation reviewed by the owner; written go/no-go with measured outcomes (time saved per inspection review or SOI draft, accuracy, approval rate).

### Roadmap risks

| Risk | Mitigation |
|---|---|
| Owner constraints on model hosting or data location | Decide in M1; model router; evaluate ZDR; Cloudflare placeholder in the ADR |
| Regulation text was taken from secondary summaries | Re-verify against primary text in M1/M6; show citation and "verified on" date in the UI |
| Real data lacks the simulated assumptions (CMMS, FCA) | Build connectors in M2; keep SIMULATED labels until replaced |
| Extraction accuracy on real scans | Measure in M3; stay human-in-the-loop; do not auto-accept |
| Custom Action engine becomes a product | Keep it to 4 files; revisit ObjectStack/other platforms at M6 with real requirements |

## Open questions

- Which track is first in the pilot, and which owner (MassDOT district, BPS Facilities, City Capital Planning) is the sponsor?
- Hosting: agency cloud, state-approved cloud, or Cloudflare (see the ADR placeholder)? It affects M1 and M4.
- Does the agency require a specific SSO/IdP and audit sink (SIEM) format?
- Are real CMMS/work-order and FCA feeds available, so SIMULATED sources can be retired?
- Who owns the Action matrix and thresholds (cost caps, two-person rule), and who reviews regulation-derived rules?
- Time budget assumptions: are the 5-hour phase estimates realistic for the team's stack familiarity? Re-plan at the end of P1.
