---
title: "Patterns: Objects, Links, Actions and edit history on plain Postgres"
type: concept
domain: platform
confidence: MEDIUM
sources: [https://www.palantir.com/docs/foundry/action-types/overview/, https://github.com/PostgREST/postgrest, https://github.com/cloudbadal007/foundry-ontology-open, https://github.com/przyval/openfoundry, https://www.postgresql.org/docs/current/plpgsql-trigger.html, https://www.postgresql.org/docs/current/ddl-rowsecurity.html]
related: [recommendation.md, comparison.md, postgres-typed-api-layer.md, linkml.md, foundry-ontology-open.md]
updated: 2026-12-05
---

# Implementing the Ontology on plain Postgres

**Status:** design plus SQL written for this vault. **The SQL below was not executed** (no Postgres in the research sandbox). Treat it as a reviewed sketch and smoke-test it first. The Foundry concepts it mirrors come from Palantir's docs: an Action is "a single transaction that changes the properties of one or more objects", with rules, parameters and submission criteria, and edits are written back and visible to all apps ([Palantir docs](https://www.palantir.com/docs/foundry/action-types/overview/)).

## Mapping
| Palantir concept | Postgres implementation |
|---|---|
| Object type | A table (`bridge`, `school`, `inspection`), plain typed columns, primary key |
| Property | Column with type, `NOT NULL`, `CHECK`, enum |
| Link type | Foreign key (one-to-many) or a join table (many-to-many), listed in a `link_type` registry so agents can discover it |
| Object set | A view or parameterized query; saved filters in `object_set` table (JSON filter compiled to **parameterized** SQL with a whitelist of operators) |
| Action type | A SQL function (or small service endpoint) + a row in `action_type` describing params and who approves |
| Action submission criteria | Validation function returning failure messages, run at propose time **and** again at apply time |
| Writeback + edit history | Row-change trigger into `edit_log`, tagged with the action run |
| Human sign-off | `action_run.status`: `proposed -> approved -> applied` (or `rejected`), approver is a different principal than the proposer |
| Ontology SDK | `supabase gen types` / PostgREST OpenAPI / Pydantic from schema ([postgres-typed-api-layer.md](postgres-typed-api-layer.md)), optionally LinkML as the source ([linkml.md](linkml.md)) |
| Provenance labels | `provenance` column constrained to `PUBLIC`, `DERIVED`, `SIMULATED` (vault convention) |

## 1. Registry (what an agent can discover)
```sql
create table object_type (name text primary key, description text, table_name text not null);
create table link_type   (name text primary key, from_type text references object_type,
                          to_type text references object_type, cardinality text
                          check (cardinality in ('one_to_one','one_to_many','many_to_many')),
                          join_sql text not null);            -- e.g. 'bridge.id = inspection.bridge_id'
create table action_type (name text primary key, description text,
                          params_schema jsonb not null,        -- JSON Schema, also used as the MCP tool schema
                          requires_approval boolean not null default true,
                          approver_role text not null default 'engineer');
```
Keep these rows generated from the same schema file as the tables so they cannot drift.

## 2. Edit history trigger (one generic function)
```sql
create table edit_log (
  id bigserial primary key,
  at timestamptz not null default now(),
  actor text not null default coalesce(current_setting('app.actor', true), current_user),
  action_run_id uuid,
  table_name text not null, pk jsonb not null,
  op text not null check (op in ('INSERT','UPDATE','DELETE')),
  old_row jsonb, new_row jsonb);

create function log_edit() returns trigger language plpgsql security definer as $$
begin
  insert into edit_log(action_run_id, table_name, pk, op, old_row, new_row)
  values (nullif(current_setting('app.action_run_id', true), '')::uuid,
          tg_table_name,
          to_jsonb(case when tg_op = 'DELETE' then old else new end) -> 'id',
          tg_op,
          case when tg_op <> 'INSERT' then to_jsonb(old) end,
          case when tg_op <> 'DELETE' then to_jsonb(new) end);
  return null;
end $$;

-- attach per object table (assumes each has an "id" column)
create trigger bridge_audit after insert or update or delete on bridge
  for each row execute function log_edit();
```
Make `edit_log` append-only: `revoke update, delete on edit_log from public;` plus a `before update or delete` trigger that raises. Hash-chain rows (`prev_hash`, `hash`) if tamper-evidence matters for the audit rubric. Alternatives: `pgmemento` (LGPL-3.0, restore support) or copying the archived `supa_audit` idea.

## 3. Actions with validation, approval and writeback
```sql
create table action_run (
  id uuid primary key default gen_random_uuid(),
  action_type text not null references action_type(name),
  params jsonb not null,
  status text not null default 'proposed'
    check (status in ('proposed','approved','rejected','applied','failed')),
  proposed_by text not null, proposed_at timestamptz not null default now(),
  rationale text,                       -- agent's evidence, citations to rows/docs
  decided_by text, decided_at timestamptz, decision_note text,
  applied_at timestamptz, error text);

-- per-action logic: returns an array of failure messages (empty = ok)
create function check_approve_repair(p jsonb) returns text[] language sql stable as $$
  select array_remove(array[
    case when not exists (select 1 from bridge where id = (p->>'bridge_id')::int)
         then 'unknown bridge' end,
    case when (p->>'estimated_cost')::numeric <= 0 then 'cost must be positive' end,
    case when exists (select 1 from repair where bridge_id=(p->>'bridge_id')::int and status='open')
         then 'open repair already exists' end ], null) $$;

create function apply_approve_repair(p jsonb) returns void language sql as $$
  insert into repair(bridge_id, estimated_cost, status)
  values ((p->>'bridge_id')::int, (p->>'estimated_cost')::numeric, 'open') $$;

create function propose_action(a text, p jsonb, who text, why text) returns uuid
language plpgsql security definer as $$
declare errs text[]; rid uuid;
begin
  perform 1 from action_type where name = a;                       -- whitelist before building a function name
  if not found then raise exception 'unknown action'; end if;
  execute format('select %I($1)', 'check_' || a) into errs using p;
  if cardinality(errs) > 0 then raise exception 'validation failed: %', errs; end if;
  insert into action_run(action_type, params, proposed_by, rationale) values (a,p,who,why) returning id into rid;
  return rid;
end $$;

create function decide_action(rid uuid, approve boolean, who text, note text) returns void
language plpgsql security definer as $$
declare r action_run%rowtype; errs text[];
begin
  select * into r from action_run where id = rid and status = 'proposed' for update;
  if not found then raise exception 'not pending'; end if;
  if r.proposed_by = who then raise exception 'proposer cannot approve'; end if;
  if not approve then
    update action_run set status='rejected', decided_by=who, decided_at=now(), decision_note=note where id=rid;
    return; end if;
  execute format('select %I($1)', 'check_' || r.action_type) into errs using r.params;   -- re-validate
  if cardinality(errs) > 0 then
    update action_run set status='failed', error=array_to_string(errs,'; ') where id=rid; return; end if;
  perform set_config('app.actor', who, true);           -- local to this transaction
  perform set_config('app.action_run_id', rid::text, true);
  execute format('select %I($1)', 'apply_' || r.action_type) using r.params;
  update action_run set status='applied', decided_by=who, decided_at=now(), applied_at=now(), decision_note=note where id=rid;
end $$;
```
The action name is whitelisted against `action_type` and quoted with `%I` before it is used to build a function name.

## 4. Who can write what (this is where the safety lives)
- Agent role: `grant select` on views, `grant execute on function propose_action`. **No direct DML.** Row-level security limits which rows it can read ([Postgres RLS](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)).
- Human role: `grant execute on decide_action` for the approver role.
- The agent therefore can only create `proposed` rows, which is exactly the "human signs off" story for the adoptability rubric.

## 5. Link traversal and object sets
- One hop: join via registry `join_sql` or PostgREST embedded resources (`/bridge?select=*,inspection(*)`).
- Multi-hop: `with recursive` CTE; only add Apache AGE ([apache-age.md](apache-age.md)) if graph queries become the product.
- Object set JSON, mirroring Foundry's base/filter/union/intersect/subtract/searchAround (the operator list is visible in przyval/openfoundry, see [palantir-osdk-and-emulators.md](palantir-osdk-and-emulators.md)): compile to SQL with bound parameters; reject unknown fields and operators.

## 6. Agent surface (MCP)
Expose the same tool names the Python reference implementation uses ([foundry-ontology-open.md](foundry-ontology-open.md)): `describe_ontology`, `list_object_types`, `search_objects`, `get_object`, `get_linked_objects`, `list_actions`, `propose_action`, plus read-only `get_action_status` and `get_edit_history(object)`. Do **not** expose `decide_action` to the agent. Tool input schemas come straight from `action_type.params_schema`.

## 7. Optional upgrades
- Valid-time on facts (`valid_from`, `valid_to`) for "condition rating as of date" (what Graphiti does for graphs).
- Branching ("what-if scenarios") is hard in plain Postgres; TerminusDB has it natively ([terminusdb.md](terminusdb.md)). Cheap substitute: a `scenario_id` column on an overlay table.
- Edit-history UI: `select * from edit_log where table_name='bridge' and pk = '"123"'` joined to `action_run` for the "why".

## Open questions
- Smoke-test all SQL on real Postgres 16+ (parameter typing in `format`/`execute`, `pk` extraction when the key is not named `id`).
- Idempotency and concurrent approval of two actions touching the same row.
- Where to enforce approver roles in production: DB roles vs app auth (Supabase Auth JWT claims into `app.actor`).
