---
title: Research vault — map of everything
type: hub
domain: cross
confidence: HIGH
sources: [../Grokathon-main/README.md]
related: [SUMMARY.md, CONVENTIONS.md]
updated: 2026-12-05
---

# Research vault: open-source Foundry/AIP for MA infrastructure

**Start here:** [SUMMARY.md](SUMMARY.md) (the executive summary), then [06-council/](06-council/README.md) (the decisions). Rules for adding files: [CONVENTIONS.md](CONVENTIONS.md).

Built 2026-12-05 by 13 research agents, 3 Cloudflare agents and 5 council reviewers (all Sonnet). About 430 interlinked markdown files.

```mermaid
flowchart LR
  C[00 context<br/>event, judges] --> D[01 data<br/>what we have]
  D --> O[06 council<br/>decisions]
  P[02 palantir<br/>what we copy] --> O
  S[03 open source<br/>parts list] --> O
  M[04 domain<br/>standards + extra data] --> O
  X[05 design<br/>UI references] --> O
  CF[07 cloudflare<br/>hosting + AI] --> O
  O --> B[build-plan.md]
```

| # | Section | Files | What it answers | Hub |
|---|---|---|---|---|
| 00 | Context | 2 | What is the event, who judges, what did they say at kickoff? | [00-context/](00-context/README.md) |
| 01 | Data | 67 | What is every file, what does each column mean, how does it join, where are the traps? | [01-data/](01-data/README.md) |
| 02 | Palantir | 39 | How do Foundry and AIP work, and what has Palantir done with data like ours? | [02-palantir/](02-palantir/README.md) |
| 03 | Open source | 183 | Which repos give us each Foundry layer, with licenses verified? | [03-open-source/](03-open-source/README.md) |
| 04 | Domain | 46 | Which engineering standards to align with, and which extra public data joins? | [04-domain/](04-domain/README.md) |
| 05 | Design | 18 | What should it look like (Mobbin references, Palantir visual language, wireframes)? | [05-design/](05-design/README.md) |
| 06 | Council | 13 | What did the reviewers verify, decide and recommend? | [06-council/](06-council/README.md) |
| 07 | Cloudflare | 60 | Every Cloudflare product and AI model, compliance, pricing, and fit | [07-cloudflare/](07-cloudflare/README.md) |

## Most-used files

| Need | File |
|---|---|
| The decided stack | [06-council/architecture-decision.md](06-council/architecture-decision.md) |
| One ontology for both tracks | [06-council/unified-ontology.md](06-council/unified-ontology.md) |
| What to build, in order | [06-council/build-plan.md](06-council/build-plan.md) |
| Which product idea wins | [06-council/product-concepts.md](06-council/product-concepts.md) |
| The pitch | [06-council/demo-script.md](06-council/demo-script.md) |
| Data traps (Schools) | [01-data/schools/data-traps.md](01-data/schools/data-traps.md) |
| Data traps (Bridges) | [01-data/bridges/entity-relationship.md](01-data/bridges/entity-relationship.md) |
| Licenses | [06-council/license-table.md](06-council/license-table.md) |
| Screens to build | [05-design/screens-to-build.md](05-design/screens-to-build.md) |
| Grok/xAI API facts | [03-open-source/ai-layer/xai-grok.md](03-open-source/ai-layer/xai-grok.md) |

## Provenance key
`PUBLIC_` real published data · `DERIVED_` built from public sources · `SIMULATED_` synthetic. Simulated findings are never real conditions of real schools or bridges.

## Open questions
- See [SUMMARY.md](SUMMARY.md#open-questions).
