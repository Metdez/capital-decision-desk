---
title: FastMCP: writing our own ontology tools (repo eval)
type: repo-eval
domain: platform
confidence: HIGH
sources: [https://github.com/PrefectHQ/fastmcp, https://gofastmcp.com/docs/integrations/pydantic-ai, https://www.claudemarket.ai/blog/fastmcp]
related: [../xai-grok.md, ../comparison.md, mcp-db-servers.md, ../reference-architecture.md]
updated: 2026-12-05
---

# FastMCP (build our own ontology tools)

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [PrefectHQ/fastmcp](https://github.com/PrefectHQ/fastmcp) (jlowin/fastmcp redirects; same repo) |
| Stars / license | 28,865 / Apache-2.0 |
| Last push / language | 2026-12-05 / Python |

**What it is.** The standard Python framework for writing MCP servers: decorate a typed function with `@mcp.tool`, get a schema, validation and transport (stdio, Streamable HTTP). FastMCP 3 adds providers (OpenAPI-to-server, proxy), composition and built-in auth providers ([overview](https://www.claudemarket.ai/blog/fastmcp), a third-party blog; version numbers unverified).

**Palantir analogue.** The Ontology SDK / "Ontology tools" exposed to AIP: `get_object`, `search_objects`, `follow_link`, `propose_action`. We write ~6 of these over DuckDB/Postgres and every agent framework can consume them.

**Grok support.** Not model-bound. Pydantic AI consumes any MCP server via `MCPToolset` ([FastMCP integration doc](https://gofastmcp.com/docs/integrations/pydantic-ai)), including an in-process FastMCP instance (no network hop, good for a 1-day build).

**Recommended tool set (our design, not from a source).**
- Read: `list_object_types`, `get_object(type, id)`, `search_objects(type, filters)`, `follow_link(type, id, link)`, `run_readonly_sql(query)` (guarded), `get_document_passage(doc_id, page, bbox)`.
- Write (never executes directly): `propose_action(action_type, params, evidence[])` writes a row to a `proposals` table with status `pending`. Human approval flips it; a separate non-agent path applies it. See [reference-architecture.md](../reference-architecture.md).

**Verdict.** Use. Cheapest way to give the agent an auditable, typed ontology surface that outlives any framework choice.

## Open questions
- FastMCP 3 breaking changes vs 2.x if copying older tutorials (not checked).
- Per-user auth and row-level filtering story for government deployments.
