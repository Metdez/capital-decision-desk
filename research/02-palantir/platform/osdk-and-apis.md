---
title: Ontology SDK (OSDK), Developer Console and platform APIs
type: concept
domain: platform
confidence: HIGH
sources: [https://www.palantir.com/docs/foundry/ontology-sdk/overview/, https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm, https://www.palantir.com/docs/foundry/api/ontology-resources/actions/apply-action/]
related: [ontology-core.md, action-types.md, security-model.md, llm-grounding-ontology-as-tools.md]
updated: 2026-12-05
---

# OSDK and APIs

## OSDK
The Ontology SDK gives typed access to the Ontology from your own dev environment: npm (TypeScript), pip/Conda (Python), Maven (Java) and an OpenAPI spec for other languages. Foundry acts as the backend: high-scale queries, writeback, and governance ([OSDK overview](https://www.palantir.com/docs/foundry/ontology-sdk/overview/)). Benefits listed: fast start, type safety (types generated for the subset of the Ontology you select), centralized maintenance, and a token scoped to chosen ontological entities plus the user's own permissions.

Capabilities: filtered/sorted/paged object queries, link traversal, action execution, real-time subscriptions (TS SDK and WebSocket), custom Workshop widgets ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)). TS example: `client(Employee).fetchPage()`.

Important caveat from the docs: row/column controls (restricted views, object and property security policies) filter what the user can read through the OSDK but do not follow data into your app; use markings/CBAC to protect downstream ([OSDK overview](https://www.palantir.com/docs/foundry/ontology-sdk/overview/)).

## Developer Console
Creates and manages OSDK apps, OAuth clients, hosting on Foundry subdomains, and **Ontology MCP (OMCP)**, which exposes selected ontology resources as MCP tools so external agents can read objects and run actions (OAuth 2.0 authorization-code or client-credentials); MCP Hub lists them. A separate **Palantir MCP** (70+ tools) helps builders modify ontology types but cannot write data ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)).

## REST API
Families: datasets (branches, transactions, files, views), filesystem, admin (users, groups, markings), orchestration (builds, schedules), connectivity, SQL queries, media sets, ontology (query and edit), AIP chatbots, audit logs, checkpoints. Apply-action example: `POST /api/v1/ontologies/{ontologyRid}/actions/{actionApiName}/apply` with Bearer token and `{"parameters": {...}}`; third-party OAuth needs `api:ontologies-read api:ontologies-write` ([apply action](https://www.palantir.com/docs/foundry/api/ontology-resources/actions/apply-action/)).

## Rebuild notes
A code-generator over the object/link/action schema (OpenAPI to typed client) plus scoped tokens is the minimum. MCP exposure of the same schema is the modern AI-facing equivalent.

## Open-source equivalent candidates
OpenAPI Generator, openapi-typescript, Hasura, PostGraphile, Prisma, tRPC, Model Context Protocol SDKs, FastMCP, Keycloak (OAuth), Ory Hydra, Supabase.

## Open questions
- OSDK generation internals (how types track ontology changes/versions) not read in detail.
- Subscription protocol specifics not verified.
