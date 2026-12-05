---
title: Cross-agent contradictions and which side is right
type: council
domain: cross
confidence: MEDIUM
sources: [../03-open-source/ai-layer/recommendation.md, ../03-open-source/app-layer/recommendation.md, ../03-open-source/data-platform/recommendation.md, ../03-open-source/ontology-layer/recommendation.md, ../04-domain/standards/recommended-alignment.md, ../02-palantir/platform/README.md, ../02-palantir/use-cases/README.md]
related: [verification.md, vault-hygiene.md, ../03-open-source/ontology-layer/comparison.md, ../03-open-source/data-platform/comparison.md]
updated: 2026-12-05
---

# Contradictions between agents

Read the four 03-open-source recommendations, the 04-domain alignment, the two 02-palantir hubs, and compared star counts and licence claims across files by grep. Nothing here was installed; "right" means best supported by the files and the hackathon constraints (1 day, 2 owners, adoptable in government).

## A. Real disagreements

| # | Topic | Side 1 | Side 2 | Who is right |
|---|---|---|---|---|
| 1 | **System of record for Objects, Links, proposals** | [data-platform](../03-open-source/data-platform/recommendation.md): **DuckDB** as the single analytic store, ATTACH the SQLite DBs; [ai-layer](../03-open-source/ai-layer/recommendation.md): FastMCP tools over a **DuckDB** file | [ontology-layer](../03-open-source/ontology-layer/recommendation.md): **Postgres** + PostgREST for typed API, Actions as functions, edit_log triggers. Data-platform defers Postgres to the 3-month pilot | **Both, split by job.** DuckDB for read-only analytics and agent queries; Postgres or SQLite for the *writable* proposals, approvals and audit. DuckDB is a poor fit for concurrent writes and triggers, so the ontology agent is right about writeback. For the 1-day build pick **one** writable store (SQLite or Postgres) and make DuckDB read-only over it. Needs a team decision (open question in data-platform: is Postgres available at the venue?). |
| 2 | **Audit trail table** | ai-layer: SQLite `proposals` + `audit_log` | data-platform: append-only `decision_events` (in DuckDB/Dolt); ontology: Postgres `action_run` + `edit_log` triggers; domain: PROV-O Activity per Action | **Three schemas for one thing.** Unify on one `action_run` + `audit_event` table whose columns map to PROV-O (who, what, when, source, model). Domain agent's PROV-O mapping should be the column contract. |
| 3 | **Language and UI stack** | app-layer: Next.js + shadcn (TypeScript) | ai-layer: Pydantic AI, Docling, promptfoo (Python); app-layer also lists Streamlit for Python-only | **Not a conflict if split:** Python agent/ETL service behind FastMCP or REST, Next.js front end. Both files already ask "Python vs TypeScript?" as an open question. design-direction (shadcn/ui) is consistent with app-layer. |
| 4 | **Elastic License 2.0 stance** | data-platform: avoid ELv2 (Airbyte, Soda, dbt Fusion) | ai-layer: Phoenix (ELv2) "fine for internal demo" | **Context difference, but state it once.** ELv2 only bars offering the software as a hosted service, so Phoenix for a demo is fine; for a state buyer reading a licence table it still reads as a flag. ai-layer's own verdict "Langfuse for anything intended to be productised" is the safe rule. |
| 5 | **WrenAI licence** | ai-layer recommendation: "WrenAI license is unclear"; comparison: "multi-license, AGPL risk" | ontology-layer comparison: "Multi-path (Apache-2.0 now; AGPL reserved)" | **Consistent in substance** (Apache-2.0 for current paths, AGPL may be added), but wording differs. ai-layer's "unclear" understates what its own wrenai.md found. Use "Apache-2.0 today, AGPL reserved: re-check before adopting". |
| 6 | **Metabase / BI** | app-layer comparison: Metabase "OPTIONAL", AGPL core; app-layer recommendation: "Metabase embedding (AGPL/commercial)" in Do-not-use | data-platform: Metabase listed in *Avoid* | Same call (avoid embedding), but app-layer comparison still rates it OPTIONAL. Treat as **avoid** for the government-adoption story; Superset is the clean option. |
| 7 | **Ontology build vs adopt** | ontology-layer: nothing open delivers the full ontology; build on Postgres, ObjectStack only after a 30-minute spike | app-layer: study Helix Foundry as the only credible open ontology-explorer; ontology-layer lists it only as "optional garnish, read-only" | **Consistent** (study, do not depend). Both agree it never writes. No action. |
| 8 | **Bridge condition rule** | [fhwa-bridge-condition-measures](../04-domain/standards/fhwa-bridge-condition-measures.md): lowest of the four (excludes channel), flags the dictionary | 01-data: same | **Agree, and the data proves it** (5,311/5,311 vs 5,047/5,311). See [verification](verification.md). |
| 9 | **Inspection interval caps** | domain/nbis-23-cfr-650: "poor cannot exceed 24 months, fair 48 months", source "LII/customsmobile" (secondary) | 01-data inspection-rules R8: frequency not in the supplied files; observed minimum 4 gives 12 months (16/18), 5+ gives 24 (38/41) | **Do not hard-code 24/48 as law.** The domain figure is quoted from a secondary site and is not in the supplied handbook; the data shows 12/24 practice. Present as "agent warns", cite 23 CFR 650.311 after reading the primary text. |
| 10 | **Palantir precedent** | 02-palantir/use-cases README: "No public Palantir case for a state DOT bridge programme or school district was found" | 02-palantir/platform README: confidence HIGH, but its own open question says internals are not public and Vertex/Map/Assist are overview-only | **Compatible.** The absence claim is a search result, not a fact; say "we found none". The platform hub's HIGH confidence applies to behaviour from docs only. |

## B. Checked and consistent (no contradiction)
- Stars and licences repeated across files match: Helix Foundry 2,350 and Apache-2.0 (3 files); ObjectStack 112 and Apache-2.0; WrenAI 18.5k/18,477; Dagster 16,512; dbt-core 14,253; Dolt 25,053; Metabase AGPL (4 files); FastMCP 28.9k (single source). All cite `gh api` on 2026-12-05, so a conflict would be a copy error and none was found.
- `grok-4.7` as the pinned model is used consistently in ai-layer; xai-grok.md notes older slugs redirect to `grok-4.3`. Single source, not independently verifiable here.
- Standards: PROV-O, NBI/SNBI, MBEI and FCI picks match what the 01-data ontology drafts use.

## C. Gaps (not contradictions, but they bite)
- 01-data, 02-palantir, 03-open-source and 04-domain have **no top-level README**, though CONVENTIONS lists them as hubs; the root README and SUMMARY are also absent at review time.
- The 07-cloudflare notes (D1, R2, Workers) offer a *third* hosting/storage story (D1 is SQLite-compatible, which fits the "SQLite writable store" answer to row 1) but no file reconciles it with the 03-open-source stack.
- "Nothing was run" appears in all four recommendations. No agent executed any recommended stack.

## Open questions
- Who decides the single writable store (SQLite, Postgres or D1) for the 1-day build, and does the venue provide Postgres?
- Should one council file own the final stack so the four recommendations stop competing?
- Is Grok access (`grok-4.7`) confirmed by the organisers, or only by docs?
