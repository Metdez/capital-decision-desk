<div align="center">

# 🏫 Capital Decision Desk

**Helps a school facilities director defend a renovation choice to the School Committee, citing the page for every claim.**

[**▶ Live demo**](https://capital-desk.zh-a16.workers.dev) · [Demo script](DEMO.md) · [Data contract](CONTRACT.md)

Grok Bot Hackathon · **Schools track** · Boston, December 5, 2026

![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Grok 4.7](https://img.shields.io/badge/model-Grok%204.7-000000)
![Human sign-off](https://img.shields.io/badge/AI-proposes%20only-2ea44f)

<img src="docs/screenshots/building.png" alt="Boston Latin Academy building page: the consultant report says the roof was installed in 1998, the systems table says 2016, each side cited to its source" width="900">

</div>

---

## The problem

It's the night before the School Committee meets. The Boston Public Schools facilities director has to explain why **Boston Latin Academy gets a new roof and TechBoston doesn't get a boiler**. The evidence is spread across six sources: consultant reports, a systems table, work orders, the capital plan, past minutes and the state's MSBA funding rules. **The sources don't agree.** If a councilor finds the contradiction first, the director loses the room.

## What it does

| | |
|---|---|
| 🔍 **Finds contradictions and cites them** | Shows every source for a building side by side and flags where they disagree. For example, the consultant PDF says the roof dates from 1998, is rated 4 and leaks; the systems table says 2016 and rated 2. Click a citation and the PDF opens at that page with the exact quote highlighted. |
| ⚖️ **Checks the MSBA funding rules in code** | Each rule of the state's three school-funding pathways is code that cites its regulation page. When a deciding fact is disputed, the verdict is **needs a human**, not a guess. |
| 💬 **Ask the desk** | An agent running on Grok 4.7. Every number in an answer carries a citation, and any citation it makes up is removed. It can only *propose* actions, never take them. |
| 📝 **Drafts the committee brief** | Every sentence is labelled PUBLIC, DERIVED or SIMULATED and backed by a citation. |
| ✅ **Requires a second person to approve** | The person who proposes an action can't approve it. Approvals and AI calls are written to an audit log, and each run exports as W3C PROV-O. |
| 🧠 **Memory** | A port of [Mem0](https://github.com/mem0ai/mem0). The desk remembers priorities and decisions between conversations. Each person's memory is private, can be inspected and can be deleted. A contradicted memory is marked as superseded, not overwritten. |
| 📥 **Import** | New PDFs and CSVs go through the same pipeline. A quote that isn't on its page is dropped, and nothing changes the tables until a second person approves it. |

<table>
<tr>
<td><img src="docs/screenshots/desk.png" alt="Desk home: 141 buildings, the 5 where sources disagree listed first, FY27 capital plan counted once at $579.2M"></td>
<td><img src="docs/screenshots/audit.png" alt="Audit log: every AI call with model, token counts and latency"></td>
</tr>
<tr>
<td align="center"><b>The desk:</b> 141 buildings, those with conflicts listed first</td>
<td align="center"><b>Audit log:</b> every AI call and approval is recorded</td>
</tr>
</table>

## Try it in 60 seconds

1. Open the **[live demo](https://capital-desk.zh-a16.workers.dev)**.
2. Click **Boston Latin Academy (BPS-049)** and look at the roof conflict. Click **open page 1** to see the quote in the PDF.
3. Scroll to **MSBA funding pathway**: Accelerated Repair says *needs human* and names the fact to confirm.
4. Click **Ask the desk** and type: *"Can TechBoston's boiler go in the next Accelerated Repair application?"*
5. Draft the committee brief, then switch **Acting as** to *Superintendent* to approve it. The Director can't approve their own draft.

## Why a city could use it next month

- **People decide.** The AI has no write access. Approval takes a named person in an allowed role, and that can't be the person who proposed the action.
- **It's auditable.** Every proposal, approval and model call is logged with who, when, which model and which evidence. Each run exports as PROV-O.
- **It's honest about the data.** Every value on screen is labelled **PUBLIC**, **DERIVED** or **SIMULATED**. The hackathon's condition reports, minutes, systems table and work orders are simulated, and the app says so.
- **It keeps students out of it.** It uses building-level data only: no student records and no names in any prompt.
- **It works for every district.** The MSBA rules apply statewide. A town loads its buildings, consultant PDFs and capital plan, and the rules, extraction and audit trail stay the same.
- **It isn't tied to one model.** Changing the model is one config line, and the `gpt-oss-120b` fallback is already set up.

## Data we fixed

| Problem in the source data | What we did |
|---|---|
| The FY27 capital plan repeats rows for each location, giving **$659.9M** | Counted each project once: **$579.2M** (39 projects, not 51 rows) |
| The DESE crosswalk was wrong or out of date for 30 of the 141 buildings | Corrected at ingest, with tests |
| Staff paragraphs were copied word for word across several meetings' minutes | Counted as one statement, not several incidents |
| Three buildings are named "Quincy" | Matched them by building ID, never by name |

## How it works

```mermaid
flowchart LR
    PDF[Consultant PDFs] -->|pypdf + Grok extraction<br/>quote must match page text| DB[(D1 / SQLite<br/>ontology + audit log)]
    CSV[Hackathon CSVs<br/>capital plan, MSBA, DESE] --> DB
    DB --> RULES[MSBA rules as code<br/>with regulation citations]
    DB --> AGENT[Ask-the-desk agent<br/>Grok 4.7, read-only tools]
    MEM[(Vectorize<br/>per-person memory)] <--> AGENT
    RULES --> UI[React app]
    AGENT -->|proposes only| ACT[Action queue]
    ACT -->|second person approves| AUDIT[Audit log + PROV-O]
    UI --> ACT
```

| Layer | Tech |
|---|---|
| Platform | One Cloudflare Worker serving the API and a React 19 + Tailwind single-page app |
| Data | D1 (SQLite) for the ontology, actions and audit log |
| Memory | Vectorize, with Workers AI embeddings (`bge-base-en-v1.5`) |
| Models | `xai/grok-4.7` through Cloudflare, with `gpt-oss-120b` as the fallback |
| PDFs | Extracted offline: pypdf reads the page text, Grok returns JSON, and a validator rejects any quote that isn't word for word on its page. PDF.js renders the cited page and highlights the quote. |

## Run it locally

```bash
npm ci
npm run dev              # uses the remote D1, AI and Vectorize bindings (needs Cloudflare credentials)
npx vitest run worker    # unit tests
scripts/eval-agent.sh    # live agent eval (5 cases)
```

Every push to `main` deploys through GitHub Actions ([`deploy.yml`](.github/workflows/deploy.yml)).

<details>
<summary><b>Project layout</b></summary>

| Path | What |
|---|---|
| `worker/` | API (`api.ts`), MSBA rules (`rules.ts`), actions (`actions.ts`), agent (`agent.ts`), memory (`memory.ts`, `mem0-prompts.ts`) |
| `src/` | The React app: desk, building page, PDF viewer, Ask panel, approvals, audit log, Memory page, Import |
| `migrations/` | D1 schema |
| `data/`, `extract/` | Data loader and PDF extraction |
| `inputs/`, `public/docs/` | Hackathon input data and source PDFs |
| `research/` | The research notes behind the design |
| `DEMO.md` | Demo script and judge Q&A |

</details>

## Credits

Built for the Grok Bot Hackathon, hosted by [Enlaye](https://www.enlaye.com) and La French Tech Boston.
Built on [Mem0](https://github.com/mem0ai/mem0) (Apache-2.0) and [PDF.js](https://mozilla.github.io/pdf.js/) (Apache-2.0). Design patterns follow shadcn/ui, Blueprint and USWDS. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

> **Data disclaimer:** this is a hackathon exercise. The condition reports, minutes, systems table and work orders are organizer-simulated and **do not describe the real condition of real Boston schools**. The MSBA rules, capital plans, MSBA project list and DESE enrollment are real public data.
