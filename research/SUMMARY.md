---
title: Research summary — open-source Foundry/AIP layer for MA schools and bridges
type: hub
domain: cross
confidence: MEDIUM
sources: [06-council/, 01-data/, 02-palantir/, 03-open-source/, 04-domain/, 05-design/, 07-cloudflare/]
related: [README.md, 06-council/architecture-decision.md, 06-council/build-plan.md]
updated: 2026-12-05
---

# Research summary

**Project:** an ontology + data + AI-agent layer in the style of Palantir Foundry/AIP, built from well-known open source, on the Grok Bot hackathon data (Boston school buildings and Massachusetts bridges).
**Researched:** 2026-12-05 · **Confidence:** MEDIUM. The data findings were re-run and are HIGH. The stack picks come from docs and were not run.

## Executive summary

Palantir's value is not the database. It is the **Ontology**: typed objects and links, plus **Actions**, which are the only governed way to change data. Every Action has parameters, validation rules, a human approver and a log. AI sits on top as a *proposer*: it queries objects, calls vetted functions and drafts actions, and a person applies them ([02-palantir](02-palantir/README.md)). No open-source project replicates that layer with any maturity ([ontology-layer](03-open-source/ontology-layer/recommendation.md)). The reliable path is to assemble it: **Postgres** as the system of record, a small registry of object, link and action types, an `action_run` state machine, and triggers that write an edit log. Each step of the action log is named in **PROV-O** terms, so every AI-extracted fact traces to page and quote, model run, and approving human ([architecture-decision](06-council/architecture-decision.md)).

The data is richer and messier than it looks. Both tracks contain **planted contradictions**, and an agent that catches them with citations is the demo:
- **Schools:** the Boston Latin Academy roof dates to 1998 in its FCA report but 2016 in the systems file. A boiler request is not MSBA-eligible.
- **Bridges:** 9 of 29 inspection pairs keep flat ratings while adding new Severe findings. Critical findings were left on 24-month cycles.

There are also traps that would make a demo say something false: the capital plan double-counts ($659.9M against $579.2M deduped), 30 stale school codes, a 1000× unit break in emissions, and packed DDMMSS coordinates ([01-data](01-data/README.md), [verification](06-council/verification.md)).

The judges weight owner impact 30%, real data 25%, execution 25% and government adoptability 20%. The council recommends one desk per track with a shared ontology. It leans **Bridges**, because the live MassDOT layer joins 200 of 200 bridges as real-data proof ([product-concepts](06-council/product-concepts.md)).

## Key findings

### Recommended stack (day 1: 3 containers + xAI)
- **PostgreSQL 16** (PostgreSQL License): objects, links, action runs, edit log. It is the only store.
- **DuckDB** (MIT): reads the CSV and SQLite files inside `load.py`. It is not a store.
- **FastAPI** (MIT): one API; its OpenAPI spec generates the TypeScript types. This is our "OSDK".
- **Pydantic AI** (MIT) on **Grok `grok-4.7`**: native xAI provider and a built-in approval step. It gets 9 narrow tools, and the agent's database role can only propose.
- **Docling** (MIT): PDF → page, bbox and character-span citations. A quote-substring validator rejects any unsupported claim.
- **Next.js + shadcn/ui + TanStack Table + MapLibre** (MIT, BSD): 4 screens, light theme, SIMULATED badges.
- **3-month additions:** dlt, dbt-core, Dagster, Pandera, LinkML, Keycloak with Cerbos and Postgres RLS, pgaudit, FastMCP, Langfuse, promptfoo.

### Expected features
**Must have:**
- A ranked review queue (inspections, or buildings).
- An object page with evidence from every source side by side.
- A contradiction flag with citations.
- Propose → approve → apply actions with an audit trail.
- SIMULATED labels.

**Should have:**
- An AI-drafted committee brief or escalation packet.
- Live MassDOT layer status checks.
- Flood and climate overlays.
- A BERDO penalty in dollars.

**Defer:** graph explorer, LinkML codegen, real SSO, multi-agency markings.

### Architecture
Raw files → `load.py` (traps fixed, 15 assertion tests) → `raw` schema → `ont` views and objects → FastAPI → agent tools and UI. Writes happen only through `action_run`, from proposed to approved to applied, which writes `edit_log` and `evidence`.
Diagrams: [architecture-decision](06-council/architecture-decision.md). Objects: [unified-ontology](06-council/unified-ontology.md). Order of work: [build-plan](06-council/build-plan.md).

### Critical pitfalls ([risks-and-pitfalls](06-council/risks-and-pitfalls.md))
1. Showing SIMULATED data as real. Simulated files reuse real names and IDs, and 167 of 251 Critical ratings are simulated.
2. A trap making a headline number false: the capital-plan duplicates, the emissions unit, enrollment double counts.
3. AI claims without a checkable citation.
4. Any write without a recorded human approval.
5. xAI data-retention terms are unclear. MA public-records law covers AI outputs and decision logs.

**License red flags:** AGPL (Metabase, Grafana, ToolJet, Twenty), BSL (lakeFS, Memgraph), SSPL (FalkorDB), ELv2 (Airbyte, Soda). Archived: Vanna, Kuzu, Chainlit, Amundsen, Oso. See [license-table](06-council/license-table.md).

### Cloudflare
- **Grok:** runs through AI Gateway's native xAI endpoint.
- **Workers AI:** lists 52 active models and does not train on prompts.
- **FedRAMP:** Cloudflare for Government is FedRAMP High since August 2026, but Workers AI, AI Gateway and Vectorize are outside that boundary.
- **Demo hosting:** cheapest is Tunnel + Access (free) in front of the laptop.
- **Fit with our stack** ([cloudflare-fit-review](06-council/cloudflare-fit-review.md)): add Cloudflare, replace nothing.
  - **Today:** Tunnel + Access to expose the laptop demo, and AI Gateway in front of Grok (change the `base_url`).
  - **Pilot:** add Access, R2 for files and Logpush.
  - **Rejected:** an all-Cloudflare stack (D1, Agents SDK, Workflows). It moves the system of record and approvals out of Postgres, and parts of it sit outside FedRAMP High.
- Catalog: [07-cloudflare](07-cloudflare/README.md).

## Implications for the build
1. **Phase 0 gate:** confirm that Grok accepts the strict extraction schema and that Docker runs. If not, fall back to Streamlit and SQLite ([build-plan](06-council/build-plan.md)).
2. **Load and trap tests before any UI.** The demo's credibility depends on the numbers being right.
3. **One desk, one track.** Use the shared ontology as a 15-second "platform" line in the pitch, not a second build.

## Confidence assessment

| Area | Confidence | Why |
|---|---|---|
| Data profiles and traps | HIGH | Re-run by the red team; one error found and fixed (30 bad codes, not 34) |
| Palantir architecture | MEDIUM-HIGH | Palantir's own docs; three pages 404'd |
| OSS picks | MEDIUM | Docs, READMEs and `gh api` metadata; nothing installed |
| Regulations (NBIS caps, BERDO limits) | MEDIUM-LOW | Secondary summaries; check the primary text before quoting |
| Cloudflare | MEDIUM | Docs read 2026-12-05; fast-moving, several betas |

## Open questions
- Which track, and team size? This decides Next.js vs Streamlit.
- Are there xAI credits, and do Grok strict schemas work with tools?
- Docling or OCR quality on the 10 scanned bridge reports (untested).
- Where is the MassDOT inspection-frequency policy (Handbook ch. 3, not in the pack)?
- Which judge pair scores which track?
- Recount the "~10 of 200" live-layer status mismatches before saying it aloud.
