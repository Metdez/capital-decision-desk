---
title: "Repo eval: TerminusDB"
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/terminusdb/terminusdb, https://terminusdb.com/docs/terminusdb-explanation, https://terminusdb.com/docs/terminusdb-vs-neo4j]
related: [comparison.md, typedb.md, patterns.md, linkml.md]
updated: 2026-12-05
---

# TerminusDB

**Verified via `gh api` 2026-12-05:** 3,502 stars, Apache-2.0, last push 2026-12-05, Prolog (core) with JS/Python clients. Not archived.

## Fit
| Criterion | Assessment |
|---|---|
| Objects + Links | Schema-enforced JSON documents linked in a graph (JSON-LD/RDF semantics, closed-world schema checks on every transaction). Document classes = Object types; links = document references. |
| Actions | None. |
| Typing / codegen | Document schema with constraints; LinkML has `gen-terminusdb`. GraphQL and REST auto-exposed. |
| Postgres | No, standalone store. |
| **Audit / edit history** | **Best in class**: every update is an immutable commit; branch, merge, diff (field level), time-travel queries, push/pull/clone. This is the closest open-source analogue to Foundry's branching and edit history. |
| MCP | Not found in my search (unverified absence). |
| Setup | 1 day: plausible via Docker + REST; WOQL (Datalog) is a learning curve. |
| Maturity | Decade-old project, small company, Prolog core is a hiring and contribution risk. |

## Verdict
Interesting for a 3-month build where "proposed change on a branch, human approves, merge" maps cleanly to sign-off. For a 1-day build the Postgres pattern is faster. Worth a spike if the team wants branch-based approval as a demo.

## Open questions
- Throughput at hundreds of thousands of documents; auth model in OSS version.
- Is there a maintained MCP server?
