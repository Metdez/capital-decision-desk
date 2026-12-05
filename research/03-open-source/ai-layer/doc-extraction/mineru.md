---
title: MinerU (repo eval)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/opendatalab/MinerU, https://github.com/opendatalab/MinerU/blob/master/LICENSE.md, https://mineru.net.cn/MinerU/reference/output_files]
related: [../xai-grok.md, ../comparison.md, docling.md]
updated: 2026-12-05
---

# MinerU

| Field | Value (gh api, 2026-12-05) |
|---|---|
| Repo | [opendatalab/MinerU](https://github.com/opendatalab/MinerU) |
| Stars / license | 84,758 / NOASSERTION: custom "MinerU Open Source License" |
| Last push / language | 2026-12-05 / Python |

**License flag.** Apache-2.0 plus extra terms: separate commercial license needed if you or affiliates exceed 100M monthly active users or USD 20M monthly revenue; plus an online-service attribution obligation ([LICENSE.md](https://github.com/opendatalab/MinerU/blob/master/LICENSE.md), first lines read; full text not reviewed). Irrelevant at our scale but procurement lawyers dislike custom licenses.

**What it is.** High-accuracy PDF parser with pipeline and VLM backends; outputs `middle.json` (page blocks, spans, bbox) and `content_list.json` (bbox normalised 0-1000) ([docs, Chinese](https://mineru.net.cn/MinerU/reference/output_files)).

**Verdict.** Strong alternative for hard scans/formulas; custom license and Chinese-first docs lower its rank.

## Open questions
- Benchmarks vs Docling on English government forms not run.
