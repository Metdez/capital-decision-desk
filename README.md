# Capital Decision Desk

**Live:** https://capital-desk.zh-a16.workers.dev · Grok Bot Hackathon, Schools track (Boston, 2026-12-05)

Capital Decision Desk helps the Boston Public Schools facilities director justify a renovation choice to the School Committee. It lines up every source for a building and catches where the sources contradict each other, citing the page and the exact quote. It checks the state's MSBA funding rules as code and drafts the committee brief. The AI only *proposes*: a person with the right role approves, and every step lands in an audit log.

## What it does
- **Sources side by side.** For each building it shows consultant condition reports (PDF), the systems table, work orders, the capital plan, School Committee minutes and the MSBA rules.
- **Contradictions, cited.** Example: Boston Latin Academy's roof. The consultant PDF says it was installed in 1998, is rated 4 and leaks; the systems table says 2016 and rated 2. Click a citation and the PDF opens with the exact quote highlighted.
- **MSBA pathway check.** Each rule of the state's three school-funding pathways is checked in code, with a citation to the regulation page. When a fact is disputed, the verdict is *needs a human*, not a guess.
- **Ask the desk** is an agent running Grok 4.7. Every number in its answers carries a citation, and citations it invents are removed. It can only propose actions.
- **Memory.** This is a port of [Mem0](https://github.com/mem0ai/mem0) (Apache-2.0). The desk remembers priorities, decisions and open questions across conversations, and each person's memory is private. Nothing is overwritten: a contradicted memory is marked superseded and kept in its history, an idea taken from Graphiti. Every memory can be inspected and forgotten on the Memory page.
- **Governance.** The person who proposes an action cannot approve it. Approvals and AI calls go into an audit log, with a PROV-O export for each run.
- **Provenance everywhere.** Every value is labelled PUBLIC, DERIVED or SIMULATED. Some of the hackathon's own data is simulated, and the app says so.

## Stack
- **Platform:** a Cloudflare Worker that serves both the API and a React 19 + Tailwind single-page app.
- **Data:** D1 (SQLite) for the ontology, actions and audit log.
- **Memory:** Vectorize, with Workers AI embeddings (`bge-base-en-v1.5`).
- **Models:** Grok (`xai/grok-4.7`) through Cloudflare, with `gpt-oss-120b` as the fallback.
- **PDF extraction:** done offline. pypdf gets the page text, Grok turns it into JSON, and a validator checks that every quote appears word for word on its page.
- **PDF viewer:** PDF.js renders the cited page and highlights the quote.

## Layout
| Path | What |
|---|---|
| `worker/` | API (`api.ts`), MSBA rules (`rules.ts`), actions (`actions.ts`), agent (`agent.ts`), memory (`memory.ts`, `mem0-prompts.ts`) |
| `src/` | The React app: desk, building page, PDF viewer, Ask panel, approvals, audit log, Memory page |
| `migrations/` | D1 schema |
| `data/`, `extract/` | Data loader and PDF extraction |
| `inputs/`, `public/docs/` | Hackathon input data and source PDFs |
| `research/` | The research vault behind the design |
| `DEMO.md` | Demo script and judge Q&A |
| `scripts/eval-agent.sh` | Live agent eval (5 cases) |

## Run it
```bash
npm ci
npm run dev             # uses the remote D1 / AI / Vectorize bindings (needs Cloudflare credentials)
npx vitest run worker   # unit tests
```
Every push to `main` deploys through GitHub Actions (`.github/workflows/deploy.yml`).

## Credits
Mem0 (Apache-2.0) and PDF.js (Apache-2.0). Design patterns follow shadcn/ui, Blueprint and USWDS. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
