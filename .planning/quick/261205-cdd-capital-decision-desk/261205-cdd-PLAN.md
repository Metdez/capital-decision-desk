---
quick_id: 261205-cdd
slug: capital-decision-desk
mode: quick (GSD), parallel waves
created: 2026-12-05T11:15-05:00
deadline: 2026-12-05T15:00-05:00 (hackathon lock)
must_haves:
  truths:
    - "A judge can open a public URL and see the 5 featured BPS buildings with real + simulated data, each value badged PUBLIC/DERIVED/SIMULATED"
    - "BPS-049 shows the roof conflict (PDF 1998/4 vs table 2016/2) with a clickable page+quote citation that opens the PDF"
    - "The MSBA pathway check gives a verdict per program with rule citations, and blocks on facts a human must confirm"
    - "The AI (Grok 4.7 via Cloudflare) answers a committee question with citations and can only PROPOSE actions"
    - "A different persona approves; the audit log shows who, when, model, evidence"
  artifacts:
    - "Deployed Worker capital-desk on workers.dev"
    - "D1 capital-desk loaded: 141 buildings, systems, work orders, capital plan (deduped), MSBA list, enrollment, evidence/findings"
  key_links:
    - "../../../CONTRACT.md"
    - "../../../../research/06-council/product-concepts.md"
---

# Plan: Capital Decision Desk (Schools track)

## Goal
In ~3.5 hours of build time, ship a working, deployed agent that helps the BPS facilities director justify a renovation choice to the School Committee: every source side by side, contradictions caught with citations, MSBA pathway checked against the real rules, an AI-drafted brief, and human sign-off with an audit trail. Judged on: owner impact 30, real data 25, creativity/execution 25, adoptable in government 20.

## Decisions (locked)
| Decision | Choice | Why |
|---|---|---|
| Platform | Cloudflare Worker + static assets + D1 + Workers AI binding | No Docker on this machine; user asked for Cloudflare; one deploy, one URL |
| Model | `xai/grok-4.7` through Cloudflare unified billing (verified 10:58), fallback `@cf/openai/gpt-oss-120b` | Sponsor model, no separate xAI key needed |
| Database | D1 (SQLite) replaces Postgres from the council ADR | Same ontology: objects, links, action_run state machine, edit_log; D1 `batch` is transactional |
| Extraction | Offline, before the demo: pypdf page text → Grok JSON → quote-substring validator → evidence/finding rows | Pre-run = reliable demo; citations are exact substrings so they can't be invented |
| Rules | MSBA eligibility as code with page cites, not prompts | Judges (Tamarin, Enlaye) probe hallucination |
| Auth | Persona picker (`X-Demo-User`) | Shows proposer ≠ approver live; real SSO is pilot scope |
| UI | React 19 + Tailwind v4, light theme, dense, SIMULATED badges | `research/05-design/design-direction.md` |
| Scope | 5 featured buildings worked deeply; all 141 listed | Depth beats breadth |

## Wave plan (independent packages, file ownership in CONTRACT.md)

**Wave 0 — orchestrator (done 11:15):** scaffold, wrangler.jsonc, D1 created + schema applied, contract, router, deps installed, Grok verified.

**Wave 1 — six agents in parallel (11:20 → ~12:30).** No package waits on another: all share only the schema + CONTRACT shapes.

| Pkg | Agent | Deliverable | Done when |
|---|---|---|---|
| A data | Opus | `data/load.py` → `data/seed.sql` loaded to remote D1; trap fixes; `property_def` rows; `fact` rows; 10+ assertion tests | `python3 data/test_load.py` passes; D1 counts: building 141, featured 5, capital FY27 deduped 39 projects / $579.2M |
| B extraction | Opus | All 30 FCA + 12 minutes extracted via Grok; quotes validated; `data/evidence.sql` loaded; PDFs in `public/docs/`; regulation docs registered | `conflict_v` returns the BPS-049 Roof install_year conflict; every finding has an evidence row whose quote is a substring of its page |
| C API | Opus | `worker/api.ts`, `rules.ts`, `actions.ts` per CONTRACT; vitest for MSBA rules + decide guard | Endpoints answer against remote D1 in `npm run dev`; approve by proposer → 403 |
| D agent | Opus | `worker/agent.ts`, `llm.ts`: tool loop on Grok, 6 narrow tools, citation contract, brief drafting, `ai_call` logging | `POST /api/agent/chat` on BPS-049 returns an answer with ≥1 doc citation; brief endpoint returns tagged claims + a proposed run |
| E frontend | Opus | SPA: building queue, building page (evidence, conflicts, MSBA, money, work orders), PDF citation viewer, approvals inbox, audit log, AI side panel, persona picker | `npm run build` passes; screens work against live API (or graceful empty states while API lands) |
| F pitch | Opus | `DEMO.md`: 3-min pitch, click path, the 3 numbers, judge Q&A | Matches what the app actually does (re-checked in wave 3) |

**Wave 2 — orchestrator integration (~12:30 → 13:15):** merge, `npm run build`, `wrangler deploy`, smoke test every endpoint and the click path on the live URL, fix seams.

**Wave 3 — parallel polish + review (~13:15 → 14:30):** code review agent (security + correctness), UI polish agent, eval agent (gold set: 5 FCAs hand-checked → extraction accuracy number for the pitch), DEMO.md re-check against live app.

**14:30 freeze.** Redeploy only for breakage. 14:45 submit form with URL.

## Risks and mitigations
| Risk | Mitigation |
|---|---|
| Grok tool-calling via `env.AI.run` behaves differently from REST | D tests in first 15 min; fallback: call REST-compatible path or gpt-oss-120b |
| D1 import size (19k work orders) | A batches INSERTs; seed under D1 limits |
| Simulated shown as real | provenance on every value; badges in UI; brief claims tagged |
| A data trap makes a headline number false | A's assertion tests on the known traps (research/01-data/schools/data-traps.md) |
| Agents collide in git | strict file ownership; `git add <own paths>` only |
| Time | Wave 3 is cuttable; deploy happens at 12:30 regardless |

## Open questions
- Does the 2027 ARP round keep the 2025 roof-age criterion? Flag as "needs_human" in the MSBA check.
