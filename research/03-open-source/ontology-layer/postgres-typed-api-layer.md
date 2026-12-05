---
title: "Repo eval: Typed API over Postgres (PostgREST, Supabase, pg_graphql, Hasura, PostGraphile, Prisma/ZenStack)"
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/PostgREST/postgrest, https://github.com/supabase/supabase, https://github.com/supabase/pg_graphql, https://github.com/supabase-community/supabase-mcp, https://github.com/hasura/graphql-engine, https://github.com/graphile/crystal, https://github.com/zenstackhq/zenstack, https://github.com/prisma/prisma, https://github.com/supabase/supa_audit, https://github.com/pgmemento/pgmemento, https://www.reddit.com/r/Hasura/comments/1k1rzd8/hasura_v3_is_not_open_source_and_worse_the_build, https://the-guild.dev/graphql/hive/alternatives/hasura]
related: [comparison.md, patterns.md, recommendation.md]
updated: 2026-12-05
---

# The cheap "Ontology SDK": generated typed APIs over Postgres

If Objects are tables, Links are foreign keys and Actions are SQL functions, then a generated API **is** the Ontology SDK.

| Repo | Stars | License | Pushed | Lang | What you get |
|---|---|---|---|---|---|
| PostgREST/postgrest | 27,774 | MIT | 2026-12-05 | Haskell | REST + OpenAPI from schema; **RPC endpoint for every Postgres function** = Actions; row-level security via Postgres roles; embedded resource joins = link traversal |
| supabase/supabase | 115,874 | Apache-2.0 | 2026-12-05 | TypeScript | Bundles PostgREST, Auth, Realtime, Studio, `supabase gen types` for TS types |
| supabase/pg_graphql | 3,366 | Apache-2.0 | 2026-11-03 | Rust | GraphQL from schema inside Postgres |
| supabase-community/supabase-mcp | 3,035 | Apache-2.0 | 2026-12-04 | TypeScript | MCP server for Supabase projects (dev-oriented, SQL and schema tools; prompt-injection caution applies; unverified details) |
| hasura/graphql-engine | 32,123 | Apache-2.0 (v2 core, v3 engine) | 2026-12-03 | TypeScript/Haskell/Rust | v2 mature. **v3 (DDN)**: engine open, but CLI, console and LSP reportedly proprietary and a cloud login is needed to build (Hasura staff, Reddit; The Guild). Hasura pivoted to PromptQL (June 2025). Avoid v3 for adoption. |
| graphile/crystal (PostGraphile) | 12,939 | MIT | 2026-12-02 | TypeScript | GraphQL from schema with plugins; not hands-on tested |
| zenstackhq/zenstack | 2,969 | MIT | 2026-12-05 | TypeScript | Schema-first (Prisma-style) with **access policies in the schema**, typed ORM client, auto-generated API; closest to an "Ontology SDK" in code |
| prisma/prisma | 47,823 | Apache-2.0 | 2026-12-05 | TypeScript | Typed client codegen from schema |
| supabase/supa_audit | 670 | Apache-2.0 | 2024-01-03 | PLpgSQL | **Archived** generic audit trigger. Don't depend; copy the idea ([patterns.md](patterns.md)). |
| pgmemento/pgmemento | 417 | **LGPL-3.0** | 2026-04-27 | PLpgSQL | Audit/versioning extension with row-level change log and restore |

## Fit
- Objects, Links: yes (tables, FKs). Actions: Postgres functions plus RPC, with validation in PL/pgSQL or constraints. Typing and codegen: strong (TS types, OpenAPI, GraphQL schema). Runs on Postgres natively. Audit: not built in, add triggers.
- MCP: Supabase MCP exists; PostgREST/OpenAPI can be wrapped by generic OpenAPI-to-MCP tools (unverified); a hand-written MCP over a handful of functions is about 100 lines.
- Setup: 1 day: excellent (hours). 3 months: excellent, boring, procurable. Government-friendly: Postgres is the lowest-risk dependency in the stack.

## Verdict
Best **foundation** for both horizons. See [recommendation.md](recommendation.md).

## Open questions
- Self-hosted Supabase operational overhead vs plain Postgres + PostgREST container.
- Whether Supabase hosted (US region) is acceptable for state data; self-host assumed.
