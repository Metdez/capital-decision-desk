# Capital Decision Desk — build contract

Everything a work package needs to build in parallel without waiting on another. **If you need something not in here, do not invent a shared shape: put it inside your own files.**

Live app: Cloudflare Worker `capital-desk` (API under `/api/*`) + static React SPA (Vite) from the same Worker. Database: D1 `capital-desk` (binding `DB`, `remote: true`, so `npm run dev` hits the real remote DB). AI: binding `AI`, model `env.MODEL` = `xai/grok-4.7` (Grok via Cloudflare unified billing, verified working), fallback `env.FALLBACK_MODEL` = `@cf/openai/gpt-oss-120b`.

Schema: [migrations/0001_schema.sql](migrations/0001_schema.sql) (already applied to remote). Do not change it; if you truly must, write `migrations/000N_<pkg>.sql` with only `ALTER/CREATE` and say so in your summary.

Research behind every decision: `../research/` (start at `../research/06-council/product-concepts.md` S-D, `../research/01-data/schools/data-traps.md`, `../research/01-data/schools/docs/`).

## The product in one paragraph

A BPS facilities director, the night before a School Committee meeting, opens a building and sees every source side by side — consultant FCA PDF, systems table, meeting minutes, work orders, capital plan, MSBA rules — with **contradictions flagged and cited (page + exact quote)**, an **MSBA pathway check** with rule citations, and an **AI-drafted committee brief** in which every sentence is tagged PUBLIC / DERIVED / SIMULATED. The AI only **proposes**; a human with the right role **approves**; every step lands in an **audit log**. Five featured buildings carry the planted contradictions:

| Building | Why featured |
|---|---|
| BPS-049 Boston Latin Academy | Roof: FCA PDF 1998 / rating 4 / leaking vs systems table 2016 / rating 2. Roof age decides MSBA Accelerated Repair eligibility (2025 criterion: roof installed 2006 or earlier, cost > $250k) |
| BPS-124 TechBoston | Minutes ask for a boiler in "the next MSBA Accelerated Repair application" but stand-alone boilers left ARP after 2022; FCA shows 53% boiler life remaining while 16 boiler-lockout work orders say otherwise |
| BPS-123 Quincy | Parents blame the boiler; FCA rates boiler 2 but heating distribution 4. Name trap: three "Quincy" buildings |
| BPS-101 O'Bryant | 1,518 enrolled vs design 1,158 (131%): ARP excludes overcrowded schools |
| BPS-058 Community Academy | 39 enrolled vs 84; under consolidation: ARP excludes it |

## Conventions (all packages)

- **Ponytail**: invoke the `ponytail:ponytail` skill before writing code. Smallest complete change, no speculative abstraction, one small test for non-trivial logic.
- TypeScript strict in `worker/` and `src/`. No new npm dependencies without need; already installed: react 19, vite, tailwindcss v4 + `@tailwindcss/vite`, maplibre-gl, vitest, wrangler. Python is **3.9 stdlib + pypdf only**.
- Provenance is never dropped. Any value shown to a user carries `PUBLIC | DERIVED | SIMULATED`.
- Git: repo root is `build/`. Commit only your own paths: `git add <your paths> && git commit -m "<pkg>: <what>"`. If `index.lock` exists, wait a few seconds and retry. Never `git add -A`. End commit messages with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Cloudflare credentials: `set -a; source ../.env; set +a` before any `wrangler` command. Never print, copy or commit the token.
- Deploying is the orchestrator's job, not yours (exception: none).

## File ownership

| Package | Owns (only touch these) |
|---|---|
| A data | `data/load.py`, `data/test_load.py`, `data/seed.sql`, `data/README.md` |
| B extraction | `extract/**`, `data/evidence.sql`, `public/docs/**` |
| C API | `worker/api.ts`, `worker/rules.ts`, `worker/actions.ts`, `worker/*.test.ts` for those |
| D agent | `worker/agent.ts`, `worker/llm.ts`, `worker/agent.test.ts` |
| E frontend | `src/**`, `index.html` |
| F pitch | `DEMO.md` |
| Orchestrator | `wrangler.jsonc`, `migrations/`, `worker/index.ts`, `package.json`, `CONTRACT.md`, `.planning/` |

## Module interfaces (worker)

`worker/index.ts` (orchestrator) routes `/api/agent/*` to `agent.ts`, everything else under `/api/*` to `api.ts`:

```ts
// worker/api.ts  (C)
export async function handleApi(req: Request, env: Env, url: URL): Promise<Response>
// worker/agent.ts (D)
export async function handleAgent(req: Request, env: Env, url: URL): Promise<Response>
// worker/rules.ts (C) — D imports this for the agent's msba tool
export async function checkMsba(db: D1Database, buildingId: string): Promise<MsbaCheck>
// worker/actions.ts (C) — D imports this so the agent can only PROPOSE
export async function proposeAction(db: D1Database, p: ProposeInput, actorId: string): Promise<ActionRun>
```

Until C lands, D may stub these two imports locally in a test; the signatures above are fixed.

The current user comes from header `X-Demo-User: <actor_id>` (persona picker). Missing header = `director`. The agent always proposes as `agent` with `proposed_on_behalf_of` = the header user.

## Shared types (copy into your module; do not create a shared file)

```ts
type Provenance = 'PUBLIC' | 'DERIVED' | 'SIMULATED'
type Citation =
  | { type: 'doc'; evidence_id: string; doc_id: string; page: number; quote: string; url: string }
  | { type: 'row'; table: string; pk: string; column: string; value: string | number | null; provenance: Provenance }

interface MsbaRule { rule: string; passed: boolean | null; detail: string; cite: { doc_id: string; page: number | null; label: string } }
interface MsbaPathway { program: 'Accelerated Repair' | 'Core Program' | 'Local capital'; verdict: 'eligible' | 'not_eligible' | 'needs_human'; rules: MsbaRule[] }
interface MsbaCheck { building_id: string; pathways: MsbaPathway[]; caveat: string }

interface ProposeInput { action_type: string; object_type: string; object_id: string; params?: Record<string, unknown>; rationale?: string; evidence_ids?: string[]; on_behalf_of?: string; model_id?: string }
interface CheckResult { check: string; passed: boolean; detail: string }
interface ActionRun { run_id: number; action_type: string; object_type: string; object_id: string; params: Record<string, unknown>; rationale: string | null; evidence_ids: string[]; check_results: CheckResult[]; status: 'proposed'|'approved'|'rejected'|'applied'; proposed_by: string; proposed_on_behalf_of: string | null; proposed_at: string; decided_by: string | null; decided_at: string | null; decision_note: string | null; model_id: string | null }
```

## HTTP API

All JSON. Errors: `{ error: string }` with 4xx/5xx.

| Method + path | Owner | Returns |
|---|---|---|
| `GET /api/meta` | C | `{ actors: Actor[], action_types: ActionType[], property_defs: PropertyDef[] }` (rows of those tables) |
| `GET /api/buildings` | C | `BuildingRow[]`: `{ building_id, name, neighborhood, typology, year_built, enrollment_sy2026, design_capacity_sim, fci_sim, condition_2015, lat, lon, featured, conflict_count, critical_systems, open_work_orders, capital_fy27_usd }` |
| `GET /api/buildings/:id` | C | `BuildingDetail` (below) |
| `GET /api/conflicts` | C | `Conflict[]` across all buildings |
| `GET /api/facts` | C | `fact` rows (e.g. capital plan raw vs deduped) |
| `GET /api/msba/:id` | C | `MsbaCheck` |
| `GET /api/actions?status=&object_id=` | C | `ActionRun[]` newest first |
| `POST /api/actions` | C | body `ProposeInput` → `ActionRun` (status `proposed`, `check_results` filled) |
| `POST /api/actions/:id/decide` | C | body `{ decision: 'approve'|'reject', note?: string }` → `ActionRun`. 403 if user role not in `approver_roles` or user == proposer (or == on_behalf_of). Approve = apply in one `db.batch`: object update + `edit_log` rows + status `applied` |
| `GET /api/audit` | C | `{ runs: ActionRun[], edits: EditLog[], ai_calls: AiCall[] }` newest first, limit 200 |
| `GET /api/prov/:runId` | C | PROV-O JSON-LD for one action run |
| `GET /api/briefs?building_id=` | C | `brief` rows |
| `POST /api/agent/chat` | D | body `{ messages: {role:'user'|'assistant', content:string}[], building_id?: string }` → `{ answer: string, citations: Citation[], tool_calls: {name:string, args:unknown}[], proposed_run_ids: number[], model: string }` |
| `POST /api/agent/brief` | D | body `{ building_id, audience: 'committee'|'family' }` → `{ brief_id, body_md, claims: {text, provenance, citations: Citation[]}[], run_id, model }` and proposes `ApproveCommitteeBrief` |

`BuildingDetail`:
```ts
{
  building: Record<string, unknown>,                 // building row
  provenance: Record<string, Provenance>,            // property -> provenance (from property_def, object_type 'building')
  systems: SystemRow[],                              // building_system rows
  findings: (FindingRow & { evidence: Citation | null })[],
  conflicts: Conflict[],
  work_orders: { total: number, open: number, by_trade: {trade:string, n:number}[], heating_lockouts_24mo: number, recent: WorkOrderRow[] },
  capital_projects: CapitalProjectRow[], msba_projects: MsbaProjectRow[],
  enrollment: { sy: number, total: number }[], projection: { school_year: string, projected: number }[],
  cost_options: CostOptionRow[],
  msba: MsbaCheck,
  actions: ActionRun[], briefs: BriefRow[]
}
Conflict = { building_id, system, field, doc_value, table_value, kind: 'doc_vs_table'|'workorders_vs_doc'|'request_vs_rules', detail: string, citations: Citation[] }
```
`conflict_v` gives `doc_vs_table`. C adds `workorders_vs_doc` (≥5 heating/boiler lockout work orders in 24 months while the FCA rates the boiler ≤2 or ≥50% life left) and `request_vs_rules` (a minutes request for a program the MSBA rules exclude).

## Featured building ids

`BPS-049, BPS-124, BPS-123, BPS-101, BPS-058` — `building.featured = 1`.
