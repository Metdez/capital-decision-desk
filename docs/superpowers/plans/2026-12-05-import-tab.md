# Import Tab Implementation Plan (GSD quick 261205-imp)

> **For agentic workers:** REQUIRED SUB-SKILLS: superpowers:executing-plans for YOUR package, and ponytail:ponytail for all code. Three packages (X, I, U) run in parallel as cloud agents and share only the contracts below.

**Goal:** a new **Import** tab where a facilities user can:
- upload a PDF (a condition report or committee minutes). Grok extracts findings, each with a page and an exact quote; they land as "needs review", and contradictions with the systems table appear on their own.
- upload a CSV (work orders or building systems), map its columns, preview and validate it, and propose an "Import data" action that a second person approves.

**Design (approved 13:27, approach A):**
- **Text extraction:** the browser extracts each page's text with PDF.js (already a dependency).
- **Document jobs:** the Worker stores the PDF in KV, creates a `document` row, and runs a TypeScript port of `extract/extract.py` (same prompts, same exact-quote validator) in `waitUntil`. Findings are written with `status='needs_review'`. `conflict_v` then compares them with the systems table without any extra code.
- **Dataset jobs:** rows are validated server-side and staged in `import_row`. An `ImportDataset` action is proposed by the uploader. Approval (a different person, role `data_steward` or `facilities_director`) inserts the valid rows and writes `edit_log`.
- **Undo:** any job that has not been applied can be undone.
- **Rejected options:** (B) CI-side extraction is too slow for a live demo. (C) Server-side PDF-to-markdown loses page numbers, so nothing could be cited.

**Tech:** Cloudflare Worker + D1 + KV (`UPLOADS`; R2 is not enabled on this account) + Workers AI Grok (`callLlm` in `worker/llm.ts`), React 19 + Tailwind v4, pdfjs-dist, vitest.

## Global Constraints
- **Deadline:** pushed and verified live by **14:15 ET**. The demo freezes at 14:30. The Import tab must never break existing pages; build it additively.
- **Repo and deploy:** `Metdez/capital-decision-desk` (public), branch `main`. Each push auto-deploys and applies `migrations/000[2-9]*.sql` idempotently. Live: https://capital-desk.zh-a16.workers.dev
- **Git:**
  - Run `git pull --rebase origin main` before every push.
  - Never force-push.
  - Run `git add <own paths>` only.
  - End each commit message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Ponytail:** the smallest complete change, no new npm dependencies, one small test for non-trivial logic.
- **No mock data, and provenance on everything:**
  - The uploader picks provenance (PUBLIC / DERIVED / SIMULATED); the default is PUBLIC for documents and SIMULATED for CSVs.
  - Imported findings carry it.
- **Governance:**
  - The AI never applies anything.
  - Dataset rows go in only through an approved `ImportDataset` run.
  - Findings go from `needs_review` to `accepted` only through the existing `AcceptFinding` action.
- **Fixed contracts (already merged):**
  - `migrations/0003_import.sql` (`import_job`, `import_row`, the `ImportDataset` action type).
  - The `worker/extract.ts` and `worker/imports.ts` exported types and signatures.
  - Routing of `/api/import*` and `/api/files*` to `handleImport(req, env, url, ctx)`.
  - The KV binding `UPLOADS`.
- **Test data:** every package must remove what it created on live before it finishes. Use `DELETE /api/import/jobs/:id`. The demo database must look exactly as it did before your tests.

## Review Focus
1. **A re-uploaded copy of a document that is already loaded** (for example the BPS-049 FCA again). It must not double the building's conflicts. Package I blocks uploads whose SHA-256 matches an existing upload, or whose file name equals a `public/docs` file already in `document.url`, with a 409 that names the existing doc.
2. **A scanned PDF with no text layer.** PDF.js returns empty pages. Fail fast with "No selectable text — this PDF looks scanned", never send an empty extraction to Grok, and never leave a job stuck in `extracting`.
3. **Quotes Grok invents or paraphrases.** These are dropped by `validateQuote` and counted as `dropped` with a reason. The UI shows "N items dropped: quote not found on the page".
4. **Bad CSV rows:** an unknown `building_id`, a non-numeric year, or a condition outside 1–5. The row is staged with errors and shown in red; valid rows still import. The proposal lists valid and invalid counts.
5. **Self-approval of your own import.** This is blocked with the existing 403 (proposer ≠ approver), and the UI says who can approve.

---

### Task X: `worker/extract.ts` + `worker/extract.test.ts` (package X)
**Port:** `extract/extract.py`. Copy its FCA_PROMPT, MINUTES_PROMPT, SYSTEMS list, FCA/MINUTES JSON schemas, `norm`, `validate`, `fca_condition` and `slug`/id scheme as TypeScript.
- [ ] **X1, failing tests:**
  - `validateQuote('Original 1998 built-up membrane', 'Roof: Original  1998 built‑up membrane at end of life')` is `true` (whitespace and dash normalisation).
  - A paraphrase is `false`.
  - `extractDocument` maps a canned model reply (inject it via an optional `call?: (messages) => Promise<string>` 3rd parameter, default `callLlm`) to rows. An item whose quote is not on its page goes to `dropped` with reason `'quote not found on page N'`.
  - Ids follow `ev-<doc_id>-p<page>-<slug(system|kind)>-<n>` and `f-<doc_id>-<slug>-<n>`.
- [ ] **X2, implement:**
  - Call `callLlm(env, 'extract:<kind>', {messages}, {timeoutMs:[60_000, 30_000], max_tokens: 4000, json: true})`, with the JSON schema in the prompt (not `response_format`; Grok's JSON mode is slow).
  - Send all page texts tagged `[page N]`. Above 40 pages, process in batches of 20.
  - Make one retry with the failed items listed, as `extract.py` does.
  - Map the FCA condition letter or text to 1–5 with the `fca_condition` rules.
- [ ] **X3:** `npx vitest run worker/extract.test.ts` passes. Commit and push. (No live call is needed; package I exercises it on live.)

### Task I: `worker/imports.ts` + `worker/imports.test.ts`, plus `ImportDataset` cases in `worker/actions.ts` (validate + apply only) (package I)
- [ ] **I1, failing tests (pure):**
  - `validateRow(target, row, buildingIds)` returns `string[]` errors: required columns, integer/real/date parsing, condition 1–5, a known building_id, `status` enum for work_order.
  - `docIdFor(kind, building_id, doc_date, filename)` is unique and slug-safe (prefix `up-`).
- [ ] **I2, implement routes (see the header of `worker/imports.ts`):**
  - **`document`:**
    1. Parse the form and check: a PDF ≤ 20 MB; `pages` is non-empty and has some text (else 422, scanned); no duplicate (Review Focus 1).
    2. `UPLOADS.put('doc/<sha256>.pdf', bytes, {metadata:{filename}})`.
    3. Insert `document` (url `/api/files/doc/<sha256>.pdf`, `pages` count, provenance) and `import_job` (status `extracting`).
    4. In `ctx.waitUntil`: `extractDocument` → batch insert `evidence`, `finding` and `extraction_run` → job `done` with stats `{pages, findings, dropped, conflicts}`. `conflicts` = `conflict_v` rows for this doc_id's building. On error, the job is `failed` with its error.
    5. Return the job immediately (202).
  - **`files`:** stream from KV with `content-type: application/pdf`; 404 if missing.
  - **`targets`:** two targets from a fixed whitelist. `work_order`: building_id, opened, trade, priority, description, status. `building_system`: building_id, system (enum = SYSTEMS), install_year, condition, life_remaining_pct, replacement_cost_usd. Read the real column names from `PRAGMA table_info` and keep only the whitelist.
  - **`dataset`:**
    1. Validate every row and stage it in `import_row` (≤ 5,000 rows; 413 if more).
    2. Insert the job with status `proposed`.
    3. Call `proposeAction(db, {action_type:'ImportDataset', object_type:'import_job', object_id: job_id, params:{target, valid, invalid}, rationale:`${valid} rows from ${filename}`}, user)`.
    4. Store the run_id and return `{job, run}`.
  - **`actions.ts`:**
    - `ImportDataset` checks: the job exists and is `proposed`, and valid > 0.
    - Apply: insert the valid staged rows into the target in the same `db.batch` as the existing `done('applied')`, plus one `edit_log` row per inserted row (property `'*import*'`, new_value = the row JSON, truncated to 500). Set the job to `applied`.
    - Reject: set the job to `rejected`.
  - **`jobs`, `jobs/:id`:** list and detail. The detail joins the job's findings (with evidence quote, page and url) and conflicts.
  - **`DELETE jobs/:id`:** owner or `facilities_director` only; jobs that are not applied only. Delete in order: finding, evidence, extraction_run, document, import_row, the action_run if proposed (status → rejected with note "import undone"), the KV object, then the job.
- [ ] **I3, verify on live:**
  - Upload one real PDF from `public/docs` whose building has no FCA in D1 yet. If none exists, use a minutes PDF under a new file name. Poll the job until `done` and report its stats.
  - Upload a 5-row CSV with one bad row: the job is `proposed`, and approving as yourself returns 403.
  - Approve as `steward`: the rows are inserted and `edit_log` grows. The undo route refuses an applied job; for that test only, remove the applied rows by hand with a DELETE route for `ImportDataset` runs (or, if not built, report the exact SQL for the orchestrator).
  - Then DELETE every test job. Report the curl outputs.

### Task U: `src/Import.tsx` (new), plus nav link and route lines only in `src/App.tsx`, and types appended to `src/api.ts` (package U)
**Mobbin references** (described in words):
- **WeTransfer documents** ([screen](https://mobbin.com/screens/ca81503e-bccd-4e5e-abf4-b74d5a9b8937)):
  - A big page title, with 3 status tiles to its right (count + coloured dot + label).
  - A wide dashed drop zone ("Drag, drop… / Upload button / PDFs only").
  - A documents table: title, status (dot + label), updated, by, row actions.
  - **Ours:** title "Import". Tiles for Processing / Needs review / Imported. One drop zone that takes a PDF or a CSV. A jobs table.
- **Intercom upload document** ([screen](https://mobbin.com/screens/9cab79da-43d6-4b49-97dd-3b7d6339264c)): a "Select files" pill, "or drag and drop them here", and a bulleted list of the rules on the right.
  - **Ours:** the rules are "PDF condition reports or minutes, text-based (not scanned) · CSV work orders or building systems · up to 20 MB".
- **Unify Upload CSV wizard** ([screen](https://mobbin.com/screens/1bead55e-604f-489b-a039-5315df0678c5)):
  - A left stepper (Choose type ✓, Upload ✓, Map fields, Review), a banner "Automatically mapped 2 of 4 columns. Review and adjust as needed.", and a table: CSV column header ▾ → field → example value.
  - **Ours:** the CSV path is a 4-step wizard. Auto-map is a case- and space-insensitive name match.
- **folk Map fields** ([screen](https://mobbin.com/screens/6557aa22-8149-4e32-8133-a9ae68acaa90)):
  - Incoming fields → destination selects, with an "×" to clear. A right panel shows a data preview for the selected column.
  - **Ours:** the same, with a "Do not import" option (Square).
- **Braintrust Upload dataset** ([screen](https://mobbin.com/screens/eee4053b-8e1b-4fff-8672-ce5b4f67a614)): the raw source file preview above an import preview table.
  - **Ours:** the Review step shows the first 20 mapped rows, with invalid rows tinted red and their error text. A summary reads "48 rows ready · 2 with errors (won't be imported)". The button is "Propose import", which explains that a second person approves.
- **Spellbook Review Table / Grammarly** ([1](https://mobbin.com/screens/cee3b237-a885-498a-a4a0-4b47ed7d828a), [2](https://mobbin.com/screens/6c585ece-b9e0-4fd5-bb3f-9dbda11fbc08)): extracted values in a table next to their source.
  - **Ours:** a document job's detail lists each finding with system, condition, install year and cost. The exact quote with its page opens the highlighted PDF through `CiteCtx`, passing `{type:'doc', evidence_id, doc_id, page, quote, url}`. A "Propose accept" button calls the existing `POST /api/actions` with AcceptFinding. A banner reads "N new conflicts with the systems table" and links to the building page.

- [ ] **U1:**
  - Nav link "Import" and route `#/import` (and `#/import/<job_id>`).
  - The page: tiles, drop zone, jobs table polling every 3 s while any job is `extracting`.
  - Undo is a confirm dialog that calls DELETE.
- [ ] **U2, PDF path:**
  - Read the file with pdfjs (same worker setup as `src/Pdf.tsx`) and build `pages = [{page, text}]` from `getTextContent` items joined with spaces.
  - Show "No selectable text — this PDF looks scanned" if every page is empty.
  - The form asks for kind (Condition report / Minutes), building (a select from `/api/buildings`, required for a condition report), document date and provenance.
  - POST multipart, then open the job detail.
- [ ] **U3, CSV path:**
  - The 4-step wizard. The CSV parser handles quoted fields, commas inside quotes and CRLF; add a small test `src/csv.test.ts` with the parser in `src/csv.ts`, which you own.
  - Map, then Review, then POST `/api/import/dataset` with the mapped rows. Show the proposed run, with a link to Approvals.
- [ ] **U4, verify on live:**
  - `npm run build` passes and the tests pass.
  - Load `#/import` with no console errors.
  - Do one PDF upload end to end through the UI if possible (headless Chrome), then DELETE that test job.
  - Report what was verified.

## Integration (orchestrator, after all three report)
Check on live:
1. Upload a PDF; findings appear with highlighted quotes.
2. A CSV is proposed, approved by a different persona and applied.
3. Clean up the test data.
4. Update `DEMO.md` (optional import beat) and `.planning/STATE.md`.
