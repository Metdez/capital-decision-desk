---
title: Council - 3-minute pitch and live demo scripts (Bridges and Schools) with judge Q&A
type: council
domain: cross
confidence: MEDIUM
sources:
  - ../../Grokathon-main/README.md
  - ../00-context/kickoff-transcript.md
  - ../01-data/bridges/docs/change-detection.md
  - ../01-data/bridges/docs/inspection-rules.md
  - ../01-data/bridges/docs/simulated-inspection-reports.md
  - ../01-data/bridges/docs/public-inspection-reports.md
  - ../01-data/schools/docs/fca-reports-simulated.md
  - ../01-data/schools/docs/msba-process.md
  - ../01-data/schools/data-traps.md
  - ../04-domain/external-data/bridges/massdot-live-bridge-layer.md
  - ../02-palantir/use-cases/competitors.md
  - ../02-palantir/use-cases/procurement.md
related:
  - product-concepts.md
  - ../CONVENTIONS.md
updated: 2026-12-05
---

# Pitch and demo scripts

Format from the [README](../../Grokathon-main/README.md): 3 minute pitch, then 90 seconds of judge questions. Judges: Stamati Liapis (Enlaye CTO), Gabriela Torres (MA AI Hub), Nathan Spielberg (Tamarin AI CTO), Michael Evans (City of Boston Office of Emerging Technology). Concepts: B-D and S-D in [product-concepts](product-concepts.md).

Rules for both scripts:
- Open with the person, not the tech. The sponsor's own advice at kickoff was "what do they wake up thinking about" ([kickoff](../00-context/kickoff-transcript.md)).
- One slide at most; the README says a deck is not scored. Spend the time in the running app.
- Say provenance out loud once: "real" for NBI, the live layer, real PDFs, capital plan, MSBA rules; "simulated" for the synthetic reports, FCAs and minutes. Judges reward real data and punish passing off simulation as real.
- Only quote a number you ran in the final build. Numbers below come from the vault; recount each one at 2:30 PM and edit.
- The agent proposes; a named person signs. Show the sign click on screen.

## A. Bridges: Inspection Review Desk (recommended track)

### Three numbers to say out loud

1. **9 of 29** inspection pairs where the ratings did not move but new Severe findings appeared (SIMULATED reports; [change-detection](../01-data/bridges/docs/change-detection.md)). Say "in the synthetic reports".
2. **61 of 61** reports have a blank reviewer line, and **39 of 61** need the DBIE personally under the Handbook's own rule (rating 5 or lower on Item 58, 59, 60 or 62) (SIMULATED reports; [inspection-rules](../01-data/bridges/docs/inspection-rules.md) R10).
3. **About 10 of 200** real bridges where today's live MassDOT layer disagrees with the 2025 NBI snapshot on posting; the layer joins **200 of 200** (REAL; [massdot-live-bridge-layer](../04-domain/external-data/bridges/massdot-live-bridge-layer.md)). Recount "about 10" before saying it.

Do not say: "119 of 200 are overdue". That is a snapshot artifact against December 2025.

### 3-minute pitch with live demo (timed)

| Time | Say | Show |
|---|---|---|
| 0:00 to 0:20 | "Monday, 7:30 AM. The District Bridge Inspection Engineer has 61 new reports and a dashboard that says nothing changed. The handbook says she must read the bad ones herself. Nobody has signed any of these." | Review queue, 61 rows, reviewer column blank. Number 2. |
| 0:20 to 0:55 | "Ratings flat, findings worse. B-16-080: deck 4, superstructure 6, substructure 4, same as last time. But six new Severe findings, and it went 24 months on a 12-month cycle. A rating dashboard shows nothing. Our agent reads the narrative." Number 1. | Open B-16-080. Side-by-side change summary; click a finding, PDF jumps to page 1 with the quote highlighted. |
| 0:55 to 1:35 | "Critical, and wrong. W-09-009: the report finds the culvert invert rusted through, voids in the embankment. It is coded ASAP, not Immediate, the report says culvert rating 3 while the table says 7, and the frequency stays 24 months. The handbook says Immediate and escalate. The agent flags three rule breaks, cites Handbook 4-13, and drafts the critical-deficiency notice." | Rule chips R3, R5, R11 on W-09-009; draft packet. Click "Approve and route" as the DBIE; audit log line appears (who, when, model version, quote). |
| 1:35 to 2:15 | "This is where it stops being a toy. Real data. Real MassDOT live layer, 200 of 200 joined. Today the layer disagrees with the NBI snapshot on about 10 bridges, closed or posted. And two real inspection reports from Ashfield, from 2025: the report says superstructure 4, the table still says 6. The same extractor read those." Number 3. | Mismatch badge on queue rows; open real A-13-024 PDF, highlighted Item 59. |
| 2:15 to 2:45 | "Why not BrM? BrM is the record, and we sit beside it. It reads structured ratings; we read the paragraph the inspector wrote and check it against the rulebook. Open source, runs on a laptop, no per-bridge license. The agent never signs: it prepares the packet, the engineer decides, and every click is logged." | One architecture slide: sources, rules, agent, human gate, audit. |
| 2:45 to 3:00 | "Same engine, different rulebook, would run the Boston school committee's evidence. But today we are on bridges." | Stop. |

### Demo hygiene
- Pre-load the three bridges (B-16-080, W-09-009, A-13-024) and cache extractions; run live only the click path. Have a 60-second screen recording as fallback.
- Show the SIMULATED badge on every simulated row, visibly, once on screen.
- Do not open the scanned PDFs live unless OCR is proven; if shown, say the confidence.

### Likely judge questions and crisp answers (Bridges)

**Stamati Liapis, Enlaye CTO (risk, sources, graph).**
- *How do you know the AI is right?* "Every flag carries the page and quote; you click it and the PDF opens. Rules are code, not model opinion. We scored extraction against the planted set: [state what you ran, e.g. 3 of 3 critical-rule violations, 9 of 9 flat-but-worse pairs]. The three we cannot check are marked unverified."
- *What is the risk model?* "Three tiers: critical or rule breach; new Severe with no rating change; interval breach. Ranked, with the reason shown. We do not output a probability of failure; we do not have the data to defend one."
- *What if the extraction misses a critical row?* "False negatives are the failure that matters. Queue is built to over-flag; every report still goes to a human, and unextractable pages are surfaced as 'not read'."

**Gabriela Torres, MA AI Hub (responsible AI, human agency, local ecosystem).**
- *Where is the human?* "At the signature. The agent cannot fill the DBIE review line or send a municipal letter. Handbook 4-21 says the signature only attests review; we keep that meaning."
- *What are the harms?* "Over-trust: an engineer skims the agent's summary. So we show the evidence first and the summary second, show 'not read' pages, and log model version for every packet. Bridge data is public; no personal data in the build."
- *Can Massachusetts teams reuse this?* "Open-source stack, open formats, schema published; a town can run it on its own machine."

**Nathan Spielberg, Tamarin AI CTO (data cleaning, classification, measurement).**
- *What data problems did you hit?* "Structure numbers print hyphenated in reports and unhyphenated in the table; owner suffixes differ; inspection dates lose the leading zero; simulated severity words differ from handbook codes. We normalised at ingest and mapped vocabularies, not in the prompt."
- *How do you evaluate?* "A held-out set: the planted anomalies plus the real PDFs. Report precision and recall on the planted set; real reports are a spot check by a human, not a score."
- *Does it generalise?* "Statewide NBI has 5,311 bridges; the same join keys apply. The simulated reports are tiny-vocabulary; the real ones are not, and we ran both."

**Michael Evans, City of Boston Office of Emerging Technology (adoption, trust, procurement).**
- *Could a state team use this next month?* "A DBIE could point it at a folder of reports on Monday and get the review order, with nothing written back to BrM. Day-one scope is read-only plus draft documents."
- *What does it cost, and who owns the data?* "No platform license; open-source components; the owner keeps data and ontology in open formats. That is the answer to the lock-in criticisms of enterprise platforms ([procurement](../02-palantir/use-cases/procurement.md))."
- *What about public-records and audit exposure?* "The audit log is the record: who approved what, with which sources. It exports to CSV."

Fallback if a judge asks the one that stings, "Isn't this just BrM's critical findings module?": "BrM tracks the finding after someone enters it. We catch the ones where the narrative, the table and the rulebook disagree before entry. They are complementary."

## B. Schools: Capital Decision Desk (if the team picks Schools)

### Three numbers to say out loud

1. **$80.7M**: the FY27 BPS capital plan is $659.9M if you add every row, **$579.2M** if you count each project once (REAL; [data-traps](../01-data/schools/data-traps.md) #3). The number in the exercise's own district context is the inflated one.
2. **1998 vs 2016**: Boston Latin Academy roof. The consultant report says a 1998 membrane, rating 4, leaking, **$375,000** to replace; the systems database says 2016, rating 2 (SIMULATED). The MSBA Accelerated Repair roof criterion in the 2025 round was installed 2006 or earlier, so this one date decides eligibility.
3. **2022**: the last year MSBA invited boiler projects to the Accelerated Repair Program (16 projects; REAL; [msba-process](../01-data/schools/docs/msba-process.md)). The committee minutes ask to put the TechBoston boiler in "the next" application.

### 3-minute pitch with live demo (timed)

| Time | Say | Show |
|---|---|---|
| 0:00 to 0:20 | "It is the night before the facilities subcommittee. The director has to say why Boston Latin gets a roof and TechBoston gets a boiler, and the answer sits in four places that disagree." | Desk home: five buildings that appear in minutes. |
| 0:20 to 0:55 | "First, the number. The FY27 plan is $579 million, not $660 million. Add every row and you count the same project in every location. The exercise's own file quotes the big one." Number 1. | Capital Ledger tile; click through to the grouped projects. |
| 0:55 to 1:40 | "Boston Latin roof. Parents and a consultant say it leaks; the capital record says it was replaced in 2016; the consultant says 1998. Both cannot be true. The agent puts the two claims side by side with page cites. And here is why it matters: MSBA's roof program wants a roof installed in 2006 or earlier, over $250,000. If 1998 is right, it may qualify. If 2016, it does not." Number 2. | BPS-049 conflict card; pathway panel flips from "Not eligible" to "Eligible if 1998". Button "Confirm roof date" assigns a person. |
| 1:40 to 2:15 | "TechBoston: minutes ask for the next Accelerated Repair round for the boiler. That program stopped covering stand-alone boilers after 2022. And the consultant shows 53% of life left while the work orders show 16 boiler lockouts. The agent does not decide; it tells the director which door is closed and which evidence disagrees." Number 3. | BPS-124 card with the rule cite (963 CMR 2.15; roundtable) and the 16 work orders. |
| 2:15 to 2:45 | "The output is a one-page brief for the committee and a plain-language page for families, every sentence tagged real, derived or simulated, every conflict still open. The director clicks 'Approve for committee'. The log keeps who, when, and what the model read." | Brief view with citations; approve click; audit log row. |
| 2:45 to 3:00 | "Real rules, real capital plan, real MSBA list; simulated reports. The same engine would run bridge inspection reports." | Stop. |

### Likely judge questions and crisp answers (Schools)

**Stamati Liapis, Enlaye CTO.**
- *Which findings are real?* "Rules, capital plan, MSBA list, enrollment and 2015 BuildBPS ratings are real. The consultant PDFs, minutes, systems and work orders are simulated; every card shows the tag. Our contradiction about the roof is in simulated files, and the lesson, 'one date decides eligibility', is real."
- *How is cost risk handled?* "Cost options are flat dollars per square foot, so we show ranges and net city share at a stated 55% assumption that the exercise supplies; the real MSBA rate is district-specific, and we do not claim a payback."

**Gabriela Torres, MA AI Hub.**
- *Is there student privacy risk?* "None in the build: building-level data only, no student records. Public comments in the minutes are anonymous."
- *Who decides?* "The Committee sets any weights; the agent drafts, the director approves, the three SOI e-signatories sign; we automate none of that."

**Nathan Spielberg, Tamarin AI CTO.**
- *What did you clean?* "Capital plan duplicated by location; FY24 half-empty columns; a DESE crosswalk that is wrong or stale for 30 of 141 buildings; GHG units; three of 18 systems that are invented. We fixed these at ingest and show the corrected baseline."
- *How do you evaluate the brief?* "Each claim must trace to a cited span; unsupported sentences are rejected and logged. Spot check on five buildings."

**Michael Evans, City of Boston Office of Emerging Technology.**
- *Would the committee trust it?* "It shows its work: both sides of each conflict and the rule page. It tells the director when MSBA data is missing (2027 criteria are not published in our pack) instead of guessing."
- *How would BPS adopt it?* "Start read-only on the five buildings staff are already asked about; export briefs to the existing committee packet; no write-back to any system on day one."
- *Why not a vendor like Brightly?* "Those hold the work orders and condition scores. Nobody reads the consultant PDF against the minutes against the 963 CMR text. We complement the record rather than replace it."

## Platform line (15 seconds, last slide only)
"One ontology: Asset, Document, Finding, Conflict, Rule, Action, Audit event. Bridges is the app. Schools is the same engine with a different rulebook." If a judge asks "did you build both", answer: "No. One track, built fully. The data model is shared so the second app is a rulebook and a schema, not a rewrite."

## Open questions

- Final counts for 9 of 29, 39 of 61, 61 of 61 and about 10 of 200 must be re-run on the final build; they are copied from vault notes, not re-measured here.
- Is the "Approve and route" button allowed to generate a letter draft for a municipal owner, or is a draft attached to a record only? Ask a mentor how DBIEs handle municipal notices.
- Which judge pair is assigned to the chosen track? Tailor the first 20 seconds if it is known.
- For Schools, enrollment against capacity for BPS-049 was not checked; if it is overcrowded the roof argument changes (ARP excludes overcrowded schools).
- 90 seconds of questions fit about three answers; decide in advance which two of the answers above to lead with.
