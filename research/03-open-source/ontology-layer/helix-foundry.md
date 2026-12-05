---
title: "Repo eval: Helix Foundry (HelixDB/helix-foundry)"
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/HelixDB/helix-foundry, https://www.helix-db.com/content/foundry/palantir-ontology-explained-and-an-open-source-option]
related: [comparison.md, recommendation.md, nvidia-auto-ontology.md, objectstack-framework.md]
updated: 2026-12-05
---

# Helix Foundry (HelixDB/helix-foundry)

**Verified via `gh api` 2026-12-05:** 2,350 stars, Apache-2.0, last push 2026-12-04, Go (per GitHub), created 2026-10-07. Stores the graph in HelixDB (separate repo `HelixDB/helix-db`, 6,346 stars, Apache-2.0, Rust).

## What it is
Self-described "open-source alternative to Palantir Foundry's ontology". Connect Postgres/MySQL/S3/SaaS connectors and documents; an agent drafts types, links and rules; you review and load into HelixDB; every value traces back to a row or quote; an "Analyst" answers questions with sources; Helix MCP lets agents query the graph. Docker Compose, ports 3000 and 8333, local models supported.

## Fit
| Criterion | Assessment |
|---|---|
| Objects + Links | Yes (drafted ontology, graph explorer). |
| Actions / writeback | **No.** Vendor's own comparison table says it "never writes to your sources" and governed actions are "not what Foundry does". This is a read-side ontology, so it cannot demonstrate human sign-off workflows by itself. |
| Provenance | Strong: every value traced to row or document quote. Useful for auditability scoring. |
| Edit history | Load-versus-load comparison in the Explorer; no per-edit audit because there are no edits. |
| Postgres | Reads from it; stores in HelixDB (own engine). |
| MCP | Yes. |
| Setup | Docker compose up is quick; ontology drafting needs an LLM key (Anthropic/OpenAI/Ollama). |
| Maturity | Very new (2 months old at time of writing) but high star count; vendor-promotional sources dominate the coverage. |

## Verdict
Good as a **read-side/explanation layer** or for showing provenance. Not sufficient alone because no Actions. Possible pairing: Helix Foundry for exploration, custom Postgres actions for decisions ([patterns.md](patterns.md)).

## Open questions
- Connector coverage is Postgres/CSV/Parquet friendly (good for the hackathon CSVs), but is the graph load incremental or full rebuild?
- Operational risk of depending on a young graph DB (HelixDB) for a government pitch.
