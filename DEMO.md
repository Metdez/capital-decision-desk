# Capital Decision Desk: live demo script

3-minute pitch in the running app, then 90 seconds of questions. No slides. Schools track.
Live URL: `https://capital-desk.zh-a16.workers.dev`

> Steps and numbers below were checked against the live API on 2026-12-05 ~12:40 PM ET (curl of the endpoint each screen uses). The UI is being restyled, so button labels may differ; click through once at 2:30 PM. Anything still marked **VERIFY** was not checked. Only say a number we have seen on the live screen.

---

## 1. The 3-minute pitch (timed)

| Time | Say (spoken, plain) | Do |
|---|---|---|
| **0:00–0:20 Hook** | "It's the night before the School Committee meets. The facilities director has to stand up and say why Boston Latin Academy gets a roof and TechBoston doesn't get a boiler. The evidence is in six places and they don't agree. If a councilor finds the contradiction first, she loses the room." | Desk home, five featured buildings. |
| **0:20–0:30 Honesty line** | "Quick note: the condition reports, minutes and work orders here are simulated by the organizers. They are not real conditions of real Boston schools. The MSBA rules, the capital plan, the MSBA project list and enrollment are real." | Point at a SIMULATED badge. |
| **0:30–1:05 The conflict** | "Boston Latin Academy. The consultant's report says the roof is a 1998 membrane, rated 4, leaking, $375,000 to replace. The district's own systems table says 2016, rated 2, good. Both can't be true. Click the citation: here's the page, here's the exact sentence." | BPS-049 → roof conflict card → click citation → PDF opens at the page. |
| **1:05–1:30 Why it matters** | "And this date isn't cosmetic. MSBA's Accelerated Repair program, in its 2025 round, wanted roofs installed 2006 or earlier, over $250,000. 1998 qualifies. 2016 doesn't. So the desk does not guess: it says *needs a human*, cites the rule, and tells you which fact to confirm." | MSBA panel: Accelerated Repair = `needs_human`, rule cite visible. |
| **1:30–1:55 Ask the desk** | "Now I ask it what a committee member would ask." Type: *"Can TechBoston's boiler go in the next Accelerated Repair application?"* "It says no: boilers left that program after 2022. And it points out the consultant gives the boiler 53% life left while 114 boiler failure work orders in the last 24 months say otherwise. Every claim has a citation." | AI panel on BPS-124 (or BPS-049), answer with citations. |
| **1:55–2:15 Draft + sign** | "Draft the committee brief. Every sentence is tagged real, derived or simulated. The AI can only *propose*. I'm the director who asked for it, so I can't approve it either. The superintendent signs." | Draft brief → switch persona to Superintendent → Approve. |
| **2:15–2:40 Why it's adoptable** | "Here's the record: who proposed, who approved, when, which model, which evidence. It exports as W3C PROV, so it's a public record you can hand over. It runs on the city's own Cloudflare account, open-source code, building-level data only, no student records. Rules are code with page cites, not prompts." | Audit log → open the run → PROV export. |
| **2:40–3:00 Close** | "The rules are MSBA's, and they apply to every district in Massachusetts. Load a town's buildings, consultant reports and capital plan, and this runs for any school committee next month. The AI drafts. People decide. Everything is on the record." | Stop on the audit log. |

If you are running long, cut the 1:30–1:55 question first. Never cut the honesty line or the approve click.

---

## 2. Click path

| # | Screen / click | What must be visible | Status |
|---|---|---|---|
| 1 | **Desk** (home) | 141 buildings, 5 featured (BPS-049, -058, -101, -123, -124); conflict counts 049: 2, 124: 2, 101: 1, 123: 1, 058: 0 | API checked (`/api/buildings`) |
| 2 | **BPS-049 Boston Latin Academy** → Conflicts | Roof: doc 1998 / rating 4 vs table 2016 / rating 2, kind `doc_vs_table`, cited to the FCA PDF p.1 | API checked |
| 3 | Click the **doc citation** | `/docs/BPS-049_consultant_A_2024-10-17.pdf#page=1` opens (HTTP 200); quote "Original 1998 built-up membrane at end of life; active leaks over the third-floor classrooms and gym; recommend full replacement", $375,000 | API checked; viewer highlight: click once |
| 4 | **MSBA pathway** panel | Accelerated Repair `needs_human`; rule "System age meets ARP criteria" unresolved, cite "MSBA 2025 SOI roundtable, slide 11: roof installed ≤2006, windows ≤1996"; Core Program `needs_human`; Local capital `eligible`; caveat says 2027 criteria are not published | API checked (`/api/msba/BPS-049`) |
| 5 | **Ask the desk** (AI panel) | BPS-124 boiler question: answer in ~7 s from `xai/grok-4.7`: not eligible, FCA 53% life vs 114 boiler failure work orders, minutes 2026-02-11 cited. BPS-049 "Why is the roof flagged?": ~6 s, 1998 vs 2016, 4 vs 2, $375,000, all cited | API checked |
| 5b | **Ask the desk, no building open**: "Which featured buildings have conflicting sources?" | ~6 s: BPS-049 roof 1998 vs 2016, BPS-124 boiler + minutes request, BPS-101/123 boilers; numbered source chips; chip 1 opens the FCA PDF with the quote highlighted | Live eval PASS (`scripts/eval-agent.sh`) |
| 5c | **Memory** (Mem0 port): say "Remember: I present to the School Committee on Dec 10 and want roof issues first." → **New chat** → "What do you remember about my priorities?" → open **Memory** page | Answer cites the memory ("Used 1 memory"); Memory page shows it with source thread, provenance and Forget; switch persona to Planner → not visible (private per person). Line to say: "It remembers priorities and decisions, never data — evidence still comes from documents and tables, and every memory can be inspected and forgotten." | Live eval PASS; memory store wiped clean at 12:50 for the demo |
| 5d | **Import** (optional, ~40 s): open **Import** → drop a minutes PDF that is not already loaded (e.g. a copy of one under a new name is refused as a duplicate, so use a real new file) | Job goes Processing → Done in ~25 s; findings listed as "needs review", each quote opens the PDF highlighted; CSV path flags bad rows in red and a different persona must approve. Line to say: "New documents go through the same pipeline: a quote that isn't on the page is dropped, and nothing touches the tables without a second person." | Verified live 13:30–13:45 by the build agents; test jobs removed. **Undo the job after the demo.** |
| 6 | **Draft committee brief** | ~20 s on Grok (family brief ~17 s): 5–8 claims tagged DERIVED/SIMULATED, each with citations; an `ApproveCommitteeBrief` run appears as `proposed`, proposed by `agent` on behalf of `director` | API checked |
| 7 | Try **Approve as Director** (optional, 5 s) | Refused (403): "the proposer (or the person it was proposed for) cannot decide their own action" | API checked |
| 8 | **Switch persona → Superintendent** → Approve | Run status `applied`; brief status `approved` | **VERIFY** (not clicked: it would use up the fallback brief) |
| 9 | **Audit log** → open run → **PROV export** | Row shows proposer, approver, times, model id, evidence ids; `/api/prov/<run>` returns PROV-O JSON-LD | API checked for a proposed run; approver fields **VERIFY** after step 8 |

Backup buildings if a screen is thin: **BPS-124** TechBoston (`request_vs_rules` + `workorders_vs_doc`, ARP `not_eligible`), **BPS-101** O'Bryant (1,518 enrolled vs simulated design capacity 1,158 → ARP `not_eligible`).

---

## 3. The 3 numbers to say out loud

| # | Say | Source | Real or simulated |
|---|---|---|---|
| 1 | **"$579.2 million, not $659.9 million."** The FY27 BPS capital plan, counted once per project (39 projects) instead of once per row (51 rows). The exercise's own district-context file quotes the inflated one. | Boston FY27 capital plan, deduped by `project_number` (research/01-data/schools/data-traps.md #3); `GET /api/facts` | **REAL** (the inflated figure appears in a SIMULATED context file) |
| 2 | **"1998 versus 2016."** Boston Latin Academy roof: consultant report 1998, rating 4, leaking, $375,000; systems table 2016, rating 2. The MSBA rule (2025 round: roof installed 2006 or earlier, over $250,000) makes that one date decide eligibility. | FCA PDF p.1 and `SIMULATED_building_systems.csv`; rule: 963 CMR 2.15(4)-(5), 2025 roundtable slides 11-13 | Conflict **SIMULATED**; rule **REAL** |
| 3 | **"2022."** The last year MSBA invited boiler projects to Accelerated Repair. The minutes still ask for TechBoston's boiler in "the next" application. | MSBA program overview p.25; minutes 2026-02-11 | Rule **REAL**; minutes **SIMULATED** |

**Say once, clearly:** "Simulated findings are not real conditions of real schools." Never say "Boston has N critical systems" (167 of 251 Critical ratings are simulated).

Do **not** say: "third winter of boiler outages" as three incidents (it is one paragraph copied across three meetings), or the "913-day MSBA timer" (in no source).

---

## 4. Judge Q&A (≤3 sentences each)

Lead with the answer; stop talking.

### Stamati Liapis, Enlaye CTO (risk, sources)
- **How do you know it isn't hallucinating?** Every extracted finding carries a page and a quote, and we reject any quote that is not an exact substring of that page's text, so citations cannot be invented. MSBA eligibility is code with page cites, not a model opinion. When a fact is contested, the verdict is `needs_human`, not a guess.
- **Which of this is real?** Real: MSBA rules (963 CMR 2, SOI guide, roundtable), the FY24–FY27 capital plans, the MSBA project list, DESE enrollment, 2015 BuildBPS ratings. Simulated: consultant reports, minutes, systems table, work orders, cost options, design capacity. Every value on screen carries that tag, and the brief tags every sentence.
- **What's the risk if it's wrong?** Worst case is a wrong program choice: MSBA says a submitted SOI can't be modified, so you lose a year. That's why the desk surfaces the deciding fact and routes it to a person (`ConfirmDataCorrection`) instead of resolving it, and costs are shown as planning ranges, not precise numbers.

### Gabriela Torres, MA AI Hub (responsible AI, human agency, MA ecosystem)
- **Where is the human?** The AI can only propose; it has no write path. Approval needs a named person in an allowed role, and the person who asked for the draft can't approve it, so two people are always involved. MSBA submissions and the three SOI e-signatures are never automated.
- **Student privacy?** Building-level data only: no student records, no names, and public comments in the minutes are anonymous. Nothing personal goes into a prompt.
- **Could any Massachusetts town use it?** Yes: the MSBA rules are statewide and the MSBA project list covers every district. A town loads its building list, consultant PDFs and capital plan; the rules, extraction and audit trail stay the same.

### Nathan Spielberg, Tamarin AI CTO (data quality, evaluation)
- **What did you have to clean?** Capital plan rows repeated per location ($659.9M → $579.2M), a DESE crosswalk wrong or stale for 30 of 141 buildings, three of 18 building systems that are entirely simulated, staff paragraphs copied verbatim across meetings, and three buildings named "Quincy". We fixed these at ingest with tests, not in the prompt.
- **How do you evaluate?** Extraction: quote-substring validation on every finding, plus a hand-checked gold set of FCAs **[say the measured number only if wave 3 produced it: "X of Y fields correct"]**. Brief: every claim must trace to a citation or it's tagged, and every model call is logged with tokens and latency.
- **Why Grok, and are you locked in?** Grok 4.7 runs through Cloudflare's AI binding, and the model is one config line; an open-weight fallback (`gpt-oss-120b` on Cloudflare) is already wired. Document text is treated as data, the agent has seven narrow tools (six read-only, one that can only propose) and no free-form SQL.

### Michael Evans, City of Boston Office of Emerging Technology (adoption, procurement)
- **What does it cost to run?** No platform license: a Cloudflare Workers account (paid plan starts around $5/month) plus model tokens: a committee brief is one Grok call of about 12,500 tokens in and 500 out, logged in `ai_call`. **[VERIFY Grok price on Cloudflare billing before quoting a dollar figure.]** That fits a time-boxed pilot, not a multi-year enterprise contract.
- **Where does the data go, and is it retained?** Data lives in the city's own D1 database on its own Cloudflare account; the model only sees extracted building-level text, never whole databases or student data. We have not verified xAI's retention terms on primary sources, so the pilot step is to confirm zero-retention or run the open-weight model on Cloudflare instead. We say "designed to support" public-records law, not "compliant".
- **Open source and exit plan?** Our code is a plain React/Tailwind app and a TypeScript Worker on open-source parts; the schema is plain SQL. D1 is SQLite, so `wrangler d1 export` gives a full SQL dump, and the audit log exports as W3C PROV JSON-LD. If you leave, you keep the data, the schema and the record. **[VERIFY: repo is public before saying "open source" about our code.]**

If asked "isn't this just Brightly / a CMMS?": "Those hold the work orders. Nobody reads the consultant PDF against the minutes against 963 CMR. We sit beside the record, read-only on day one."

---

## 5. How it's built (5 lines)

1. One Cloudflare Worker serves the API and the app; data in D1 (SQLite); AI through the Workers AI binding: Grok 4.7 (`xai/grok-4.7`) via Cloudflare, fallback `gpt-oss-120b`.
2. Open-source frontend: React 19 + Tailwind v4 + Vite; every value badged PUBLIC / DERIVED / SIMULATED.
3. Extraction ran offline: PDF page text → Grok → JSON findings, kept only if the quote is an exact substring of the page.
4. MSBA rules are code with page cites; the agent can only propose actions, and the approver must differ from the proposer and the requester.
5. Every action, edit and AI call is logged; each decision exports as PROV-O JSON-LD.

---

## 6. Submission form text

**One-line description:**
Capital Decision Desk: an AI agent that puts every source on a school building side by side, flags where they contradict with page-and-quote citations, checks the MSBA pathway against the real rules, and drafts a committee brief that a human must sign.

**Team blurb (≤100 words):**
We built for the Boston Public Schools facilities director who must defend every renovation choice to the School Committee and to families. Capital Decision Desk reads consultant reports, the systems table, minutes, work orders, the FY27 capital plan and MSBA rules together. It catches contradictions (like a roof dated 1998 in one source and 2016 in another, which decides MSBA eligibility) and cites the exact page. Grok drafts; people approve; every step is in an exportable audit trail. Real rules and capital plan; simulated condition data, labelled everywhere. Runs on Cloudflare with open-source code.

---

## 7. Fallbacks

| If | Say | Do |
|---|---|---|
| AI answer is slow (> 15 s) | "It's reading the sources. While it does, here's the brief it drafted earlier, same pipeline." | Open the pre-drafted BPS-049 committee brief #8 (Grok, run #11, `proposed`), so the approve click still works live. Family brief #9 (run #12) is also there. |
| AI call fails | "The model call failed, and the desk says so instead of making something up. That's the behaviour you want." | Grok gets 25 s per chat step / 38 s per brief; then `gpt-oss-120b` answers automatically and the screen names it. If both fail, the API returns an error within ~60 s instead of hanging. Every attempt is in `ai_call` (ok = 0 on failure). |
| Grok down entirely | "Same desk, open-weight model on Cloudflare." | Only if `FALLBACK_MODEL` kicks in automatically; don't edit config live. |
| PDF won't open in the viewer | "Here is the file it cites." | Open `/docs/<file>.pdf` in a new tab, go to the page, read the quote. |
| Approve returns an error | "The guard refused it; let's see why." | Check persona (must be Superintendent, not Director). If still failing, show a prior applied run in the audit log. |
| Wi-Fi dies | — | Phone hotspot; last resort, a 90-second screen recording of this click path **(record it at 2:40 PM)**. |

**Pre-demo (2:30–2:50 PM):** click the full path on the live URL once; leave one fresh `proposed` brief run for BPS-049; set persona to Director; open the Desk tab and a spare tab on the BPS-049 PDF; recount the three numbers on screen and edit Section 3 if any differs.
