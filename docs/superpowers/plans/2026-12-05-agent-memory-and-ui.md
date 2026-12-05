# Agent: Fix, Memory and UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement YOUR package's task(s). Steps use checkbox (`- [ ]`) syntax. Three packages (A, M, U) run in parallel as separate cloud agents; they share only the contracts below.

**Goal:** The "Ask the desk" agent answers portfolio and building questions correctly with citations, remembers what matters across conversations (governed and inspectable), and has a clean agent panel based on Mobbin references.

**Architecture:** This is Mem0's open-source memory pattern (Apache-2.0), rebuilt natively on Cloudflare:
- An LLM extracts candidate memories from each turn, then decides per candidate whether to ADD, UPDATE, DELETE or NOOP it against similar existing memories.
- Memories are stored in D1 and embedded with Workers AI (`@cf/baai/bge-base-en-v1.5`, 768-dim) into Vectorize.
- Graphiti-style validity windows: a contradicted memory is *superseded*, never hard-deleted. Letta-style inspection: the user sees every memory and can forget it.
- Memories cite the evidence they rest on.
- A human-approved action becomes a shared "org" decision memory.

**Tech Stack:** Cloudflare Worker + D1 + Vectorize + Workers AI (Grok `xai/grok-4.7`, fallback `@cf/openai/gpt-oss-120b`), React 19 + Tailwind v4, vitest.

**Spec:** the user's request (2026-12-05 12:33), quoted:
> "This agent looks ugly and it dosnt work please get working … websearch open source agent memory things we can implement and get working so the memory aspect of our agent is good … use mobbin to understand good UI/UX for agents."

Also read `CONTRACT.md`, `research/05-design/mobbin-redesign-brief.md` and `research/05-design/design-direction.md`.

## Global Constraints
- Deadline: everything pushed and verified on live by **14:15 ET**. The demo freezes at 14:30 and is submitted at 15:00.
- Repo `Metdez/capital-decision-desk`, branch `main`. Every push auto-deploys (`.github/workflows/deploy.yml`, which also applies `migrations/000[2-9]*.sql`). Live: https://capital-desk.zh-a16.workers.dev
- Run `git pull --rebase origin main` before every push. Never force-push. Commit only your own paths. End commit messages with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- No mock data: every value shown comes from D1 or the API. Empty means an honest empty state.
- Provenance is never dropped: PUBLIC / DERIVED / SIMULATED on every value and every memory.
- The AI only *proposes*; humans approve. Memory never auto-applies data edits.
- Ponytail style: the smallest complete change. No new npm dependencies.
- Contracts that are already merged (do not change their signatures): `worker/memory.ts` exports, `migrations/0002_memory.sql`, the `/api/memory*` and `/api/threads*` routes in `worker/index.ts`, and `handleAgent(req, env, url, ctx?)`.

## Review Focus
1. **Cross-building question with no building open** ("Which featured buildings have conflicting sources?"). It must name BPS-049 (roof 1998 vs 2016) and BPS-124 (boiler), with citations, in under 30 s. (Package A.)
2. **A memory contradicts a newer statement** (e.g. "roof year confirmed 1998" after "roof year unclear"). The old memory becomes `superseded` with `invalid_at` set; it is not duplicated and not lost. (Package M.)
3. **Persona isolation.** The planner never recalls the director's private memories; both recall `org` memories. (Package M.)
4. **Vectorize or the embedding call fails or is slow.** Chat still answers (recall falls back to recent D1 memories), and `remember` never throws into the request. (Packages M and A.)
5. **The model cites a memory id** (`[[mem:<id>]]`). It renders as a "Memory" chip, not a broken citation, and a forgotten memory is never recalled again. (Packages A and U.)

---

### Task A (package A, owns `worker/agent.ts`, `worker/agent.test.ts`, `worker/llm.ts`, `scripts/eval-agent.sh`): fix the agent + wire memory

**Root cause (verified 12:35):**
- Every tool needs a `building_id`. There is no portfolio tool.
- So "which featured buildings have conflicting sources?" makes Grok guess with `search_buildings("featured")`. It burns its steps against the 5-step / 30 s cap, then either gives an uncited final answer (which the validator turns into IDK, as in the user's screenshot) or answers wrongly (it missed BPS-049).

**Interfaces:**
- Consumes: `recall`, `saveTurn`, `remember` and `MemoryHit` from `worker/memory.ts`; `handleApi` for `/api/conflicts`, `/api/facts` and `/api/buildings`.
- Produces: the chat response gains `thread_id: string` and `memories_used: MemoryHit[]`, and the request accepts an optional `thread_id`. Everything else in CONTRACT's response stays. A cited memory becomes a citation `{type:'row', table:'memory', pk:<memory_id>, column:'text', value:<text>, provenance}` under the key `mem:<memory_id>`.

- [ ] **A1 failing test** (`agent.test.ts`): `TOOL_DEFS` includes `list_featured_buildings`, `list_conflicts` and `portfolio_facts`. `list_conflicts` has no required params.
- [ ] **A2 implement:**
  - `list_featured_buildings` returns the featured buildings with id, name, conflict_count and open_work_orders, from `/api/buildings` where `featured = 1`.
  - `list_conflicts({building_id?})` reads `/api/conflicts`, the same data as the screen; it registers cite ids exactly as `get_conflicts` does.
  - `portfolio_facts` reads `/api/facts` and makes the rows citable.
  - The system prompt says: "for questions about several or all buildings use list_* / portfolio tools first."
  - Allow parallel tool calls in one step, and keep MAX_STEPS 5.
  - If the forced final answer has no valid citations but tools did return citable data, make one more call: "Rewrite your answer citing only these ids: …". Return IDK only if that also fails.
- [ ] **A3 memory wiring in `chat()`:**
  - Before the loop, run `recall(env, {user_id, query: last user message, building_id})` with a 1.5 s timeout race (on timeout use []).
  - Add a "What the desk remembers (cite as [[mem:<id>]]; memories are not evidence; prefer documents and tables when they disagree)" block to the system message, and register each hit in `ctx.seen` as `mem:<id>`.
  - After the answer: `thread_id = await saveTurn(...)`, then `ctxExec?.waitUntil(remember(env, {...turn, thread_id}))`.
  - Pass the prior thread messages from the request as today. History stays client-provided, so the agent does not depend on M's thread reads.
- [ ] **A4 eval script** `scripts/eval-agent.sh` (curl against live; prints PASS/FAIL per case):
  1. "Which featured buildings have conflicting sources?" → answer contains `BPS-049` and `1998`, and has ≥1 citation.
  2. With BPS-049 open: "When was the roof installed?" → contains both `1998` and `2016`.
  3. With BPS-124 open: "Is the boiler eligible for Accelerated Repair?" → contains "not" and ≥1 citation.
  4. "How big is the FY27 capital plan?" → contains `579` or `659`.
  5. Memory round-trip: thread 1 says "Remember: I present to the School Committee on Dec 10 and want roof issues first." Wait 15 s. A new thread asks "What do you remember about my priorities?" → contains `roof`, and `memories_used` has length ≥1. (This passes once M lands; until then it is FAIL, which is expected.)
- [ ] **A5 verify:** `npx vitest run worker` passes, then push and run `bash scripts/eval-agent.sh`. Cases 1–4 PASS. Commit.

### Task M (package M, owns `worker/memory.ts`, `worker/memory.test.ts`, and a ≤10-line hook in `worker/actions.ts`): governed long-term memory

**Interfaces:**
- Produces: the exports already stubbed in `worker/memory.ts`, with the exact signatures shown there.
- HTTP routes:
  - `GET /api/memory?building_id=` → `{ memories: MemoryRow[] }` for the `X-Demo-User` user plus `org`, newest first, including superseded ones. Each `MemoryRow` is a full `memory` row with `citations` parsed.
  - `DELETE /api/memory/:id` → sets `status='forgotten'`, deletes the vector, writes a `memory_event` FORGET row, and returns the row. Only the owner may do this; an `org` memory can be forgotten only by a superintendent or director role.
  - `GET /api/memory/:id/events` → `memory_event[]`.
  - `GET /api/threads?building_id=` → the user's threads, newest first.
  - `GET /api/threads/:id` → `{ thread, messages }` (owner only, else 404).

- [ ] **M1 failing tests** (`memory.test.ts`, pure functions with no Cloudflare):
  - `parseExtraction(text)` returns `[{kind,text,provenance,building_id}]` from model JSON, drops invalid kinds, and caps the list at 5.
  - `decideOps(candidates, neighbours, modelJson)` maps to `{op:'ADD'|'UPDATE'|'DELETE'|'NOOP', memory_id?, text}`. An unknown `memory_id` becomes ADD.
  - `isDuplicate` is true when cosine ≥ 0.92.
  - The `recall` ranking score is `0.7*similarity + 0.2*recency(30-day half-life) + 0.1*(kind==='decision')`.
- [ ] **M2 implement:**
  - Embed with `env.AI.run('@cf/baai/bge-base-en-v1.5', {text:[...]})` and store in `env.MEMORY_INDEX`, with vector id = memory_id and metadata `{user_id, building_id}`.
  - `recall`: query top 8 with the filter `user_id ∈ {user, 'org'}` (two queries if `$in` isn't supported), join the active D1 rows, re-rank and return k (default 5). On any error, fall back to the 5 newest active D1 memories for the user and building.
  - Write a `RECALL` memory_event per returned id (batched).
  - `saveTurn`: upsert the thread (title = the first 60 chars of the first user text) and insert 2 message rows.
  - `remember`: one Grok call (`callLlm` from `llm.ts`, JSON in the prompt, 20 s) extracts up to 5 candidates.
    - Keep only durable things: user preferences or priorities, decisions, confirmed facts, open questions. Never chit-chat, and never restate table values already in D1.
    - For each candidate, find neighbours (top 3, same user). One Grok call decides the ops in Mem0 style.
    - ADD: insert the row and its vector. UPDATE: write the new text and re-embed. DELETE: set `status='superseded'`, `invalid_at=now`, `superseded_by` = the new id.
    - Every op writes a `memory_event` with actor `agent` and the model.
    - Provenance = the weakest provenance among the turn's citations the memory relies on (PUBLIC if none).
  - `rememberDecision`: on an applied run, ADD an `org` memory of kind `decision`: "<action_type> on <object> approved by <decided_by>: <rationale>", with `source_type='action'` and `source_ref=run_id`.
  - Hook: in `worker/actions.ts` `decideAction`, after the apply batch succeeds, call `rememberDecision(env…)`. `decideAction` receives only `db`, so add an optional trailing param `onApplied?: (run) => Promise<void>` and pass it from `api.ts`'s decide route. That is a 2-line change in `api.ts`; you may touch only that route.
- [ ] **M3 verify:** `npx vitest run worker/memory.test.ts` passes. Push, then on live:
  - `POST /api/agent/chat` with "Remember: I present to the School Committee on Dec 10 and want roof issues first."
  - After 15 s, `GET /api/memory` (header `X-Demo-User: director`) lists a preference memory.
  - `GET` as `planner` does not list it.
  - `DELETE` it as director; a fresh chat no longer recalls it.
  - Report the curl outputs. Commit.

### Task U (package U, owns `src/Ask.tsx`, new `src/Memory.tsx`, the agent-panel bits in `src/ui.tsx`, and the nav-link and route lines only in `src/App.tsx`): agent panel UX from Mobbin

Mobbin references, described in words:
- **Retool Agents chat** ([screen](https://mobbin.com/screens/f85c86fe-c95a-4b49-a06b-0c838fffadb1)): each answer shows a collapsible "Fetched order details · 5 seconds" line, then "Using tool: get_order_details ✓" rows, then the answer. A right rail, "Current activity", lists tool inputs.
  - **Ours:** a collapsible "Worked for 8 s · checked 3 sources" line. Tool calls are shown as plain-language steps ("Read conflicts for BPS-049", "Ran MSBA rules for BPS-124"), each with a ✓.
- **Braintrust Loop** ([screen](https://mobbin.com/screens/e21177fa-80a1-42b8-8b3c-3019db5d787e)): the user message sits in a bordered card with a context chip ("My Project"). A "Used 5 tools · 8s ›" line, then a structured answer with bold headings and bullets. The composer has context chips and a model selector.
  - **Ours:** a context chip in the composer ("BPS-049 Boston Latin Academy ×", or "All buildings"). Answers render markdown with headings and bullets. The model name sits in the footer.
- **Productboard Spark** ([screen](https://mobbin.com/screens/5358d8e6-5ae8-462a-8ef3-08da69024e2d)): a "Thinking" shimmer state; a left list of "Recent chats" and "Agent knowledge".
  - **Ours:** a shimmer while waiting, with a live elapsed-seconds counter. A "Recent" thread list from `GET /api/threads`; clicking one reloads it from `GET /api/threads/:id`.
- **Intercom / Slite / Contra empty states** ([1](https://mobbin.com/screens/c9b71ba0-6b38-4aeb-96e4-26e9f9a8cab1), [2](https://mobbin.com/screens/11ae5c02-e273-4493-aecd-991c5dba7974), [3](https://mobbin.com/screens/3c52e51f-eec0-4d3a-9e97-9e7609b18238)): a big question headline ("Where shall we start?") over a composer and 3–4 full-width suggestion rows, each with an icon, title and one-line subtitle.
  - **Ours:** the headline "What do you need for the committee?" and 4 suggestions built from live data: the featured buildings that have conflicts (from `/api/buildings`), plus "Draft the committee brief" when a building is open. These are not hardcoded questions about specific values.
- **Grammarly / Pi citations** (already in the redesign brief): numbered superscript chips in the text, and a "Sources" list under the answer showing doc · page · quote snippet. Clicking a chip opens the existing highlighted PDF viewer via `CiteCtx`, or the row flash for row citations.
- **Base44 Memory** ([screen](https://mobbin.com/screens/9128eb56-60e7-42e2-a406-fc289c4781a1)): the headline "Review what your agent remembers and where each memory came from", with tabs Knowledge / Working context / Memory log.
  - **Ours:** a `/memory` page with tabs **Remembered** (active), **History** (superseded and forgotten, with the reason) and **Log** (memory_event).
- **Pi saved memories** ([screen](https://mobbin.com/screens/c4d1d2c6-88a8-4051-89a7-fb893f4710f8)): category filter chips (All / Preferences / Work); each row has its text and a trash icon; a "Delete memory" confirm dialog says "This cannot be undone" with Cancel / Forget.
  - **Ours:** chips All / Preferences / Decisions / Facts / Open questions. Each row shows the text, a provenance badge, the building chip, a source link (thread or run) and a Forget button with a confirm dialog.
- In the panel, under each answer: "Used 2 memories" chips. A memory chip opens that memory on `/memory`.

- [ ] **U1:** in `Ask.tsx`, fix the rendering:
  - `[[id]]` markers become numbered chips mapped through `citations` (the key is `evidence_id` for doc citations, `table:pk:column` or `mem:<id>` for rows). Today the raw markers or the IDK leak through.
  - A "Sources" list goes under each answer.
  - Error states show the API's `error` text with a Retry button.
- [ ] **U2:**
  - Empty state + suggestions (data-driven).
  - Shimmer with an elapsed counter.
  - Collapsible steps line.
  - Context chip in the composer.
  - Send `thread_id` back on follow-ups, and start a new chat with a "New chat" button.
  - A "Recent" thread list.
  - The panel is wider (`min(520px, 40vw)`), with the violet AI marker only on AI content.
- [ ] **U3:** `src/Memory.tsx` page and a nav link "Memory" in `App.tsx`. Empty state: "The desk hasn't remembered anything yet. Tell it a priority in Ask the desk."
- [ ] **U4 verify:** `npm run build` passes. Push. On live, load `/`, open Ask, send the portfolio question, and check that chips render and that clicking one opens the PDF highlight. `/memory` loads (empty is fine until M lands). Commit.

## Execution
Three cloud agents run in parallel (A, M, U). The orchestrator integrates afterwards: it re-runs `scripts/eval-agent.sh`, walks the UI and updates `DEMO.md` with a memory beat.
