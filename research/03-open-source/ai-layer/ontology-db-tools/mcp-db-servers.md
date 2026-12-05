---
title: MCP database servers: Postgres, DuckDB, SQLite, Neo4j (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/modelcontextprotocol/servers-archived, https://github.com/crystaldba/postgres-mcp, https://github.com/motherduckdb/mcp-server-motherduck, https://github.com/neo4j-contrib/mcp-neo4j, https://github.com/neo4j/mcp, https://github.com/googleapis/genai-toolbox, https://pypi.org/project/mcp-server-motherduck]
related: [fastmcp.md, ../comparison.md]
updated: 2026-12-05
---

# MCP database servers

Gh api facts, 2026-12-05.

| Server | Stars | License | Last push | Lang | Note |
|---|---|---|---|---|---|
| [modelcontextprotocol/servers-archived](https://github.com/modelcontextprotocol/servers-archived) | 304 | MIT | 2025-05-28 | JS | **Archived.** Holds the old official Postgres and SQLite servers. Do not use. |
| [crystaldba/postgres-mcp](https://github.com/crystaldba/postgres-mcp) | 3,521 | MIT | 2026-11-30 | Python | Postgres with access modes, index tuning, health checks. Active replacement. |
| [googleapis/genai-toolbox](https://github.com/googleapis/genai-toolbox) | 17,073 | Apache-2.0 | 2026-12-05 | Go | Multi-database MCP server, config-defined tools. Not deeply evaluated. |
| [motherduckdb/mcp-server-motherduck](https://github.com/motherduckdb/mcp-server-motherduck) | 547 | MIT | 2026-11-14 | Python | DuckDB and MotherDuck. `uvx mcp-server-motherduck --db-path local.db --read-only` opens a local file read-only with short-lived connections ([PyPI](https://pypi.org/project/mcp-server-motherduck)). |
| [neo4j-contrib/mcp-neo4j](https://github.com/neo4j-contrib/mcp-neo4j) | 994 | MIT | 2026-09-09 | Python | Community Neo4j servers (cypher, memory, data modeling). |
| [neo4j/mcp](https://github.com/neo4j/mcp) | 310 | **GPL-3.0 notice** (gh: NOASSERTION; NOTICE says GPL, with separate terms when used with Aura or commercial Neo4j) | 2026-12-04 | Go | Official Neo4j server. Copyleft flag for redistribution. |
| [modelcontextprotocol/servers](https://github.com/modelcontextprotocol/servers) | 92,555 | MIT to Apache-2.0 transition (gh: NOASSERTION) | 2026-12-05 | TS | Remaining reference servers (filesystem, git, memory, fetch). |

**Which for us.** Our data are flat CSV/Parquet joins (bridges by structure number, schools by building id). A local **DuckDB file + read-only mode** covers most agent SQL. Postgres only if we need concurrent writes for proposals/audit. Neo4j only if a graph engine is mandated; Postgres/DuckDB handle link types via joins.

**Caution.** Generic "run any SQL" servers give the LLM a write-capable or unbounded surface. For government demos prefer our own narrow tools ([fastmcp.md](fastmcp.md)) and keep generic SQL read-only.

## Open questions
- DuckDB MCP alternatives (e.g. other community servers) not compared; `duckdb/duckdb-mcp` does not exist on GitHub (404).
- Neo4j official server GPL scope not legally reviewed.
