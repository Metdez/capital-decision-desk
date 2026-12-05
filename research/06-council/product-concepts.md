---
title: Council (owner + judge lens) - candidate product concepts, scores and picks
type: council
domain: cross
confidence: MEDIUM
sources:
  - ../../Grokathon-main/README.md
  - ../00-context/kickoff-transcript.md
  - ../01-data/schools/owner-questions.md
  - ../01-data/schools/data-traps.md
  - ../01-data/schools/docs/README.md
  - ../01-data/schools/docs/fca-reports-simulated.md
  - ../01-data/schools/docs/meeting-minutes-simulated.md
  - ../01-data/schools/docs/msba-process.md
  - ../01-data/bridges/owner-questions.md
  - ../01-data/bridges/docs/README.md
  - ../01-data/bridges/docs/change-detection.md
  - ../01-data/bridges/docs/inspection-rules.md
  - ../01-data/bridges/docs/simulated-inspection-reports.md
  - ../02-palantir/use-cases/patterns.md
  - ../02-palantir/use-cases/competitors.md
  - ../02-palantir/use-cases/procurement.md
  - ../04-domain/external-data/top-10.md
  - ../05-design/screens-to-build.md
related:
  - demo-script.md
  - ../CONVENTIONS.md
  - ../05-design/screens-to-build.md
  - ../04-domain/external-data/top-10.md
updated: 2026-12-05
---

# Product concepts: owner and judge lens

Lens: someone who has run a bridge program and a school facilities office, and now scores hackathons. I judge on what a staff member would open on Monday and what they could defend in public. Facts below come from the vault files cited in each card. Statements of "how owners really work" are lens judgments, not verified facts, and are marked (lens).

## How to read the scores

- Criteria and weights come from the [hackathon README](../../Grokathon-main/README.md): owner impact 30%, works on real data 25%, creativity and execution 25%, adoptable in government 20%.
- Each criterion is scored 1 to 5. **Weighted = 0.30 I + 0.25 R + 0.25 C + 0.20 A**, out of 5.
- **Build risk** is 1 (safe) to 5 (likely to miss the 3:00 PM lock) for a team of 3 to 5 over about 5 hours (hacking runs 9:30 to 3:00).
- **R (real data)** is scored on the demo path the judge sees, not on the whole dataset. A concept whose headline finding lives in a `SIMULATED_` file cannot score above 3, because [the README](../../Grokathon-main/README.md) says simulated findings are not real conditions. The way to recover R is to join a real source (live MassDOT layer, real inspection PDFs, real capital plan, real MSBA rules).
- Provenance tags: **R** real (`PUBLIC_`), **D** derived, **S** simulated.

## Schools track (owner: BPS facilities director, School Committee, City Council, families)

### Score table

| ID | Concept | I (30) | R (25) | C (25) | A (20) | Weighted | Build risk |
|---|---|---|---|---|---|---|---|
| S-D | **Capital Decision Desk** (reconcile sources, check MSBA pathway, write the committee brief) | 5 | 3 | 4 | 5 | **4.25** | 3 |
| S-A | Pathway Check (is this fix MSBA-eligible, which program) | 4 | 4 | 3 | 5 | 3.95 | 2 |
| S-F | Energy and flood retrofit finder | 3 | 5 | 4 | 3 | 3.75 | 4 |
| S-B | Source Conflict Desk (FCA vs systems file vs minutes vs work orders) | 4 | 2 | 4 | 5 | 3.70 | 3 |
| S-C | Capital Plan Truth Ledger (FY24 to FY27 dedupe, slippage) | 3 | 5 | 3 | 4 | 3.70 | 2 |
| S-E | Statement of Interest prioritizer with visible weights | 4 | 3 | 3 | 4 | 3.50 | 3 |

### S-D. Capital Decision Desk (recommended for Schools)

- **Owner and worst daily pain.** The BPS facilities lead, the night before a School Committee facilities subcommittee. Every choice must be defended to the Committee, the Council and families, and the evidence sits in four places that disagree: consultant condition reports, a systems database, meeting minutes with parent complaints, and an MSBA process nobody has time to read. (lens) The pain is not "which building is worst"; it is "can I stand up and say why, and what happens if someone checks."
- **What the agent does.** For a chosen building: (1) pulls every source, (2) lists contradictions with a quote and page for each side, (3) runs an MSBA pathway check (Accelerated Repair vs Core vs local capital, with the rule and its page cite), (4) shows net city share at an explicit reimbursement assumption, (5) drafts a one-page committee brief plus a plain-language family version, every sentence tagged R, D or S. It never asserts a simulated condition as real.
- **Data.** Real: BuildBPS 2015 ratings, FY24 to FY27 capital plans, DESE enrollment, BERDO energy, MSBA project list, 963 CMR 2, SOI guide, roundtable and 2026 pipeline PDFs ([msba-process](../01-data/schools/docs/msba-process.md)). Simulated: the 30 FCA PDFs, 12 minutes, systems file, work orders, cost options. Be honest on stage that the conflicts are simulated and the rules are real.
- **Planted traps showcased.**
  - BPS-049 Boston Latin Academy roof: FCA says 1998 membrane, rating 4, leaking, replace ($375,000); systems file says 2016, rating 2; minutes say staff "will check" ([fca-reports-simulated](../01-data/schools/docs/fca-reports-simulated.md)). The roof date is not cosmetic: the ARP age criterion in the 2025 opening was roof installed 2006 or earlier, project cost over $250,000. So the conflict decides eligibility. (Whether the 2027 round keeps these criteria is not in the pack; flag it.)
  - BPS-124 TechBoston boiler: minutes ask for "the next MSBA Accelerated Repair application", but stand-alone boilers left ARP after 2022 (16 boiler projects), the heat-pump route needs no steam piping, and the FCA shows 53% life remaining with no deficiency while 16 boiler-lockout work orders say otherwise ([meeting-minutes-simulated](../01-data/schools/docs/meeting-minutes-simulated.md)).
  - BPS-123 Quincy: parents blame the boiler; FCA rates boiler 2 but heating distribution 4 (failing steam traps). Name trap: three "Quincy" buildings.
  - BPS-101 O'Bryant (1,518 vs design 1,158) and BPS-058 Community Academy (39 vs 84): ARP bars on overcrowding and consolidation.
  - Minutes repeat staff paragraphs verbatim, so "third winter of boiler outages" is one incident, not three. Capital plan double count: FY27 BPS $659.9M by row vs $579.2M by project (the district context JSON quotes the inflated one) ([data-traps](../01-data/schools/data-traps.md)). The "913-day MSBA timer" in the derived notes is not in any source document.
- **Human sign-off moment.** The facilities lead clicks "Approve for committee" on the brief; the agent attaches the contradiction list and cannot hide a flagged conflict. Separate gate: "Confirm roof date" is a `ConfirmDataCorrection` Action that a person resolves (site visit or capital record), not the model. Log: actor, time, model version, sources.
- **Why it beats existing tools.** Brightly-type facility and capital tools hold the work orders and condition scores; they do not read consultant PDFs against committee minutes against 963 CMR, and they do not tell you the program changed under you ([competitors](../02-palantir/use-cases/competitors.md); Brightly rebrand reported, unverified). The committee asks "why this building, why this program"; today a person assembles that by hand.
- **Build risk 3.** Scope it to 5 buildings (049, 124, 123, 101, 058) where minutes, FCA, work orders and MSBA all overlap; do not boil the 141. Pathway rules can be a small hand-coded table with page cites; the LLM writes the brief and extracts, the rules decide.

### S-A. Pathway Check

- **Owner and pain.** Capital planner who must pick the right MSBA door (Core, ARP, emergency SOI) before a deadline; picking wrong wastes a year, since "once submitted, an SOI may not be modified".
- **Agent.** Given a building and a need, applies hard floors ($250,000, 50-year life for new/addition, no lack-of-maintenance cause, not overcrowded, not under consolidation, system ages) and returns eligible, not eligible, or "blocked on a fact a human must confirm", with page cites.
- **Data.** Real rules and real MSBA list (44 of 46 Boston rows link by `SUBSTR(MSBA_ID,5,8)`); building facts from the systems file are S, so the verdict is conditional.
- **Traps.** TechBoston boiler; O'Bryant overcrowding; Community Academy consolidation; stale "913-day" note; derived notes still list boilers.
- **Sign-off.** Planner approves "include in SOI draft"; the three e-signatories (mayor, committee chair, superintendent) are never automated.
- **Beats.** No incumbent encodes 963 CMR; this is a small rules engine nobody sells to a city. **Risk 2.** Weakness: narrow, reads as a calculator unless folded into S-D.

### S-B. Source Conflict Desk

- **Owner and pain.** Facilities director whose own databases contradict their own consultants and nobody notices until a councilor does.
- **Agent.** Extracts FCA rows (three consultant formats), normalises rating scales, compares to systems file, work orders and minutes, ranks conflicts by dollar and by MSBA consequence.
- **Data.** Almost entirely S (30 FCAs, systems, minutes). R only via the 2015 BuildBPS anchor and two real Vermont FCAs as format tests.
- **Traps.** BPS-049 roof; TechBoston 53% life vs 16 lockouts; Quincy distribution vs boiler; consultant C percent-life haircut; "Not present" systems with deficiency text.
- **Sign-off.** `ConfirmDataCorrection` per conflict. **Beats.** Generic CMMS cannot ingest narrative PDFs. **Risk 3.**
- **Weakness.** Only one of about 450 parsed FCA rows disagrees; the "wow" rests on a handful of cases, and a judge may call it a lookup. It is stronger as the evidence layer of S-D than alone.

### S-C. Capital Plan Truth Ledger

- **Owner and pain.** Council budget analyst or BPS capital finance who gets asked "what happened to the FY24 promise" and cannot answer.
- **Agent.** Dedupes by `project_number` (FY27: 51 rows to 39 projects, $659.9M to $579.2M), coalesces the half-empty FY24 columns, tracks growth and slippage (White Stadium $10.5M to $135M; Shaw/Taylor study $50M to $2.2M), flags projects that vanished.
- **Data.** All R ([public-capital-plan-fy27](../01-data/schools/public-capital-plan-fy27.md), [capital-plan-history-fy24-fy26](../01-data/schools/capital-plan-history-fy24-fy26.md)). Best real-data score in the track.
- **Traps.** Capital plan double count; mangled and duplicate headers; FY24 null columns.
- **Sign-off.** Analyst accepts a "corrected baseline" that is versioned. **Beats.** Budget tools show a number; they do not explain why last year's number was wrong. **Risk 2.**
- **Weakness.** Lower urgency for staff than condition triage, and less AI. Good as the first screen of S-D, a poor stand-alone winner.

### S-F. Energy and flood retrofit finder

- **Owner and pain.** Facilities and sustainability staff pressed on BERDO emissions and climate resilience, with no ranked list of which buildings to retrofit first.
- **Agent.** Ranks buildings by gas dependence (116 of 117 linked buildings burn more gas than electricity), EUI, flood-zone exposure (12 schools in the 1% flood zone) and social vulnerability; proposes envelope, boiler or heat-pump candidates.
- **Data.** Mostly R: BERDO 2017 to 2023, City utility invoices, Climate Ready Boston layers ([top-10](../04-domain/external-data/top-10.md)). Costs are S.
- **Traps.** GHG unit (kg not tonnes; 1,000x jump), 2022 BERDO shell year, invoices without a building key (113 to 121 of 141 address matches), three invented systems.
- **Sign-off.** Sustainability lead approves a shortlist. **Beats.** Energy dashboards show consumption, not "fix this building first and here is the program". **Risk 4**: cleaning the invoices eats the day.
- **Weakness.** Payback precision cannot be claimed (invoice to BERDO ratio 1.27 and 1.70).

### S-E. Statement of Interest prioritizer

- **Owner and pain.** Committee must rank buildings for the next SOI and defend the ranking against equity complaints.
- **Agent.** Composite of the five Committee priorities with sliders, components shown, not a black box. Surfaces that condition and equity conflict (FCI correlates -0.10 with low-income share).
- **Data.** Mixed D and S; FCI is a restatement of the systems file, not independent evidence.
- **Traps.** 115 of 141 have a Critical system so Critical does not discriminate; 3 of 18 systems invented; vacant buildings get full costs; DESE crosswalk wrong for 30 of 141.
- **Sign-off.** Committee sets weights; agent publishes the ranking with its audit trail. **Beats.** Scoring spreadsheets exist; transparency and provenance labels are the differentiator. **Risk 3.**
- **Weakness.** Every team will build a ranked list; low creativity unless tied to pathway rules.

## Bridges track (owner: MassDOT, District Bridge Inspection Engineers, the State Bridge Engineer; towns for municipal bridges)

### Score table

| ID | Concept | I (30) | R (25) | C (25) | A (20) | Weighted | Build risk |
|---|---|---|---|---|---|---|---|
| B-D | **Inspection Review Desk** (changed and critical first, live-layer check, drafted escalation, human sign-off) | 5 | 3 | 4 | 5 | **4.25** | 3 |
| B-B | Critical-finding compliance watchdog | 5 | 2 | 3 | 5 | 3.75 | 3 |
| B-A | "Ratings flat, findings worse" change detector | 4 | 2 | 4 | 5 | 3.70 | 3 |
| B-C | Live-vs-snapshot truth check | 3 | 5 | 3 | 4 | 3.70 | 1 |
| B-E | Post-flood scour and storm response | 3 | 4 | 4 | 4 | 3.70 | 3 |
| B-F | Repair planner: bid-price ranges and crew calendar | 4 | 3 | 3 | 3 | 3.30 | 5 |

### B-D. Inspection Review Desk (recommended for Bridges)

- **Owner and worst daily pain.** The District Bridge Inspection Engineer (DBIE). Handbook ch. 4 has the DBIE and ADBIE review 100% of reports, personally those with any of Items 58, 59, 60 or 62 at 5 or lower ([inspection-rules](../01-data/bridges/docs/inspection-rules.md), R10). In the simulated set that is 39 of 61 reports, 23 at ABIE tier, and "Reviewed: ____" is blank on 61 of 61. The pain is reading in the wrong order: a rating-only dashboard shows nothing while the findings got worse.
- **What the agent does.** (1) Extracts each report (text layer or vision for the 10 scans) into the [extraction schema](../01-data/bridges/docs/inspection-extraction-schema.md). (2) Diffs against the prior report or, absent one, the NBI history ([change-detection](../01-data/bridges/docs/change-detection.md)). (3) Runs handbook rules R3, R4, R7, R8, R11, R14 as flags, never silent fixes. (4) Checks the bridge against the live MassDOT layer. (5) Ranks the review queue (critical, then new Severe, then rating drops, then interval breaches) and drafts the packet: change summary with page and quote, escalation notice for any critical row, follow-up inspection request. It leaves the `Reviewed` signature to the DBIE ([inspection-rules](../01-data/bridges/docs/inspection-rules.md): a signature only attests review).
- **Data.** Real: 200-bridge NBI 2025, rating history since 1992, live MassDOT Bridges layer (200 of 200 join, `bridgeDepartmentNumber`+BIN), 7 real in-scope inspection PDFs (Ashfield, Pittsfield), bid prices, NOAA storms, the handbook. Simulated: the 61 current, 29 prior and 10 scanned reports. The real PDFs are the proof that the extractor is not tuned to the simulator ([public-inspection-reports](../01-data/bridges/docs/public-inspection-reports.md)).
- **Planted traps showcased.**
  - Ratings flat, findings worse: 9 of 29 pairs; B-16-080 gains six Severe/ASAP findings with no rating change and sits at 24 months on a 12-month cycle.
  - Critical findings with wrong urgency or frequency: B-16-061 and W-09-009 are Critical/ASAP (rule: Immediate); B-16-586 is Minor/Immediate graffiti; B-16-061 and A-13-001 keep 24-month frequency despite critical rows.
  - Report vs table: W-09-009 culvert rating 3 in report, 7 in the NBI table; B-16-117 special vs routine substructure 4 vs 6; A-13-001 post-flood undermining.
  - B-16-081: report says posting required (H 20 tons) while NBI Item 41 is still "A" (open, unposted).
  - Live layer mismatch: about 10 of 200 bridges disagree on posting with the 2025 snapshot (6 closed, 22 posted live) ([massdot-live-bridge-layer](../04-domain/external-data/bridges/massdot-live-bridge-layer.md); recount before quoting).
  - Real reports newer than the snapshot: 4 of 6 Ashfield bridges show rating drops (A-13-024 superstructure Item 59 from 6 to 4).
- **Human sign-off moment.** DBIE opens a critical packet, edits, clicks "Approve and route": the agent can prepare the Critical Deficiency Log and the municipal cover letter for the District Highway Director, but the DBIE verifies and the Director signs (Handbook 4-17, 4-18). Every approval writes actor, time, model version, the quote relied on.
- **Why it beats incumbents.** AASHTOWare BrM is the system of record for NBI/NBE data, deterioration modelling and capital program recommendations; it reads structured data well and (per the competitor note) does not read scanned narratives or draft work orders. It also has a critical-findings module, so do not claim "BrM cannot track critical findings"; claim "it cannot tell you the narrative contradicts the rating". Bentley AssetWise Inspections is capture-centric (mobile forms, FHWA reporting). Nothing in either checks the narrative against the table against the handbook against the live layer, and neither is deployable by a town for the cost of a laptop ([competitors](../02-palantir/use-cases/competitors.md); medium confidence). Our agent sits beside BrM and does not replace the record.
- **Build risk 3.** Simulated vocabulary is tiny (25 distinct descriptions) and deterministic, so extraction is cheap; the real PDFs are the risk (tables laid out by position). Rules are code, not prompts. Cut the scans first if behind (viewed only, not extracted, in the vault).

### B-B. Critical-finding compliance watchdog

- **Owner and pain.** State Bridge Engineer and FHWA liaison: a missed critical deficiency is the failure that makes the news. (lens)
- **Agent.** Scans every report for Critical rows and rule breaks (R3, R4, R7, R8, R13, R14); builds the escalation chain (DBIE, DBE, Area Engineer, BIE, FHWA) and a one-month follow-up clock per the Handbook.
- **Data.** Rules R; reports S. Real anchor: the 7 real reports and Handbook text.
- **Traps.** B-16-061, W-09-009, B-16-586, B-16-117, A-13-001, B-16-081, and nine pairs inspected at 23 to 25 months against 12-month frequency.
- **Sign-off.** DBIE verifies; Director signs the municipal letter. **Beats.** Compliance logic lives in people's heads and Handbook PDFs. **Risk 3.**
- **Weakness.** The simulated severity words (Minor to Critical, Immediate to Schedule) differ from the real handbook codes (M, S, C-S, C-H; P, A, I), so the rule check is on a mapped vocabulary; a judge who knows MassDOT will ask. It is a core module of B-D, not a separate product.

### B-A. "Ratings flat, findings worse" change detector

- **Owner and pain.** DBIE who gets the dashboard that says nothing changed.
- **Agent.** The change-detection algorithm over 29 pairs, ChangeSummary per bridge with quotes.
- **Data.** Mostly S (the finding is only in simulated PDFs); real part: rating history and 7 real reports as "prior = tabular rating".
- **Traps.** 9 flat-but-worse pairs; C-10-003 triple drop plus six new Severe; matching free-text deficiencies in real prose needs a human check.
- **Sign-off.** DBIE confirms the change list. **Beats.** BrM reads ratings; this reads what the inspector wrote. **Risk 3.** The best single story; folded into B-D.

### B-C. Live-vs-snapshot truth check

- **Owner and pain.** Anyone acting on the NBI snapshot (Dec 2025) when the live layer (modified 2026-12-03) differs.
- **Agent.** Joins the live layer, flags posting, closure and deficiency disagreements, raises a "verify posting" Action.
- **Data.** All R. 15-minute integration. **Traps.** Live layer shows 6 closed, 22 posted; "119 of 200 past due" is a snapshot artifact, so do not present it as real overdue count.
- **Sign-off.** Engineer confirms the posting correction. **Beats.** Nobody joins these two for a user. **Risk 1.**
- **Weakness.** Unclear what `overallCondition` codes 4/6/9 mean (unverified); impact is a check, not a workflow. Use as the real-data proof inside B-D.

### B-E. Post-flood scour and storm response

- **Owner and pain.** Engineers after a flood: which bridges to look at first.
- **Agent.** Joins NOAA flood events (280 flood and flash flood events in the four counties 2015 to 2026; 234 within 10 km of a bridge), scour code 4 or 5 bridges (36; 9 Poor), FEMA flood zone (27 in SFHA; 60 empty in Western MA, not safe), and A-13-001 as worked example; drafts special inspection requests and Item 113 re-evaluations.
- **Data.** Mostly R. **Traps.** Zero scour-critical bridges in the 200 (121 statewide); FEMA blanks in Western MA; storm join is county-level inference for the Ashfield event.
- **Sign-off.** DBIE approves special inspection. **Beats.** Incumbents hold inspection records, not weather triggers. **Risk 3.**
- **Weakness.** Smaller owner impact day to day; good second act.

### B-F. Repair planner with bid-price ranges and crew calendar

- **Owner and pain.** Program manager with 259 open work orders (about 2,118 hours; 89 deferred for winter) and crews booked to 2026-12-20.
- **Agent.** Maps findings to bid items, produces a cost range from real MassDOT low bids, checks crew restrictions, proposes a schedule.
- **Data.** Bid prices R (exact to the dollar); work orders and crews S; replacement-scale bid tabs, no bearing, joint or scour items.
- **Traps.** 127 orphan crew rows; $1 unbalanced bids; simulated quantities that do not fit bridge geometry (596 LF railing on a 63 ft bridge).
- **Sign-off.** Approve work order. **Beats.** BrM does life-cycle cost at network level, not item-level repair estimates. **Risk 5.** A cost number from this is the one thing a judge from government will refuse to trust (A scored 3).

## Picks

| Track | Pick | Weighted | Why |
|---|---|---|---|
| Schools | S-D Capital Decision Desk | 4.25 | The conflict is not just a data nicety: the BPS-049 roof date flips MSBA eligibility, and the TechBoston boiler request is for a program that no longer covers boilers. That is a decision a committee can feel. |
| Bridges | B-D Inspection Review Desk | 4.25 | Safety stakes, a rule-checkable ground truth, and the only real-data join that is 200 of 200 and live. |

Both concepts are the same machine: **extract, reconcile, rule-check, rank, draft, human signs, log.** That is why a platform framing is true rather than a slide.

## Platform framing: one ontology, two apps

Shared Object types: `Asset` (Bridge or School building), `Document`, `Finding` (a claim with a quote, page and provenance tag R/D/S), `Conflict` (two Findings that disagree), `Rule` (Handbook rule or MSBA criterion with a page cite), `Action` (a decision a human signs), `AuditEvent`. Shared Link types: `Finding -from-> Document`, `Finding -about-> Asset`, `Conflict -between-> Finding`, `Action -resolves-> Conflict`. Shared UI: queue, object drawer, evidence panel, approval box, audit log ([screens-to-build](../05-design/screens-to-build.md)). Only the rule table and the extraction schema change by track. Say it in one sentence: "Bridges is the app, Schools is the same engine with a different rulebook."

## Is doing both tracks wise? No.

- The [README](../../Grokathon-main/README.md) says each team picks one track. Finalists are three per track; a team cannot place in both.
- A 5-hour build split two ways gives two demos that each fall short of "works on real data". Judges explicitly do not reward a polished deck; they reward one agent that runs.
- What is wise: design the data model so the claim is true (shared `Finding/Conflict/Action/AuditEvent`), say it in the last 15 seconds of the pitch, and keep a single screenshot or a 20-second recorded clip of the other track only if the build is done before 2:00 PM. Do not build it before then.
- Risk to flag: if a pitch spends more than 15 seconds on the platform, the owner persona fades and the owner-impact score (30%) drops.

## Track recommendation

**Bridges**, with moderate confidence. Reasons: (1) planted anomalies give a measurable score ("caught 3 of 3 critical-rule violations, 9 of 9 flat-but-worse pairs") that no judge can wave away; (2) the live MassDOT layer joins 200 of 200 in about 15 minutes, which is the cleanest "real data" evidence in either track; (3) rules are code, so less LLM hallucination exposure for the Enlaye and Tamarin judges; (4) Schools carries 22 measured data traps, including 30 of 141 wrong DESE crosswalk codes, which cost hours. Pick Schools instead if the team has someone fluent in Boston capital process, because the City of Boston judge sits closest to that problem. I do not know which judge pair scores which track.

## Open questions

- Which judges score which track? Judges work in pairs, two per track, but the pairing is not published ([README](../../Grokathon-main/README.md)).
- Does MassDOT use handbook codes (M, S, C-S, C-H, P, A, I) or the simulated words? Teams should extract to the handbook codes and map the simulated words, and ask a mentor.
- Is "about 10 of 200" live-layer posting disagreements exact? Recount before saying it aloud.
- 2027 Accelerated Repair age criteria and dates are not in the pack; the roof-age argument for BPS-049 uses the 2025 criteria.
- Is BPS-049 overcrowded or under consolidation review? Its enrollment against design capacity was not checked in this review.
- Should the Brightly rebrand claim be dropped? One directory reports it; unverified.
- The vault's `06-council/` folder has no `README.md` hub yet; another council file or the orchestrator should add one.
