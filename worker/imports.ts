// Import tab API (package I). Routes (see docs/superpowers/plans/2026-12-05-import-tab.md):
//   POST   /api/import/document      multipart: file (PDF), pages (JSON PageText[]), kind, building_id?, title?, doc_date?, provenance
//   POST   /api/import/dataset       JSON { target, filename, provenance, rows: Record<string,string>[] } (rows already mapped to target columns)
//   GET    /api/import/targets       ImportTarget[]
//   GET    /api/import/jobs          ImportJob[] newest first
//   GET    /api/import/jobs/:id      { job, findings, conflicts, rows }
//   DELETE /api/import/jobs/:id      undo a job that is not applied (removes its document/evidence/findings/rows/file)
//   GET    /api/files/:key           the uploaded PDF from KV
import { extractDocument, type PageText, type Provenance } from './extract'
import { HttpError, proposeAction } from './actions'

export interface ImportColumn { name: string; type: 'text' | 'integer' | 'real' | 'date'; required: boolean; enum?: string[]; label?: string }
export interface ImportTarget { target: 'work_order' | 'building_system'; label: string; columns: ImportColumn[] }
export interface ImportJob {
  job_id: string; kind: 'document' | 'dataset'; user_id: string; filename: string
  status: 'extracting' | 'done' | 'failed' | 'proposed' | 'applied' | 'rejected'
  doc_id: string | null; file_key: string | null; target: string | null; run_id: number | null; building_id: string | null
  provenance: 'PUBLIC' | 'DERIVED' | 'SIMULATED'; stats: Record<string, number> | null; error: string | null; created_at: string; updated_at: string
}

// Same 18-system vocabulary as extract/extract.py and building_system.system.
const SYSTEMS = ['Roof', 'Exterior walls & masonry', 'Windows & exterior doors', 'Boiler / heating plant',
  'Heating distribution (piping, radiators)', 'Ventilation / air handling', 'Cooling',
  'Controls / building automation', 'Electrical service & distribution', 'Lighting',
  'Fire alarm & life safety', 'Fire sprinklers', 'Toilets & plumbing fixtures', 'Plumbing distribution',
  'Elevator / vertical access', 'Accessibility (entrances, toilets, routes)', 'Secure entry',
  'Site paving, play areas & drainage']

// Column names are interpolated into SQL, so only these whitelisted columns are importable.
export const TARGETS: ImportTarget[] = [
  { target: 'work_order', label: 'Work orders', columns: [
    { name: 'building_id', type: 'text', required: true, label: 'Building ID' },
    { name: 'opened', type: 'date', required: true, label: 'Opened (YYYY-MM-DD)' },
    { name: 'trade', type: 'text', required: false, label: 'Trade' },
    { name: 'priority', type: 'text', required: false, enum: ['Emergency', 'High', 'Normal', 'Low'], label: 'Priority' },
    { name: 'description', type: 'text', required: true, label: 'Description' },
    { name: 'status', type: 'text', required: true, enum: ['Open', 'Assigned', 'Waiting on parts', 'Closed'], label: 'Status' },
  ] },
  { target: 'building_system', label: 'Building systems', columns: [
    { name: 'building_id', type: 'text', required: true, label: 'Building ID' },
    { name: 'system', type: 'text', required: true, enum: SYSTEMS, label: 'System' },
    { name: 'install_year', type: 'integer', required: false, label: 'Install year' },
    { name: 'condition', type: 'integer', required: false, label: 'Condition (1-5)' },
    { name: 'life_remaining_pct', type: 'real', required: false, label: 'Life remaining %' },
    { name: 'replacement_cost_usd', type: 'real', required: false, label: 'Replacement cost (USD)' },
  ] },
]

const PROVENANCES: Provenance[] = ['PUBLIC', 'DERIVED', 'SIMULATED']
const MAX_PDF = 20 * 1024 * 1024
const MAX_ROWS = 5000
const num = (v: string) => Number(v.replace(/[$,\s]/g, ''))

/** Errors for one mapped CSV row; [] = valid. */
export function validateRow(target: ImportTarget, row: Record<string, string>, buildingIds: Set<string>): string[] {
  const errs: string[] = []
  for (const c of target.columns) {
    const v = String(row[c.name] ?? '').trim()
    if (!v) { if (c.required) errs.push(`${c.name} is required`); continue }
    if (c.type === 'integer' && !/^-?\d+$/.test(v)) errs.push(`${c.name} must be a whole number (got "${v}")`)
    else if (c.type === 'real' && !Number.isFinite(num(v))) errs.push(`${c.name} must be a number (got "${v}")`)
    else if (c.type === 'date' && !(/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)))) errs.push(`${c.name} must be a date YYYY-MM-DD (got "${v}")`)
    else if (c.enum && !c.enum.includes(v)) errs.push(`${c.name} "${v}" is not one of: ${c.enum.join(', ')}`)
    else if (c.name === 'condition' && (+v < 1 || +v > 5)) errs.push(`condition must be 1-5 (got ${v})`)
    else if (c.name === 'building_id' && !buildingIds.has(v)) errs.push(`unknown building_id "${v}"`)
  }
  return errs
}

/** Typed values for the target table (null for blanks). Only called on rows already validated. */
const typed = (target: ImportTarget, row: Record<string, string>) => Object.fromEntries(target.columns.map(c => {
  const v = String(row[c.name] ?? '').trim()
  return [c.name, !v ? null : c.type === 'integer' ? parseInt(v, 10) : c.type === 'real' ? num(v) : v]
}))

const slug = (s: string) => s.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
export function docIdFor(kind: string, building_id: string | null, doc_date: string | null, filename: string): string {
  return ['up', kind, building_id, doc_date, filename.replace(/\.pdf$/i, ''), crypto.randomUUID().slice(0, 8)].map(s => slug(s ?? '')).filter(Boolean).join('-')
}

/** Whitelist filtered by the table's real columns (PRAGMA), e.g. building_system has no life_remaining_pct. */
async function targets(db: D1Database): Promise<ImportTarget[]> {
  const [wo, bs] = await db.batch([db.prepare('PRAGMA table_info(work_order)'), db.prepare('PRAGMA table_info(building_system)')])
  const real = { work_order: new Set(wo.results.map(r => (r as { name: string }).name)), building_system: new Set(bs.results.map(r => (r as { name: string }).name)) }
  return TARGETS.map(t => ({ ...t, columns: t.columns.filter(c => real[t.target].has(c.name)) }))
}

const json = (data: unknown, status = 200) => Response.json(data, { status })
type Row = Record<string, unknown>
const toJob = ({ stats_json, ...r }: Row) => ({ ...r, stats: stats_json ? JSON.parse(stats_json as string) : null }) as ImportJob
const getJob = async (db: D1Database, id: string) => {
  const r = await db.prepare('SELECT * FROM import_job WHERE job_id = ?').bind(id).first<Row>()
  if (!r) throw new HttpError(404, `import job ${id} not found`)
  return toJob(r)
}
const setJob = (db: D1Database, id: string, status: string, stats: unknown, error: string | null) =>
  db.prepare("UPDATE import_job SET status = ?, stats_json = ?, error = ?, updated_at = datetime('now') WHERE job_id = ?").bind(status, stats == null ? null : JSON.stringify(stats), error, id)

const FINDING_COLS = ['finding_id', 'building_id', 'doc_id', 'kind', 'system', 'install_year', 'condition', 'rating_raw', 'life_remaining_pct', 'deficiency',
  'repair_cost_usd', 'priority', 'summary', 'evidence_id', 'provenance', 'extraction_run_id', 'status'] as const

async function runExtraction(env: Env, job: ImportJob, kind: 'fca' | 'minutes', pages: PageText[]) {
  const db = env.DB, doc_id = job.doc_id!
  try {
    const r = await extractDocument(env, { doc_id, kind, building_id: job.building_id, pages, provenance: job.provenance })
    await db.batch([
      db.prepare("INSERT INTO extraction_run (run_id, model, started_at, doc_count, notes) VALUES (?, ?, datetime('now'), 1, ?)").bind(r.extraction_run_id, r.model, `import ${doc_id}`),
      ...r.evidence.map(e => db.prepare('INSERT INTO evidence (evidence_id, doc_id, page, quote) VALUES (?, ?, ?, ?)').bind(e.evidence_id, e.doc_id, e.page, e.quote)),
      ...r.findings.map(f => db.prepare(`INSERT INTO finding (${FINDING_COLS.join(', ')}) VALUES (${FINDING_COLS.map(() => '?').join(', ')})`).bind(...FINDING_COLS.map(c => f[c] ?? null))),
    ])
    const c = await db.prepare('SELECT COUNT(*) AS n FROM conflict_v x JOIN finding f ON f.finding_id = x.finding_id WHERE f.doc_id = ?').bind(doc_id).first<{ n: number }>()
    await setJob(db, job.job_id, 'done', { pages: pages.length, findings: r.findings.length, dropped: r.dropped.length, conflicts: c?.n ?? 0 }, null).run()
  } catch (e) {
    console.error('import extraction', e)
    await setJob(db, job.job_id, 'failed', null, e instanceof Error ? e.message : String(e)).run()
  }
}

async function postDocument(req: Request, env: Env, user: string, ctx?: ExecutionContext) {
  const db = env.DB
  const form = await req.formData()
  const file = form.get('file') as unknown as File | null
  if (!file || typeof file === 'string') throw new HttpError(400, 'file (PDF) required')
  if (file.size > MAX_PDF) throw new HttpError(413, 'PDF is over 20 MB')
  const bytes = await file.arrayBuffer()
  if (new TextDecoder().decode(bytes.slice(0, 5)) !== '%PDF-') throw new HttpError(400, 'file is not a PDF')
  let pages: PageText[]
  try { pages = JSON.parse(String(form.get('pages') ?? '[]')) } catch { throw new HttpError(400, 'pages must be JSON [{page, text}]') }
  if (!Array.isArray(pages) || !pages.some(p => typeof p?.text === 'string' && p.text.trim())) throw new HttpError(422, 'No selectable text — this PDF looks scanned')
  const kind = String(form.get('kind') ?? '')
  if (kind !== 'fca' && kind !== 'minutes') throw new HttpError(400, "kind must be 'fca' or 'minutes'")
  const provenance = String(form.get('provenance') || 'PUBLIC') as Provenance
  if (!PROVENANCES.includes(provenance)) throw new HttpError(400, `provenance must be one of ${PROVENANCES.join(', ')}`)
  const building_id = String(form.get('building_id') ?? '').trim() || null
  if (kind === 'fca' && !building_id) throw new HttpError(400, 'building_id required for a condition report')
  if (building_id && !(await db.prepare('SELECT 1 FROM building WHERE building_id = ?').bind(building_id).first())) throw new HttpError(400, `unknown building_id ${building_id}`)
  const doc_date = String(form.get('doc_date') ?? '').trim() || null
  const title = String(form.get('title') ?? '').trim() || file.name

  const sha = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(b => b.toString(16).padStart(2, '0')).join('')
  const file_key = `doc/${sha}.pdf`, url = `/api/files/${file_key}`
  // A second copy of a loaded document would double its building's conflicts.
  const dup = await db.prepare('SELECT doc_id, title FROM document WHERE url = ? OR url = ?').bind(url, `/docs/${file.name}`).first<Row>()
  if (dup) throw new HttpError(409, `already loaded as ${dup.doc_id} (${dup.title})`)

  await env.UPLOADS.put(file_key, bytes, { metadata: { filename: file.name } })
  const doc_id = docIdFor(kind, building_id, doc_date, file.name), job_id = crypto.randomUUID()
  await db.batch([
    db.prepare('INSERT INTO document (doc_id, kind, title, url, building_id, doc_date, provenance, pages) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(doc_id, kind, title, url, building_id, doc_date, provenance, pages.length),
    db.prepare("INSERT INTO import_job (job_id, kind, user_id, filename, status, doc_id, file_key, building_id, provenance) VALUES (?, 'document', ?, ?, 'extracting', ?, ?, ?, ?)")
      .bind(job_id, user, file.name, doc_id, file_key, building_id, provenance),
  ])
  const job = await getJob(db, job_id)
  const work = runExtraction(env, job, kind, pages)
  if (ctx) ctx.waitUntil(work)
  else await work
  return json(job, 202)
}

async function postDataset(req: Request, env: Env, user: string) {
  const db = env.DB
  const body = await req.json<{ target: string; filename: string; provenance?: string; rows: Record<string, string>[] }>()
  const t = (await targets(db)).find(x => x.target === body?.target)
  if (!t) throw new HttpError(400, "target must be 'work_order' or 'building_system'")
  if (!Array.isArray(body.rows) || !body.rows.length) throw new HttpError(400, 'rows required')
  if (body.rows.length > MAX_ROWS) throw new HttpError(413, `at most ${MAX_ROWS} rows per import`)
  const provenance = (body.provenance || 'SIMULATED') as Provenance
  if (!PROVENANCES.includes(provenance)) throw new HttpError(400, `provenance must be one of ${PROVENANCES.join(', ')}`)
  const filename = String(body.filename || 'upload.csv')

  const buildingIds = new Set((await db.prepare('SELECT building_id FROM building').all<{ building_id: string }>()).results.map(r => r.building_id))
  // building_system is keyed by (building_id, system): an existing pair is a correction, not an import.
  const taken = t.target === 'building_system'
    ? new Set((await db.prepare("SELECT building_id || '/' || system AS k FROM building_system").all<{ k: string }>()).results.map(r => r.k)) : null
  const staged = body.rows.map(row => {
    const e = validateRow(t, row ?? {}, buildingIds)
    if (taken && !e.length) {
      const k = `${String(row.building_id).trim()}/${String(row.system).trim()}`
      if (taken.has(k)) e.push(`${k} is already in the systems table (propose a data correction instead)`)
      taken.add(k)
    }
    return { d: e.length ? row : typed(t, row), e }
  })
  const valid = staged.filter(s => !s.e.length).length, invalid = staged.length - valid
  if (!valid) throw new HttpError(422, `no valid rows (${invalid} with errors): ${staged[0].e.join('; ')}`)

  const job_id = crypto.randomUUID()
  await db.batch([
    db.prepare("INSERT INTO import_job (job_id, kind, user_id, filename, status, target, provenance, stats_json) VALUES (?, 'dataset', ?, ?, 'proposed', ?, ?, ?)")
      .bind(job_id, user, filename, t.target, provenance, JSON.stringify({ rows: staged.length, valid, invalid })),
    db.prepare("INSERT INTO import_row (job_id, row_no, data_json, errors_json) SELECT ?1, j.key + 1, json_extract(j.value, '$.d'), json_extract(j.value, '$.e') FROM json_each(?2) j")
      .bind(job_id, JSON.stringify(staged)),
  ])
  try {
    const run = await proposeAction(db, { action_type: 'ImportDataset', object_type: 'import_job', object_id: job_id, params: { target: t.target, valid, invalid }, rationale: `${valid} rows from ${filename}` }, user)
    await db.prepare("UPDATE import_job SET run_id = ?, updated_at = datetime('now') WHERE job_id = ?").bind(run.run_id, job_id).run()
    return json({ job: await getJob(db, job_id), run }, 201)
  } catch (e) {
    await db.batch([db.prepare('DELETE FROM import_row WHERE job_id = ?').bind(job_id), db.prepare('DELETE FROM import_job WHERE job_id = ?').bind(job_id)])
    throw e
  }
}

async function jobDetail(db: D1Database, id: string) {
  const job = await getJob(db, id)
  const [f, c, r] = await db.batch([
    db.prepare(`SELECT x.*, e.page AS ev_page, e.quote AS ev_quote, d.url AS ev_url FROM finding x LEFT JOIN evidence e ON e.evidence_id = x.evidence_id
      LEFT JOIN document d ON d.doc_id = x.doc_id WHERE x.doc_id = ? ORDER BY x.kind, x.system`).bind(job.doc_id ?? ''),
    db.prepare('SELECT x.* FROM conflict_v x JOIN finding f ON f.finding_id = x.finding_id WHERE f.doc_id = ?').bind(job.doc_id ?? ''),
    db.prepare('SELECT row_no, data_json, errors_json FROM import_row WHERE job_id = ? ORDER BY row_no').bind(id),
  ])
  return {
    job,
    findings: (f.results as Row[]).map(({ ev_page, ev_quote, ev_url, ...x }) => ({ ...x,
      evidence: x.evidence_id && ev_page != null ? { type: 'doc', evidence_id: x.evidence_id, doc_id: x.doc_id, page: ev_page, quote: ev_quote, url: `${ev_url ?? ''}#page=${ev_page}` } : null })),
    conflicts: c.results,
    rows: (r.results as Row[]).map(x => ({ row_no: x.row_no, data: JSON.parse(x.data_json as string), errors: JSON.parse((x.errors_json as string) || '[]') })),
  }
}

async function deleteJob(env: Env, id: string, user: string) {
  const db = env.DB
  const job = await getJob(db, id)
  const actor = await db.prepare('SELECT role FROM actor WHERE actor_id = ?').bind(user).first<{ role: string }>()
  if (user !== job.user_id && actor?.role !== 'facilities_director') throw new HttpError(403, `only ${job.user_id} or a facilities director can undo this import`)
  if (job.status === 'applied') throw new HttpError(409, 'this import is already applied; it cannot be undone here')
  const doc = job.doc_id ?? ''
  await db.batch([
    db.prepare('DELETE FROM finding WHERE doc_id = ?').bind(doc),
    db.prepare('DELETE FROM evidence WHERE doc_id = ?').bind(doc),
    db.prepare('DELETE FROM extraction_run WHERE notes = ?').bind(`import ${doc}`),
    db.prepare('DELETE FROM document WHERE doc_id = ?').bind(doc),
    db.prepare('DELETE FROM import_row WHERE job_id = ?').bind(id),
    db.prepare("UPDATE action_run SET status = 'rejected', decided_by = ?, decided_at = datetime('now'), decision_note = 'import undone' WHERE run_id = ? AND status = 'proposed'").bind(user, job.run_id),
    db.prepare('DELETE FROM import_job WHERE job_id = ?').bind(id),
  ])
  if (job.file_key) await env.UPLOADS.delete(job.file_key)
  return json({ deleted: id })
}

export async function handleImport(req: Request, env: Env, url: URL, ctx?: ExecutionContext): Promise<Response> {
  const db = env.DB
  const user = req.headers.get('X-Demo-User') || 'director'
  const [res, sub, id] = url.pathname.replace(/^\/api\//, '').split('/').filter(Boolean).map(decodeURIComponent)
  try {
    if (res === 'files' && req.method === 'GET') {
      const obj = await env.UPLOADS.get(url.pathname.replace(/^\/api\/files\//, ''), 'stream')
      return obj ? new Response(obj, { headers: { 'content-type': 'application/pdf' } }) : json({ error: 'file not found' }, 404)
    }
    switch (`${req.method} ${sub ?? ''}${id ? '/:id' : ''}`) {
      case 'POST document': return await postDocument(req, env, user, ctx)
      case 'POST dataset': return await postDataset(req, env, user)
      case 'GET targets': return json(await targets(db))
      case 'GET jobs': return json((await db.prepare('SELECT * FROM import_job ORDER BY created_at DESC, rowid DESC LIMIT 200').all<Row>()).results.map(toJob))
      case 'GET jobs/:id': return json(await jobDetail(db, id))
      case 'DELETE jobs/:id': return await deleteJob(env, id, user)
    }
    return json({ error: `no route ${req.method} ${url.pathname}` }, 404)
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status)
    if (e instanceof SyntaxError) return json({ error: 'invalid JSON body' }, 400)
    throw e
  }
}
