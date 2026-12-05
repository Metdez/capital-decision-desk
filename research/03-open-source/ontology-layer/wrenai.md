---
title: "Repo eval: WrenAI (MDL semantic layer, GenBI)"
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/Canner/WrenAI, https://github.com/Canner/wren-engine]
related: [comparison.md, cube.md, nvidia-auto-ontology.md]
updated: 2026-12-05
---

# WrenAI

**Verified via `gh api` 2026-12-05:** Canner/WrenAI 18,477 stars, pushed 2026-12-04, Python. License is **multi-path**: `core/**`, `sdk/**`, `skills/**`, root = Apache-2.0; `docs/**` = CC BY 4.0; the LICENSE file states AGPL-3.0 "may in the future" cover new modules (text at LICENSE-AGPL-3.0 included pre-emptively). GitHub reports NOASSERTION. **Flag:** watch that future relicensing. The older Java `Canner/wren-engine` (659 stars, Apache-2.0) is **archived** (last push 2026-05-06), so older tutorials referencing it are stale.

## Fit
Current README positions it as an "open-source GenBI engine" giving agents (Claude Code, Cursor, MCP clients, LangChain) a governed semantic layer plus context layer, with business definitions kept as YAML/Markdown in Git, 22+ data sources, `pip install wrenai`. Models Objects/relationships in an MDL sense (models, joins, metrics), read-side. No Actions or edit history. Not hands-on tested; the project pivoted from a UI product to a CLI/skills model recently, so docs may lag.

## Verdict
Alternative to Cube for text-to-SQL grounding; less proven. Same role as [nvidia-auto-ontology.md](nvidia-auto-ontology.md). Not recommended as primary due to relicensing watch-item and churn.

## Open questions
- Which exact directories are Apache-2.0 today for `core/` vs the AGPL-reserved modules?
