---
title: Streamlit repo evaluation
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/streamlit/streamlit]
related: [../README.md, ../comparison.md, ../reference-stack.md, ../recommendation.md]
updated: 2026-12-05
---

# Streamlit

**Verdict: USE (1-day Python-only teams)** (fit 4/5)

| Field | Value |
|---|---|
| Repo | [streamlit/streamlit](https://github.com/streamlit/streamlit) |
| Stars | 46,639 (GitHub API, 2026-12-05) |
| Licence | Apache-2.0 |
| Last push | 2026-12-05 |
| Language | Python |
| Licence flag | none (permissive) |
| Palantir analogue | Fastest Python path to a demo UI; chat elements built in |

## What it is

Python script becomes a web app: tables, charts (including pydeck/deck.gl), chat_message/chat_input, `st.dataframe` with selection. Apache-2.0. Ideal if the team's agent code is Python.

## Risks and caveats

Rerun model makes complex multi-panel Palantir-like layouts clumsy; custom graph needs components.

Stars, licence, push date and archived status were read with `gh api repos/streamlit/streamlit` on 2026-12-05. Feature descriptions marked `(unverified)` come from general knowledge, not a page read in this pass.

## Open questions

- Has anyone on the team used it? A 30-minute spike would confirm fit.
- Capability claims marked (unverified) need a docs check before committing.
