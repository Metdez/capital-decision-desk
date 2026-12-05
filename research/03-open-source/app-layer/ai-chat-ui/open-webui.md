---
title: Open WebUI repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/open-webui/open-webui]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# Open WebUI

**Verdict: USE only as stand-alone chat, not embeddable** (fit 2/5)

| Field | Value |
|---|---|
| Repo | [open-webui/open-webui](https://github.com/open-webui/open-webui) |
| Stars | 160,292 (GitHub API, 2026-12-05) |
| Licence | Custom 'Open WebUI License' with branding-preservation clause; multi-licence history (MIT before a cutoff commit). GitHub reports NOASSERTION |
| Last push | 2026-12-05 |
| Language | Svelte |
| Licence flag | Not OSI-open: branding clause |
| Palantir analogue | Self-hosted ChatGPT-style app with RAG, tools, pipelines |

## What it is

Large self-hosted chat UI with RAG/pipelines (unverified detail). LICENSE verified to include branding clauses and an MIT-before-cutoff history note.

## Risks and caveats

Branding restrictions; not a component for embedding in your app.

Stars, licence, push date and archived status were read with `gh api repos/open-webui/open-webui` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
