---
title: "Repo eval: ObjectStack (objectstack-ai/framework)"
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/objectstack-ai/framework, https://github.com/objectstack-ai/framework/blob/main/LICENSING.md]
related: [comparison.md, recommendation.md, patterns.md, helix-foundry.md]
updated: 2026-12-05
---

# ObjectStack (objectstack-ai/framework)

**Verified via `gh api` 2026-12-05:** 112 stars, Apache-2.0 (the `ui/` folder is MIT; per LICENSING.md), last push 2026-12-05, TypeScript, created 2026-01-18, not archived. Cloud and Enterprise editions are commercial and outside the repo.

## What it is
"The ontology is the software": you declare Objects (typed fields, relations, validation, formulas), Actions (permission-checked server operations), permissions (RBAC plus row and field level), flows, approvals ("multi-step chains with queues and a full audit trail") and agent tool definitions as typed metadata. The runtime then serves generated REST and realtime endpoints, a typed client SDK, a Console UI, and an MCP server at `/api/v1/mcp` that is on by default ([README](https://github.com/objectstack-ai/framework)). Datasources: PostgreSQL, MySQL, SQLite, MongoDB, in-memory.

## Fit against the Palantir vocabulary
| Criterion | Assessment |
|---|---|
| Objects + Links + Actions | Yes on all three, plus approvals. Closest match to a Foundry-shaped runtime that I found. |
| Schema typing and codegen | Typed metadata, `npm run validate` gate, typed client SDK. |
| Runs on Postgres/SQLite | Yes, both. |
| Audit and edit history | Claims "audit records what it did" and approval audit trail. Not verified how granular (per-field before/after?). |
| MCP / agent friendliness | Best in class here: objects and exposed actions become governed MCP tools; read-only identity refused in the demo. |
| Self-description | README states it is "not a knowledge-representation ontology (no inheritance, no axioms, no reasoner)" and not a semantic layer over existing systems. It is an app-definition ontology. |
| Setup time | 1 day: plausible if the team knows TypeScript (`npm create objectstack@latest`). 3 months: risky, see below. |
| Maturity | Low. Under 1 year old, 112 stars, one org. Not run by me. |

## Verdict
Highest upside for a 1-day build **if** it runs cleanly on first try. Do a 30-minute spike before committing. Main risks: young project, its own metadata dialect (lock-in), unknown audit granularity, and loading ~141 schools / bridge rows needs a seed step. The "agents write the metadata" workflow is attractive for a hackathon.

## Open questions
- Does the audit trail record field-level before/after values and the approving user? Needs a hands-on test.
- Can it point at an existing Postgres schema (brownfield) or only create its own tables?
- Production readiness for government use (SSO is claimed free in Community; unverified).
