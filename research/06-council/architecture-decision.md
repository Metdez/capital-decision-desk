---
title: "ADR-001: Reference stack (chief architect verdict)"
type: council
domain: cross
confidence: MEDIUM
sources:
  - ../02-palantir/platform/architecture-overview.md
  - ../02-palantir/platform/action-types.md
  - ../02-palantir/platform/ontology-core.md
  - ../02-palantir/platform/llm-grounding-ontology-as-tools.md
  - ../02-palantir/platform/security-model.md
  - ../03-open-source/data-platform/recommendation.md
  - ../03-open-source/ai-layer/recommendation.md
  - ../03-open-source/app-layer/recommendation.md
  - ../03-open-source/ontology-layer/recommendation.md
  - ../03-open-source/ontology-layer/patterns.md
  - ../04-domain/standards/recommended-alignment.md
  - ../05-design/design-direction.md
related:
  - ./unified-ontology.md
  - ./build-plan.md
  - ../03-open-source/data-platform/reference-architecture.md
  - ../03-open-source/ai-layer/reference-architecture.md
  - ../03-open-source/app-layer/reference-stack.md
  - ../03-open-source/ai-layer/xai-grok.md
updated: 2026-12-05
---

# ADR-001: One reference stack for the Grok Bot Hackathon and the pilot after it

Reviewer role: chief architect. Nothing below was installed or timed (the research agents say the same); sizes and fit are reasoned. Anything from my memory only is marked `(unverified)`. Repo URLs and licenses come from the vault's `gh api` checks of 2026-12-05 unless marked.

## 1. Context

- Two tracks (Schools, Bridges), about 330 MB of tabular data, 174 PDFs (some scanned), judged on owner impact 30%, real data 25%, creativity/execution 25%, **adoptable in government 20%** (human sign-off, auditability, privacy, procurement). See [kickoff](../00-context/kickoff-transcript.md) and the repo brief.
- The model is Grok via xAI (`https://api.x.ai/v1`, OpenAI-compatible; pin `grok-4.7`, re-check `GET /v1/models` on the day) ([xai-grok](../03-open-source/ai-layer/xai-grok.md)).
- Palantir's shape to copy: data -> ontology (objects, links) -> **actions as the only write path** -> apps and agents that use the same typed tool surface, all under one security model ([architecture-overview](../02-palantir/platform/architecture-overview.md), [llm-grounding](../02-palantir/platform/llm-grounding-ontology-as-tools.md)). No open-source project delivers that whole loop maturely ([ontology recommendation](../03-open-source/ontology-layer/recommendation.md)), so we compose.
- Four research agents disagreed in places. Section 3 settles each disagreement.

## 2. The decision in one table

| Layer | Day-1 pick (about 5 h) | 3-month pick | Palantir analogue |
|---|---|---|---|
| Storage, query | **PostgreSQL 16 only** (Docker). Schemas `raw` (immutable), `ont` (objects), `audit` | Same Postgres + RLS + pgaudit + pgvector (+ PostGIS if spatial joins grow); optional DuckDB/Parquet lake only past a few GB | Datasets + Object Storage |
| Ingestion, transforms | One `load.py`: **DuckDB as an in-process CSV/SQLite reader** (not a store), traps fixed in code, written to `raw` then SQL views in `ont`; 15 assertion tests | **dlt** (connectors) + **dbt-core** (models, tests) + **Dagster** (assets, lineage) + Pandera | Data Connection, Pipeline Builder, builds |
| Ontology | Python registry (one dict) -> Pydantic models + `object_type/link_type/action_type/property_def` rows; hand-written DDL; **edit history by trigger** | Registry authored in **LinkML**, generated Pydantic/JSON Schema/SHACL/JSON-LD context | Ontology Manager |
| Document extraction + citations | **Docling** (page, bbox, charspan) -> **Grok structured output** via Pydantic AI -> **quote-substring validator** -> `evidence` rows; pre-run on a curated set | docling-serve batch, review queue for low-confidence blocks, OCRmyPDF archival copy | Media sets + AIP Logic |
| AI agent + tools | **Pydantic AI** + `xai:grok-4.7`; 9 narrow in-process tools generated from the registry; agent role cannot write objects | Same agent code, tools also served by **FastMCP**; routing layer for model swap; Langfuse tracing; promptfoo in CI | AIP Logic / Agent Studio / Ontology MCP |
| Human approval + audit | `action_run` state machine in Postgres, proposer != approver, `edit_log` triggers, PROV-O-named columns + JSON-LD export endpoint | + two-person rule over cost threshold, hash-chained audit, pgaudit, export to SIEM | Actions, action log, Checkpoints |
| App UI | **Next.js + shadcn/ui + TanStack Table + MapLibre**; 4 screens; light theme | + React Flow (lineage/graph), Superset for analysts, Refine scaffolding | Workshop, Object Explorer |
| API | **FastAPI** (single API, OpenAPI -> TS types) | Same | OSDK / object set service |
| Auth | Persona picker: 4 seeded users with roles, server-checked | **Keycloak** (OIDC) + **Cerbos** policy + Postgres RLS | Roles, markings, submission criteria |

Day-1 moving parts: **3 containers (postgres, api, web) plus one outbound API (xAI)**. Everything else is a script or a library.

## 3. Conflicts resolved

### C1. DuckDB-only (data-platform, ai-layer agents) versus Postgres + PostgREST (ontology agent)

**Decision: Postgres is the single system of record; DuckDB is a loader library, not a database we operate; PostgREST is dropped.**

Reasoning:
1. **The product writes.** Actions, proposals, approvals and edit history are transactional, multi-user and concurrent (an agent proposing while a human approves). DuckDB has no triggers and one writer process; `decision_events` in a SQLite side file (the data-platform plan) means two stores and no atomic "apply edit + log it". Postgres gives `BEGIN; apply; log; COMMIT` and a trigger-based `edit_log` that no code path can forget ([patterns.md](../03-open-source/ontology-layer/patterns.md)).
2. **Data is 330 MB**; analytic speed is irrelevant, so the case for a columnar engine is only "files are easy". DuckDB does keep that benefit where it matters, at load time: `read_csv` with `all_varchar`, `encoding='latin-1'` for BuildBPS, and `ATTACH` of `bridges.sqlite`/`schools.sqlite` (all columns TEXT, [trap 8](../01-data/schools/data-traps.md)), then writing typed tables to Postgres. One library, no second runtime store.
3. **Procurement (20%)**: Postgres is the easiest thing a state IT shop approves; RLS, pgaudit and Keycloak all attach to it.
4. **Why not PostgREST**: it gives an instant typed API, but our write path is not CRUD. Action logic (cite the handbook rule, re-validate at apply time, per-role gate, evidence ids) is Python with unit tests, and the agent tools, approval endpoints and auth must share that logic. PostgREST would be a second API surface plus JWT-to-role plumbing for a 5-hour build. FastAPI + Pydantic gives the same typed client (OpenAPI -> `openapi-typescript`) from one process. We keep the PostgREST idea that matters: **the database enforces the invariants** (agent DB role has `SELECT` on views and `INSERT` on `action_run` only; `edit_log` is append-only; proposer != approver is a `CHECK`).
5. **Dolt dropped** (data-platform agent's branch/diff/merge for approvals): a proposal row *is* the branch, the `before/after` diff on the approval card *is* the review, approve *is* the merge. A `scenario_id` overlay covers what-if budgeting. Revisit Dolt/TerminusDB only if multi-row scenario branching becomes the core product.

Fallback if Docker/Postgres is unavailable on the day: hosted free-tier Postgres (Neon or Supabase, US region), or SQLite with the same schema (triggers and JSON exist in SQLite; lose RLS only). Decide in Phase 0.

### C2. Where does approval state live: LangGraph interrupts (ai-layer 3-month) or the database?

**Decision: the database, in both versions. LangGraph is not adopted.** An interrupt-based design suspends the agent run and ties the approval to a checkpointer. Government sign-off can take days and the approver is a different human from the requester. We persist the proposal (`action_run`, status `proposed`) and the agent run simply ends; approval is a normal API call by a person, executed by non-LLM code. This is stateless, restartable, auditable and framework-independent, and it removes a dependency. Reconsider LangGraph (or Temporal) only for long multi-step pipelines such as drafting a whole SOI from many sources.

### C3. FastMCP versus plain tools; ObjectStack spike versus custom

- **Day 1: plain Pydantic AI tool functions**, generated from the registry (the same list that would feed MCP). No MCP server, no transport debugging.
- **3-month: wrap the same functions with FastMCP** (`PrefectHQ/fastmcp`, Apache-2.0) so external agents (including xAI remote MCP) get the governed surface. Same permission check: tools run as the calling user, never as an admin.
- **ObjectStack spike: not taken.** The ontology agent offered it as a 30-minute spike (112 stars, young, own metadata dialect). On a 5-hour build a 30-minute abort window is 10% of the budget for a dependency we would have to drop in a pilot review. Its good ideas (objects, actions, approvals, audit) are what our schema already does.

### C4. Day-1 ingestion: dlt + dbt + Dagster + Pandera (data-platform) versus ruthless

**Decision: none of the four on day 1.** The pain in this data is *traps*, which are 22 documented cleaning rules ([schools traps](../01-data/schools/data-traps.md)) plus bridge-specific ones ([unified-ontology §5](./unified-ontology.md#5-data-traps-to-handle-at-ingestion)). One 300-line `load.py` and ~15 SQL assertions test them faster than wiring four tools, and the demo story is provenance and audit, not a Dagster graph. These four enter in the 3-month plan exactly where they pay: dlt for live connectors (MassDOT ArcGIS, NTAD, NWS, BERDO, Boston CKAN), dbt for tested models, Dagster for scheduled lineage, Pandera for per-object contracts.

### C5. Which UI stack and chat protocol

- **Next.js + shadcn/ui** (app-layer pick, agents write it well). If the team has no TypeScript developer, use Streamlit and accept a less Palantir-like layout; decide in Phase 0 by headcount.
- **Chat panel = our own components, not Vercel AI SDK/assistant-ui, on day 1.** The agent is Python; wiring the AI SDK data-stream protocol to a Python backend is exactly the sort of yak we avoid. `POST /agent/chat` returns `{answer_blocks, citations[], proposals[]}` as JSON (no streaming); the UI renders citation chips and approval cards. Streaming/assistant-ui is a 3-month polish item (Pydantic AI has a Vercel AI adapter `(unverified)`).

### C6. Evidence format: LangExtract versus Docling + validator

**Docling + our validator.** LangExtract's char offsets are attractive but Grok support is "partial" per the vault ([comparison](../03-open-source/ai-layer/comparison.md)). Docling already yields `page_no + bbox + charspan`; the validator (quote must be a whitespace-normalised substring of the cited block, else retry once, else drop to `needs_review`) gives deterministic grounding without another SDK.

### C7. Authorization tool

Cerbos (day-1 optional, 3-month yes) over OPA/OpenFGA: our rules are "role x action x resource attribute" (for example `district_engineer` may approve `PostLoadLimit` only on bridges they maintain, cost under a cap). OpenFGA/SpiceDB become interesting only for relationship sharing across agencies. Day 1 uses the same policy shape as a 30-line Python function so the Cerbos migration is mechanical. Oso is archived; Ranger is the wrong ecosystem.

## 4. Options considered, per layer (brief)

| Layer | Chosen | Rejected and why |
|---|---|---|
| Store | Postgres | DuckDB-only (no triggers, single writer), DuckLake (branching not shipped), Neo4j/AGE/TypeDB (second DB; graph is not the product), Dolt (see C1) |
| API | FastAPI | PostgREST/Supabase (second logic surface), Hasura v3 (tooling proprietary), ObjectStack (young) |
| Ontology authoring | Python dict -> LinkML later | LinkML day 1 (its Postgres DDL generator showed 0% coverage on its own dashboard), RDF/OWL/SHACL as the store (new query language, no actions) |
| Extraction | Docling | Marker/Surya (weights restricted `(unverified)`), MinerU (custom license), olmOCR (GPU), Unstructured (backup only) |
| Agent | Pydantic AI | LangGraph (see C2), CrewAI/smolagents (weak typing), Mastra (custom license, TS only) |
| UI | Next.js + shadcn | Appsmith/Retool-style builders (deploy time), NocoDB/Directus (licence), Grafana/Metabase (AGPL), Open WebUI (branding clause), Chainlit (archived) |
| Authz | Cerbos | Oso (archived), Ranger (Hadoop), OpenFGA (later) |
| Tracing | Audit tables day 1; Langfuse later | Phoenix (ELv2; internal demo only, fine if already running) |

## 5. Version A: 1-day hackathon (about 5 hours, 3 to 4 people)

### Components (every one: repo, license, why)

| Component | Repo | License | Why it is on the day-1 list |
|---|---|---|---|
| PostgreSQL 16 | [postgres/postgres](https://github.com/postgres/postgres) | PostgreSQL License | System of record; triggers, RLS, transactions. One container |
| DuckDB (library) | [duckdb/duckdb](https://github.com/duckdb/duckdb) | MIT | Reads CSV/SQLite/odd encodings at 330 MB in seconds; used inside `load.py` only |
| FastAPI | [fastapi/fastapi](https://github.com/fastapi/fastapi) `(unverified path)` | MIT | One API for UI, agent tools, approvals; OpenAPI gives typed TS client |
| Pydantic + psycopg 3 | [pydantic/pydantic](https://github.com/pydantic/pydantic), [psycopg/psycopg](https://github.com/psycopg/psycopg) `(unverified path)` | MIT; LGPL-3.0 (library use, flag in procurement doc) | Typed params for actions and tool schemas; Postgres driver |
| Docling | [docling-project/docling](https://github.com/docling-project/docling) | MIT | Layout-aware PDF parse with page, bbox, charspan, built-in OCR for scans; the provenance the judges can see |
| Pydantic AI | [pydantic/pydantic-ai](https://github.com/pydantic/pydantic-ai) | MIT | Native `xai:grok-4.7`, typed `output_type`, output validators (our quote check) |
| xAI Grok API | https://docs.x.ai | commercial API | Mandated model; strict JSON schema output, tool calling, 500k context |
| Next.js + React | [vercel/next.js](https://github.com/vercel/next.js) | MIT | Fast shell; agents generate it well |
| shadcn/ui (+Radix, Tailwind) | [shadcn-ui/ui](https://github.com/shadcn-ui/ui) | MIT | Dense, Blueprint-like components (Sheet, Command, Table) per [design direction](../05-design/design-direction.md) |
| TanStack Table | [TanStack/table](https://github.com/TanStack/table) | MIT | Object Explorer grid with faceted filters |
| MapLibre GL + react-map-gl | [maplibre/maplibre-gl-js](https://github.com/maplibre/maplibre-gl-js), [visgl/react-map-gl](https://github.com/visgl/react-map-gl) | BSD-3; MIT | Bridges and buildings on a map, no token |
| PDF.js (+ own bbox overlay) | [mozilla/pdf.js](https://github.com/mozilla/pdf.js) | Apache-2.0 | Click a citation chip, open page, draw the bbox. Own 40-line overlay, no extra lib |
| Recharts | [recharts/recharts](https://github.com/recharts/recharts) | MIT | Rating history, FCI bars |
| promptfoo (optional, last hour) | [promptfoo/promptfoo](https://github.com/promptfoo/promptfoo) | MIT | 10 to 15 cases prove "we test the agent"; first-party `xai:` provider |
| Docker Compose | docker/compose | Apache-2.0 | `docker compose up` reproducibility |

Deliberately absent on day 1: dlt, dbt, Dagster, Pandera, Cerbos, Keycloak, FastMCP, Langfuse, LangGraph, any graph DB, any vector DB, PostgREST, Dolt, DuckLake.

### Design in brief

- **Storage**: schema `raw` (as loaded, never edited), `ont` (typed objects and link views, mutable only via actions), `audit` (`action_run`, `edit_log`, `evidence`, `extraction_run`, `actor`). A diff of "what the humans changed" is `ont` versus `raw` plus `edit_log`, the open analogue of Foundry's edit overlay ([ontology-core](../02-palantir/platform/ontology-core.md)).
- **Ontology**: one Python dict defines types, properties (with provenance PUBLIC/DERIVED/SIMULATED, source file and column, formula for derived), links (with SQL join) and actions. It seeds `object_type/link_type/property_def/action_type` tables, the Pydantic models and the agent tool schemas, so UI, API and agent cannot drift. A test asserts the registry equals `information_schema`. Full model in [unified-ontology](./unified-ontology.md).
- **Actions**: Python `Action` classes with `Params` (Pydantic), `check(params, db) -> list[Failure]` (rules citing handbook / 963 CMR 2 sections), `apply(params, tx)`. `propose()` validates and inserts `action_run(status=proposed)`. `decide()` re-validates at apply time inside one transaction, sets `app.actor` and `app.action_run_id` with `SET LOCAL`, applies, lets triggers write `edit_log`, sets `applied`. The agent's DB role can only call `propose`.
- **Extraction**: Docling -> blocks (`doc_id, page, block_id, bbox, text`) -> Grok `output_type` = the extraction schemas already written ([inspection](../01-data/bridges/docs/inspection-extraction-schema.md), [FCA](../01-data/schools/docs/fca-extraction-schema.md), [minutes](../01-data/schools/docs/minutes-extraction-schema.md)) with a `quote` on every extracted value -> validator -> `evidence` rows -> auto-created `Finding`/`Assessment` rows in `needs_review` state. **Pre-run before the demo** on a curated 10 to 15 documents (cache JSON in the repo); live demo extracts one fresh page.
- **Agent**: nine tools: `describe_ontology`, `search_objects`, `get_object`, `get_linked_objects`, `run_metric` (named derived functions such as `fci`, `priority_score`, `inspection_overdue`), `search_documents` (Postgres `tsvector` over blocks), `get_evidence`, `propose_action`, `get_action_status`. No raw SQL tool on day 1: narrow tools are auditable and need no sandbox. Answer contract: every claim carries `evidence: [id]` (row citation `table/pk/column` or span citation `doc/page/bbox`) and a provenance label; empty retrieval means "I don't know" ([contract](../03-open-source/ai-layer/reference-architecture.md)).
- **Audit, PROV-O shaped**: see mapping below; `GET /prov/action_run/{id}` returns JSON-LD.
- **Auth**: `X-Demo-User` header from a persona picker (agent service principal, bridge inspector, district engineer, facilities director, data steward); server checks `can(role, action, resource)`; proposer != approver enforced in the database.

### PROV-O mapping (what "audit" means in tables)

| PROV-O | Our table / column | Example |
|---|---|---|
| `prov:Entity` | `document`, `evidence`, object-version (`edit_log` row), `finding`, `proposal` params | Inspection PDF page 4 block 17; Finding F-102 |
| `prov:Activity` | `extraction_run`, `action_run` (propose and decide are two activities) | "Grok extraction run 77", "ApproveRepairPriority run 412" |
| `prov:Agent` | `actor` (`kind` = person or software; model id, framework version, prompt hash for software) | `grok-4.7 via pydantic-ai 1.x`; District 6 bridge engineer |
| `wasGeneratedBy` | `finding.extraction_run_id`, `edit_log.action_run_id` | Finding generated by run 77 |
| `used` | `extraction_run.document_id`, `action_run.evidence_ids[]` | Run used doc D |
| `wasAssociatedWith` / `wasAttributedTo` | `extraction_run.actor_id`, `action_run.proposed_by`, `decided_by` | proposed_by agent; decided_by human |
| `actedOnBehalfOf` | `action_run.proposed_on_behalf_of` (the user who asked the agent) | agent acting for staffer Y |
| `wasDerivedFrom` | `evidence.document_id`, `finding.evidence_id`, derived property `formula` + input ids | FCI from system rows |
| `wasInformedBy` | `action_run.extraction_run_id` | proposal informed by extraction |

### Diagram A (1-day)

```mermaid
flowchart LR
  subgraph Src["Source files (read only)"]
    CSV["CSV / SQLite / TXT<br/>PUBLIC / DERIVED / SIMULATED"]
    PDF["174 PDFs<br/>digital + scanned"]
  end
  CSV --> LOAD["load.py<br/>DuckDB reader, trap fixes"]
  LOAD --> RAW[("Postgres: raw")]
  RAW --> ONT[("Postgres: ont<br/>objects + link views")]
  PDF --> DOC["Docling<br/>page + bbox + charspan"]
  DOC --> EXT["Grok grok-4.7<br/>Pydantic AI output_type<br/>+ quote validator"]
  EXT --> EVI[("audit.evidence<br/>extraction_run, findings: needs_review")]
  ONT --> API
  EVI --> API
  subgraph API["FastAPI"]
    OBJ["object set API<br/>/objects /links /metrics"]
    TOOLS["9 agent tools<br/>from registry"]
    ACT["Actions: propose / decide<br/>check + apply, one transaction"]
    PROVX["/prov JSON-LD"]
  end
  AG["Pydantic AI agent<br/>xai:grok-4.7"] --> TOOLS
  TOOLS -->|propose only| ACT
  ACT --> RUN[("audit.action_run<br/>proposed -> approved -> applied")]
  ACT -->|"SET LOCAL app.actor"| ONT
  ONT -->|"triggers"| LOG[("audit.edit_log<br/>append-only")]
  API --> WEB["Next.js + shadcn<br/>Explorer / Map / Object drawer<br/>AI panel + approval cards / PDF viewer"]
  HUM["Human approver<br/>persona picker"] --> WEB
```

### What the demo shows (maps to the rubric)

1. Real data: 200 bridges and 141 buildings on a map with provenance badges and the traps handled (owner impact, real data).
2. A scanned inspection goes in; findings come out with page and bbox; click a chip, the PDF highlights it (creativity, execution).
3. Agent proposes `CreateWorkOrder`/`ApproveRepairPriority`; the approval card shows the diff, rule checks citing handbook sections, evidence chips; a different persona approves; audit timeline shows who, when, model id, prompt hash (adoptable in government).

## 6. Version B: 3-month pilot (one agency, one track first)

### Additions and changes (every one: repo, license, why)

| Component | Repo | License | Why |
|---|---|---|---|
| dlt | [dlt-hub/dlt](https://github.com/dlt-hub/dlt) | Apache-2.0 | Incremental connectors with load metadata (MassDOT ArcGIS, NTAD NBI, NWS, BERDO, Boston CKAN, FEMA NFHL) |
| dbt-core + dbt-postgres | [dbt-labs/dbt-core](https://github.com/dbt-labs/dbt-core) | Apache-2.0 (avoid Fusion, ELv2) | Tested models for derived properties; docs graph |
| Dagster | [dagster-io/dagster](https://github.com/dagster-io/dagster) | Apache-2.0 | Scheduling, asset lineage, asset checks |
| Pandera | [unionai-oss/pandera](https://github.com/unionai-oss/pandera) | MIT | Data contracts per object type |
| LinkML | [linkml/linkml](https://github.com/linkml/linkml) | Apache-2.0 | One schema file generates Pydantic, JSON Schema, SHACL, JSON-LD context; replaces the Python dict (verify Postgres DDL route first: use SQLAlchemy/Alembic or hand DDL) |
| Keycloak | [keycloak/keycloak](https://github.com/keycloak/keycloak) | Apache-2.0 | OIDC/SAML SSO against state IdP |
| Cerbos | [cerbos/cerbos](https://github.com/cerbos/cerbos) | Apache-2.0 | Role x action x resource policy files, decision logs, testable policies |
| pgaudit, pgvector, (PostGIS) | [pgaudit/pgaudit](https://github.com/pgaudit/pgaudit), [pgvector/pgvector](https://github.com/pgvector/pgvector) `(unverified path)` | PostgreSQL License; PostgreSQL License; PostGIS is GPL-2.0, optional | DB-level audit; hybrid retrieval over document blocks (local embedder, since xAI has no embeddings); spatial joins |
| docling-serve + OCRmyPDF | [docling-project/docling-serve](https://github.com/docling-project/docling-serve) `(unverified path)`, [ocrmypdf/OCRmyPDF](https://github.com/ocrmypdf/OCRmyPDF) | MIT; MPL-2.0 | Batch extraction service; searchable archival PDFs |
| FastMCP | [PrefectHQ/fastmcp](https://github.com/PrefectHQ/fastmcp) | Apache-2.0 | Serve the same tools to any MCP client, per-user permissions |
| Langfuse (self-hosted) | [langfuse/langfuse](https://github.com/langfuse/langfuse) | MIT (+ `ee/`) | Traces and datasets; note it brings ClickHouse and Redis, size the ops cost |
| promptfoo in CI, Ragas optional | [promptfoo/promptfoo](https://github.com/promptfoo/promptfoo) | MIT | Regression suite per Action and extraction schema |
| React Flow, Superset | [xyflow/xyflow](https://github.com/xyflow/xyflow), [apache/superset](https://github.com/apache/superset) `(unverified path)` | MIT; Apache-2.0 | Lineage and ontology graph; analyst dashboards |
| OpenMetadata (late) | [open-metadata/OpenMetadata](https://github.com/open-metadata/OpenMetadata) `(unverified path)` | Apache-2.0 | Catalog, glossary, classification tags feeding Cerbos |

Changes that matter: **the Python registry becomes LinkML**; **Postgres RLS** on object tables keyed to district/owner; **markings approximated** as classification tags -> Cerbos policy -> RLS (no open tool ships Foundry markings; [data-platform comparison](../03-open-source/data-platform/comparison.md)); **two-person rule** above a cost threshold; **hash-chained `edit_log`** (`prev_hash`, `hash`) for tamper evidence; **read-only SQL tool** for analysts (read-only role, `statement_timeout`, schema-described) added behind a flag; **model router** so Grok is swappable (procurement hedge) and xAI ZDR evaluated; row-level privacy review (inspector names in PDFs, no student-level data, per [alignment](../04-domain/standards/recommended-alignment.md)).

### Diagram B (3-month)

```mermaid
flowchart LR
  SRC["Sources: MassDOT, NTAD, NWS, FEMA,<br/>DESE, BuildBPS, BERDO, MSBA,<br/>CMMS exports, PDFs"] --> DLT["dlt incremental"]
  DLT --> RAW[("Postgres raw")]
  DAG["Dagster<br/>assets + checks + schedules"] --> DLT
  DAG --> DBT["dbt-core models + tests<br/>Pandera contracts"]
  RAW --> DBT --> ONT[("Postgres ont<br/>RLS + pgaudit + pgvector")]
  LML["LinkML schema<br/>single source"] -->|"generate"| MODELS["Pydantic models, DDL migrations,<br/>JSON-LD context, SHACL"]
  MODELS --> API
  PDFS["PDFs / scans"] --> DS["docling-serve batch"]
  DS --> EXT["Grok extraction + validator<br/>review queue (low confidence)"]
  EXT --> ONT
  KC["Keycloak SSO"] --> API
  CER["Cerbos policies<br/>+ decision logs"] --> API
  ONT --> API["FastAPI<br/>object set API, Actions, two-person rule"]
  API --> MCP["FastMCP: same tools,<br/>per-user permissions"]
  MCP --> AGENTS["Pydantic AI agents<br/>model router: Grok default"]
  API --> WEB["Next.js + shadcn + Refine<br/>React Flow lineage, Superset"]
  AGENTS -.-> LF["Langfuse traces + promptfoo CI"]
  ONT -->|"hash-chained edit_log, pgaudit"| SIEM["Audit export / SIEM"]
  DAG -.->|"OpenLineage"| OM["OpenMetadata catalog,<br/>classification tags -> Cerbos"]
```

### Honest limits of Version B

- No open-source "markings"; ours is composed and needs a security review.
- LinkML-to-Postgres is unproven; budget a spike in month 1.
- Langfuse and OpenMetadata add operational weight; adopt only if the agency will run them.
- Alembic migrations plus a registry-vs-schema test replace hand-edited DDL.

## 7. Consequences

Good:
- One database to explain, approve, back up and audit; every write is attributable (who, which rule, which evidence, which model, which prompt).
- The agent is structurally unable to write objects, which is the strongest single answer to the 20% criterion; "AI proposes, human disposes" is a database permission, not a prompt.
- A day-1 build with 3 containers; every 3-month addition slots into a seam that already exists (registry, `action_run`, tool functions, evidence table).
- Provenance (PUBLIC/DERIVED/SIMULATED) lives in the registry per property, so the UI badge and the agent's answer contract read the same source.

Costs and risks:
- Custom action and registry code (about 1,500 lines Python) replaces off-the-shelf tools; it is the differentiator, and it is untested by anyone yet. `patterns.md` SQL was never executed (its own admission).
- Pre-running extraction means the live demo of extraction is a rehearsed path; say so honestly.
- Grok specifics not verified: strict-schema acceptance of our Pydantic models, tool-calling plus structured output in one request, scanned-PDF handling. **Hour-1 gate in the build plan.**
- Docling OCR quality on the simulated scanned reports is unmeasured; fallback is page-image Grok vision with page-level (not bbox) citation.
- Not hands-on verified: every license/star statement is from the research agents' 2026-12-05 `gh api` snapshots.

## 8. Cloudflare hosting option

Full reasoning: [cloudflare-fit-review](./cloudflare-fit-review.md). Source research: [07-cloudflare](../07-cloudflare/README.md). Nothing was run; claims come from the vault's scraped Cloudflare docs of 2026-12-05.

**Decision: keep the stack in section 2; add Cloudflare at the edge only.** The all-Cloudflare agent stack ([agent-stack](../07-cloudflare/ai/agent-stack-on-cloudflare.md): D1, Agents SDK, Workflows, Vectorize) is rejected as the primary design because it moves the system of record, the approval state machine and the agent's "cannot write" guarantee out of Postgres, and D1, Workflows and Vectorize are Moderate-only or outside the FedRAMP boundary.

1. **Postgres on Cloudflare?** No. Postgres stays the system of record, run by us or the owner. Hyperdrive (FedRAMP Moderate and High) can pool connections later if the API ever runs on Workers; D1 and Durable Objects would lose our triggers, RLS and `CHECK` constraints or require a rewrite.
2. **Where does FastAPI + Pydantic AI + Docling run?** In containers we run (Docker Compose today; owner cloud for the pilot). Workers have 128 MB memory and Docling is a heavy native stack; Python Workers status is unconfirmed. Cloudflare Containers (High only) are an option if an owner mandates Cloudflare hosting.
3. **AI Gateway as router in front of `api.x.ai`?** Yes on the day, optional in the pilot. Set the client `base_url` to `https://gateway.ai.cloudflare.com/v1/{account_id}/{gateway_id}/grok`; get logs, caching, rate limit and DLP. It is not in the FedRAMP boundary and stores prompts unless `cf-aig-collect-log-payload: false`, so for owner data the default is our own `ai_calls` table and the gateway is opt-in. Workers AI is not used.
4. **R2, Queues/Workflows, Access?** R2 yes in the pilot for PDFs, page PNGs and log copies (S3-compatible, no egress fee, FedRAMP in both classes). Queues and Workflows no (Dagster and Postgres cover it; Workflows is Moderate-only). Access yes as the outer SSO gate and for identity on approvals; it does not replace Cerbos (action permissions) and may replace Keycloak only if the owner accepts it as the IdP bridge.
5. **Procurement fit?** Cloudflare for Government holds FedRAMP High (certified 2026-08-06, separate `fed` dashboard, Enterprise contract) and GovRAMP Moderate. Access, Tunnel, Workers, R2, Hyperdrive, Queues, Logs are in the boundary; D1, Pages, Workflows are Moderate-only; Containers are High-only; Workers AI, AI Gateway, Vectorize are unlisted. MA requirements and whether MassDOT or BPS already use Cloudflare are unknown.
6. **Minimum change to Diagrams A and B:** none of the boxes change. Put Access then Tunnel in front of the Next.js box, change the Grok arrow to pass through AI Gateway (one `base_url`), and in B add R2 for documents and Logpush copies. Remove all of it and the stack still runs. See the highlighted diagram in the review file.

## Open questions (Cloudflare)

See the review file's list: gateway compatibility with Pydantic AI `xai:` strict schema and tools, required FedRAMP/GovRAMP class, Access versus Keycloak, and whether vendor-held gateway or Access logs are public records.

## Open questions

- Team makeup: is there a TypeScript developer (Next.js) or is it Python-only (Streamlit fallback)? Decide in Phase 0.
- Will the venue allow Docker, and is outbound access to `api.x.ai` reliable? Do the hosted-Postgres fallback and a recorded demo exist?
- Does the hackathon provide xAI credits and a model list? Pin the slug from `GET /v1/models`.
- Should the PROV-O JSON-LD export be a deliverable or a README claim (time versus signal)? This ADR budgets 30 minutes in Phase 5; cut first if late.
- Who is the system of record in the real agencies (BPS Facilities versus City Capital Planning; MassDOT 4D/BrM versus district files)? It decides which tables are mastered here and which are mirrored.
- Does a state IT shop accept Docker-hosted Postgres, Keycloak and Cerbos, or must the pilot run in a specific cloud (see section 8 and [cloudflare-fit-review](cloudflare-fit-review.md))?
- Regulation-derived rules (NBIS 650.311/.313 intervals, 24-hour notice) came from secondary summaries; re-check against primary text before any rule is marked authoritative in the UI.
