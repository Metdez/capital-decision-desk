// Import tab: upload a PDF (Grok extracts cited findings for review) or a CSV (mapped, validated, proposed for a second person to approve).
import { useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { ApiError, actorId, api, useApi, type ActionRun, type BuildingRow, type ImportJob, type ImportJobDetail, type ImportTarget, type Provenance } from './api'
import { autoMap, parseCsv, rowErrors } from './csv'
import { ActorName, CiteCtx, Cond, ErrorNote, Icon, Load, MetaCtx, Prov, When, money } from './ui'

/** fetch for multipart and DELETE (api() only speaks JSON GET/POST). */
async function send<T>(method: 'POST' | 'DELETE', path: string, body?: FormData): Promise<T> {
  const res = await fetch(path, { method, headers: { 'X-Demo-User': actorId() }, body })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(res.status, (data as { error?: string }).error || res.statusText)
  return data as T
}

const dot: Record<string, string> = {
  extracting: 'bg-amber-500 animate-pulse', done: 'bg-accent', proposed: 'bg-accent', applied: 'bg-emerald-600', failed: 'bg-red-600', rejected: 'bg-slate-400',
}
const statusText: Record<string, string> = {
  extracting: 'Extracting', done: 'Needs review', proposed: 'Awaiting approval', applied: 'Imported', failed: 'Failed', rejected: 'Rejected',
}
const Status = ({ s }: { s: string }) => (
  <span className="inline-flex items-center gap-1.5 whitespace-nowrap"><span className={`h-2 w-2 rounded-full ${dot[s] ?? 'bg-slate-300'}`} />{statusText[s] ?? s}</span>
)

/** Re-fetch every 3 s while `on` (a job is still extracting). */
function usePoll(on: boolean, reload: () => void) {
  useEffect(() => {
    if (!on) return
    const t = setInterval(reload, 3000)
    return () => clearInterval(t)
  }, [on, reload])
}

async function undo(j: ImportJob, after: () => void) {
  if (!confirm(`Undo the import of “${j.filename}”? This removes its document, findings and staged rows. It cannot be reversed.`)) return
  try { await send('DELETE', `/api/import/jobs/${encodeURIComponent(j.job_id)}`); after() }
  catch (e) { alert(`Undo failed: ${(e as Error).message}`) }
}

export default function Import({ id }: { id?: string }) {
  return id ? <JobDetail id={id} /> : <ImportHome />
}

function ImportHome() {
  const q = useApi<ImportJob[]>('/api/import/jobs')
  const jobs = q.data ?? []
  usePoll(jobs.some((j) => j.status === 'extracting'), q.reload)
  const n = (...s: string[]) => jobs.filter((j) => s.includes(j.status)).length
  const tiles: [number, string, string][] = [
    [n('extracting'), 'Processing', dot.extracting],
    [n('done', 'proposed'), 'Needs review', dot.done],
    [n('applied'), 'Imported', dot.applied],
  ]
  const [file, setFile] = useState<File | null>(null)
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="mr-auto">
          <h1 className="text-[24px] font-semibold tracking-tight">Import</h1>
          <p className="text-[12px] text-muted">Bring in a condition report, committee minutes or a CSV. Nothing reaches the desk until a person reviews or approves it.</p>
        </div>
        {tiles.map(([c, l, d]) => (
          <div key={l} className="min-w-[120px] rounded-md border border-line bg-white px-3 py-2">
            <p className="text-[22px] font-semibold tabular-nums">{q.data ? c : '—'}</p>
            <p className="flex items-center gap-1.5 text-[12px] text-muted"><span className={`h-2 w-2 rounded-full ${d}`} />{l}</p>
          </div>
        ))}
      </div>

      {file ? <Upload file={file} onCancel={() => setFile(null)} onDone={() => { setFile(null); q.reload() }} /> : <DropZone onFile={setFile} />}

      <section className="rounded-md border border-line bg-white">
        <header className="border-b border-line px-3 py-2"><h2 className="text-[13px] font-semibold">Imports</h2></header>
        <div className="p-3">
          <Load q={q}>
            {(js) => !js.length ? <p className="text-muted">No imports yet. Drop a PDF or CSV above to start one.</p> : (
              <table className="dense">
                <thead><tr><th>File</th><th>Type</th><th>Status</th><th>Result</th><th>Updated</th><th>By</th><th /></tr></thead>
                <tbody>
                  {js.map((j) => (
                    <tr key={j.job_id}>
                      <td><a className="font-medium text-accent hover:underline" href={`#/import/${encodeURIComponent(j.job_id)}`}>{j.filename}</a> <Prov p={j.provenance} /></td>
                      <td className="text-muted">{j.kind === 'document' ? 'PDF' : `CSV → ${j.target?.replaceAll('_', ' ') ?? ''}`}</td>
                      <td><Status s={j.status} /></td>
                      <td className="text-[12px] text-muted">{j.error ?? statsLine(j)}</td>
                      <td><When at={j.updated_at} /></td>
                      <td><ActorName id={j.user_id} /></td>
                      <td className="text-right">
                        {j.status !== 'applied' && (
                          <button onClick={() => undo(j, q.reload)} className="text-[12px] text-red-700 hover:underline">Undo</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Load>
        </div>
      </section>
    </div>
  )
}

const statsLine = (j: ImportJob) => {
  const s = j.stats
  if (!s) return ''
  return j.kind === 'document'
    ? [s.pages != null && `${s.pages} pages`, s.findings != null && `${s.findings} findings`, s.dropped ? `${s.dropped} dropped` : null, s.conflicts ? `${s.conflicts} conflicts` : null].filter(Boolean).join(' · ')
    : [s.valid != null && `${s.valid} valid rows`, s.invalid ? `${s.invalid} with errors` : null].filter(Boolean).join(' · ')
}

function DropZone({ onFile }: { onFile: (f: File) => void }) {
  const [over, setOver] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true) }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f) onFile(f) }}
      className={`flex flex-wrap items-center gap-6 rounded-md border-2 border-dashed px-6 py-8 ${over ? 'border-accent bg-blue-50/60' : 'border-line bg-white'}`}
    >
      <div className="flex flex-1 flex-col items-center gap-2 text-center">
        <Icon n="file" className="h-8 w-8 text-muted" />
        <button onClick={() => input.current?.click()} className="h-8 rounded-full bg-accent px-4 font-medium text-white hover:bg-blue-700">Select a file</button>
        <p className="text-muted">or drag and drop it here</p>
        <input ref={input} type="file" accept=".pdf,.csv,application/pdf,text/csv" className="hidden" aria-label="File to import"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = '' }} />
      </div>
      <ul className="list-disc space-y-1 pl-5 text-[12px] text-muted">
        <li>PDF condition reports or committee minutes, text-based (not scanned)</li>
        <li>CSV work orders or building systems</li>
        <li>Up to 20 MB</li>
      </ul>
    </div>
  )
}

const isPdf = (f: File) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name)
const isCsv = (f: File) => f.type === 'text/csv' || /\.csv$/i.test(f.name)

function Upload({ file, onCancel, onDone }: { file: File; onCancel: () => void; onDone: () => void }) {
  const bad = file.size > 20 * 1024 * 1024 ? 'This file is over 20 MB.' : !isPdf(file) && !isCsv(file) ? 'Only PDF or CSV files can be imported.' : null
  return (
    <Panel title={file.name} onCancel={onCancel}>
      {bad ? <p role="alert" className="rounded border border-red-300 bg-red-50 px-2 py-1 text-red-900">{bad}</p>
        : isPdf(file) ? <PdfForm file={file} /> : <CsvWizard file={file} onDone={onDone} />}
    </Panel>
  )
}

/** Each page's text from the PDF's text layer (same PDF.js worker as the citation viewer). */
async function pdfPages(f: File) {
  const pdfjs = await import('pdfjs-dist')
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise
  const pages: { page: number; text: string }[] = []
  for (let i = 1; i <= doc.numPages; i++) {
    const tc = await (await doc.getPage(i)).getTextContent()
    pages.push({ page: i, text: tc.items.map((it) => ('str' in it ? it.str : '')).join(' ').trim() })
  }
  return pages
}

const field = 'h-8 rounded border border-line bg-white px-2'
const provs: Provenance[] = ['PUBLIC', 'DERIVED', 'SIMULATED']
const ProvPick = ({ v, set }: { v: Provenance; set: (p: Provenance) => void }) => (
  <label className="flex flex-col gap-1 text-[12px] text-muted">Provenance
    <select className={field} value={v} onChange={(e) => set(e.target.value as Provenance)}>{provs.map((p) => <option key={p}>{p}</option>)}</select>
  </label>
)

function PdfForm({ file }: { file: File }) {
  const buildings = useApi<BuildingRow[]>('/api/buildings')
  const [pages, setPages] = useState<{ page: number; text: string }[] | null>(null)
  const [err, setErr] = useState<ReactNode>(null)
  const [kind, setKind] = useState<'fca' | 'minutes'>('fca')
  const [building, setBuilding] = useState(file.name.match(/BPS-\d+[A-Z]?/)?.[0] ?? '')
  const [date, setDate] = useState(file.name.match(/\d{4}-\d{2}-\d{2}/)?.[0] ?? '')
  const [prov, setProv] = useState<Provenance>('PUBLIC')
  const [busy, setBusy] = useState(false)
  const scanned = !!pages && pages.every((p) => !p.text)

  useEffect(() => {
    let live = true
    pdfPages(file).then((p) => live && setPages(p), (e) => live && setErr(`Could not read this PDF: ${(e as Error).message}`))
    return () => { live = false }
  }, [file])

  const submit = async () => {
    if (!pages || scanned) return
    if (kind === 'fca' && !building) return setErr('Pick the building this condition report is about.')
    const fd = new FormData()
    fd.append('file', file)
    fd.append('pages', JSON.stringify(pages))
    fd.append('kind', kind)
    if (building) fd.append('building_id', building)
    if (date) fd.append('doc_date', date)
    fd.append('provenance', prov)
    setBusy(true); setErr(null)
    try {
      const r = await send<ImportJob | { job: ImportJob }>('POST', '/api/import/document', fd)
      location.hash = `#/import/${encodeURIComponent('job' in r ? r.job.job_id : r.job_id)}`
    } catch (e) { setErr(<ErrorNote e={e as Error} />) } finally { setBusy(false) }
  }

  if (!pages && !err) return <p className="text-muted">Reading the text of each page…</p>
  return (
    <div className="space-y-3">
      {pages && <p className="text-[12px] text-muted">{pages.length} pages · {pages.filter((p) => p.text).length} with selectable text</p>}
      {scanned && <p role="alert" className="rounded border border-red-300 bg-red-50 px-2 py-1 text-red-900">No selectable text — this PDF looks scanned. Upload a text-based PDF.</p>}
      {pages && !scanned && (
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-[12px] text-muted">Document type
            <select className={field} value={kind} onChange={(e) => setKind(e.target.value as 'fca' | 'minutes')}>
              <option value="fca">Condition report</option><option value="minutes">Minutes</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[12px] text-muted">Building{kind === 'fca' ? ' (required)' : ''}
            <select className={field} value={building} onChange={(e) => setBuilding(e.target.value)} required={kind === 'fca'}>
              <option value="">{kind === 'fca' ? 'Choose a building…' : 'None / several'}</option>
              {buildings.data?.map((b) => <option key={b.building_id} value={b.building_id}>{b.building_id} · {b.name}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[12px] text-muted">Document date
            <input type="date" className={field} value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <ProvPick v={prov} set={setProv} />
          <button disabled={busy} onClick={submit} className="h-8 rounded bg-accent px-4 font-medium text-white hover:bg-blue-700 disabled:opacity-50">
            {busy ? 'Uploading…' : 'Upload and extract'}
          </button>
        </div>
      )}
      {pages && !scanned && <p className="text-[11px] text-muted">Grok extracts findings with an exact quote and page. Each one lands as “needs review”; quotes that are not on the page are dropped.</p>}
      {err && (typeof err === 'string' ? <p role="alert" className="rounded border border-red-300 bg-red-50 px-2 py-1 text-red-900">{err}</p> : err)}
    </div>
  )
}

const steps = ['Choose type', 'Upload', 'Map fields', 'Review']

function CsvWizard({ file, onDone }: { file: File; onDone: () => void }) {
  const targets = useApi<ImportTarget[]>('/api/import/targets')
  const buildings = useApi<BuildingRow[]>('/api/buildings')
  const [csv, setCsv] = useState<string[][] | null>(null)
  const [step, setStep] = useState(0)
  const [target, setTarget] = useState('')
  const [map, setMap] = useState<Record<string, string>>({})
  const [focus, setFocus] = useState('')
  const [prov, setProv] = useState<Provenance>('SIMULATED')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<Error | null>(null)
  const [done, setDone] = useState<{ job: ImportJob; run: ActionRun } | null>(null)

  useEffect(() => { file.text().then((t) => setCsv(parseCsv(t)), (e) => setErr(e)) }, [file])

  const [headers = [], ...body] = csv ?? []
  const tgt = targets.data?.find((t) => t.target === target)
  const cols = tgt?.columns ?? []
  const pick = (t: string) => {
    setTarget(t)
    setMap(autoMap(headers, targets.data?.find((x) => x.target === t)?.columns.map((c) => c.name) ?? []))
    setFocus(headers[0] ?? '')
    setStep(2)
  }
  const missing = cols.filter((c) => c.required && !Object.values(map).includes(c.name))
  const ids = new Set(buildings.data?.map((b) => b.building_id))
  const rows = body.map((r) => Object.fromEntries(headers.flatMap((h, i) => (map[h] ? [[map[h], r[i] ?? '']] : []))))
  const errs = rows.map((r) => rowErrors(cols, r, ids))
  const invalid = errs.filter((e) => e.length).length

  const propose = async () => {
    setBusy(true); setErr(null)
    try { setDone(await api('/api/import/dataset', { target, filename: file.name, provenance: prov, rows })) }
    catch (e) { setErr(e as Error) } finally { setBusy(false) }
  }

  if (!csv) return err ? <ErrorNote e={err} /> : <p className="text-muted">Reading the file…</p>
  if (!body.length) return <p role="alert" className="rounded border border-red-300 bg-red-50 px-2 py-1 text-red-900">This CSV has a header row but no data rows.</p>
  if (done) return (
    <div className="space-y-2">
      <p className="rounded border border-emerald-300 bg-emerald-50 px-2 py-1.5 text-emerald-900">
        Proposed as run #{done.run.run_id}: {done.job.stats?.valid ?? '?'} valid rows, {done.job.stats?.invalid ?? 0} with errors. A data steward or facilities director other than you approves it in{' '}
        <a className="underline" href="#/approvals">Approvals</a>.
      </p>
      <div className="flex gap-3">
        <a className="text-accent hover:underline" href={`#/import/${encodeURIComponent(done.job.job_id)}`}>See the staged rows</a>
        <button className="text-muted hover:text-ink" onClick={onDone}>Close</button>
      </div>
    </div>
  )
  const stepState = (i: number) => (i === 1 || i < step ? 'done' : i === step ? 'now' : 'todo')
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-[160px_minmax(0,1fr)]">
      <ol className="space-y-2">
        {steps.map((l, i) => (
          <li key={l} className={`flex items-center gap-2 text-[12px] ${stepState(i) === 'now' ? 'font-semibold text-ink' : 'text-muted'}`} aria-current={stepState(i) === 'now' ? 'step' : undefined}>
            <span className={`inline-flex h-5 w-5 items-center justify-center rounded-full border text-[10px] ${stepState(i) === 'done' ? 'border-emerald-600 bg-emerald-600 text-white' : stepState(i) === 'now' ? 'border-accent text-accent' : 'border-line'}`}>
              {stepState(i) === 'done' ? <Icon n="check" className="h-3 w-3" /> : i + 1}
            </span>{l}
          </li>
        ))}
      </ol>

      <div className="min-w-0 space-y-3">
        <p className="text-[12px] text-muted">{body.length} rows · {headers.length} columns</p>
        {step === 0 && (
          <Load q={targets}>
            {(ts) => (
              <div className="flex flex-wrap gap-2">
                {ts.map((t) => (
                  <button key={t.target} onClick={() => pick(t.target)} className="rounded-md border border-line bg-white px-4 py-3 text-left hover:border-accent">
                    <span className="block font-semibold">{t.label}</span>
                    <span className="block text-[11px] text-muted">{t.columns.length} fields · {t.columns.filter((c) => c.required).map((c) => c.name).join(', ')} required</span>
                  </button>
                ))}
              </div>
            )}
          </Load>
        )}

        {step === 2 && (
          <>
            <p className="rounded border border-blue-200 bg-blue-50 px-2 py-1.5 text-[12px]">
              Automatically mapped {Object.values(map).filter(Boolean).length} of {headers.length} columns. Review and adjust as needed.
            </p>
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_260px]">
              <table className="dense">
                <thead><tr><th>CSV column</th><th>Imports as</th><th>Example</th></tr></thead>
                <tbody>
                  {headers.map((h, i) => (
                    <tr key={h} onClick={() => setFocus(h)} className={focus === h ? 'bg-blue-50/60' : ''}>
                      <td className="font-medium">{h}</td>
                      <td>
                        <span className="inline-flex items-center gap-1">
                          <select aria-label={`Field for ${h}`} className={field} value={map[h] ?? ''} onFocus={() => setFocus(h)} onChange={(e) => setMap({ ...map, [h]: e.target.value })}>
                            <option value="">Do not import</option>
                            {cols.map((c) => (
                              <option key={c.name} value={c.name} disabled={Object.entries(map).some(([k, v]) => k !== h && v === c.name)}>
                                {c.label ?? c.name}{c.required ? ' *' : ''}
                              </option>
                            ))}
                          </select>
                          {map[h] && <button aria-label={`Clear ${h}`} onClick={() => setMap({ ...map, [h]: '' })} className="px-1 text-muted hover:text-ink"><Icon n="x" /></button>}
                        </span>
                      </td>
                      <td className="max-w-[240px] truncate text-muted">{body[0]?.[i]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <aside className="self-start rounded-md border border-line bg-slate-50 p-2">
                <p className="mb-1 text-[11px] font-semibold uppercase text-muted">Preview · {focus}</p>
                <ul className="space-y-0.5 text-[12px]">
                  {body.slice(0, 8).map((r, k) => <li key={k} className="truncate">{r[headers.indexOf(focus)] || <span className="text-muted">empty</span>}</li>)}
                </ul>
              </aside>
            </div>
            {missing.length > 0 && <p className="text-[12px] text-red-800">Map the required fields first: {missing.map((c) => c.name).join(', ')}.</p>}
            <div className="flex gap-3">
              <button onClick={() => setStep(0)} className="text-muted hover:text-ink">Back</button>
              <button disabled={missing.length > 0} onClick={() => setStep(3)} className="h-8 rounded bg-accent px-4 font-medium text-white hover:bg-blue-700 disabled:opacity-50">Review</button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <p className="font-medium">{rows.length - invalid} rows ready{invalid > 0 && <span className="text-red-800"> · {invalid} with errors (won’t be imported)</span>}</p>
            <div className="overflow-auto rounded-md border border-line">
              <table className="dense">
                <thead><tr><th>Row</th>{cols.filter((c) => Object.values(map).includes(c.name)).map((c) => <th key={c.name}>{c.label ?? c.name}</th>)}<th>Errors</th></tr></thead>
                <tbody>
                  {rows.slice(0, 20).map((r, k) => (
                    <tr key={k} className={errs[k].length ? 'bg-red-50' : ''}>
                      <td className="tabular-nums text-muted">{k + 1}</td>
                      {cols.filter((c) => Object.values(map).includes(c.name)).map((c) => <td key={c.name}>{r[c.name]}</td>)}
                      <td className="text-[12px] text-red-800">{errs[k].join('; ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {rows.length > 20 && <p className="text-[11px] text-muted">Showing the first 20 of {rows.length} rows.</p>}
            <div className="flex flex-wrap items-end gap-3">
              <ProvPick v={prov} set={setProv} />
              <button onClick={() => setStep(2)} className="h-8 text-muted hover:text-ink">Back</button>
              <button disabled={busy || rows.length === invalid} onClick={propose} className="h-8 rounded bg-accent px-4 font-medium text-white hover:bg-blue-700 disabled:opacity-50">
                {busy ? 'Proposing…' : 'Propose import'}
              </button>
              <span className="text-[11px] text-muted">Nothing is written yet: a second person (data steward or facilities director) approves the import.</span>
            </div>
            {err && <ErrorNote e={err} />}
          </>
        )}
      </div>
    </div>
  )
}

function Panel({ title, onCancel, children }: { title: ReactNode; onCancel: () => void; children: ReactNode }) {
  return (
    <section className="rounded-md border border-line bg-white">
      <header className="flex items-center gap-2 border-b border-line px-3 py-2">
        <Icon n="file" /><h2 className="text-[13px] font-semibold">{title}</h2>
        <button onClick={onCancel} className="ml-auto text-[12px] text-muted hover:text-ink">Cancel</button>
      </header>
      <div className="p-3">{children}</div>
    </section>
  )
}

function JobDetail({ id }: { id: string }) {
  const q = useApi<ImportJobDetail>(`/api/import/jobs/${encodeURIComponent(id)}`)
  usePoll(q.data?.job.status === 'extracting', q.reload)
  return (
    <div className="space-y-3">
      <a href="#/import" className="text-[12px] text-accent hover:underline">‹ All imports</a>
      <Load q={q}>{(d) => <JobBody d={d} reload={q.reload} />}</Load>
    </div>
  )
}

function JobBody({ d, reload }: { d: ImportJobDetail; reload: () => void }) {
  const { job: j, conflicts, rows } = d
  const dropped = j.stats?.dropped ?? 0
  return (
    <>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="text-[20px] font-semibold">{j.filename}</h1>
        <Prov p={j.provenance} />
        <Status s={j.status} />
        <span className="text-[12px] text-muted">by <ActorName id={j.user_id} /> · <When at={j.created_at} /></span>
        {j.status !== 'applied' && (
          <button onClick={() => undo(j, () => { location.hash = '#/import' })} className="ml-auto text-[12px] text-red-700 hover:underline">Undo this import</button>
        )}
      </div>
      {j.status === 'extracting' && <p className="rounded border border-amber-300 bg-amber-50 px-2 py-1 text-amber-900">Grok is reading the document. This page refreshes every 3 seconds.</p>}
      {j.error && <p role="alert" className="rounded border border-red-300 bg-red-50 px-2 py-1 text-red-900">{j.error}</p>}
      {statsLine(j) && <p className="text-[12px] text-muted">{statsLine(j)}</p>}
      {dropped > 0 && (
        <p className="rounded border border-amber-300 bg-amber-50 px-2 py-1 text-amber-900">{dropped} item{dropped === 1 ? '' : 's'} dropped: quote not found on the page.</p>
      )}
      {conflicts.length > 0 && (
        <p className="flex items-center gap-2 rounded border border-red-200 bg-red-50/70 px-2 py-1.5">
          <Icon n="alert" className="h-3.5 w-3.5 text-red-700" />
          {conflicts.length} new conflict{conflicts.length === 1 ? '' : 's'} with the systems table
          {(j.building_id ?? conflicts[0]?.building_id) && <a className="text-accent hover:underline" href={`#/b/${j.building_id ?? conflicts[0].building_id}`}>Open {j.building_id ?? conflicts[0].building_id}</a>}
        </p>
      )}
      {j.kind === 'document' ? <Findings d={d} reload={reload} /> : <Rows rows={rows} job={j} />}
    </>
  )
}

function Findings({ d, reload }: { d: ImportJobDetail; reload: () => void }) {
  const open = useContext(CiteCtx)
  const [msg, setMsg] = useState<Record<string, ReactNode>>({})
  if (d.job.status !== 'done') return null
  if (!d.findings.length) return <p className="text-muted">No findings were extracted from this document.</p>
  const propose = async (fid: string, ev?: string) => {
    try {
      const run = await api<ActionRun>('/api/actions', {
        action_type: 'AcceptFinding', object_type: 'finding', object_id: fid, params: { finding_id: fid }, evidence_ids: ev ? [ev] : [],
        rationale: `Reviewed the extracted finding against its quote in ${d.job.filename}.`,
      })
      setMsg((m) => ({ ...m, [fid]: <>Proposed as run #{run.run_id}. <a className="text-accent underline" href="#/approvals">Approvals</a></> }))
      reload()
    } catch (e) { setMsg((m) => ({ ...m, [fid]: <ErrorNote e={e as Error} /> })) }
  }
  return (
    <table className="dense rounded-md border border-line bg-white">
      <thead><tr><th>System</th><th>Condition</th><th>Installed</th><th>Repair cost</th><th>Source quote</th><th>Status</th><th /></tr></thead>
      <tbody>
        {d.findings.map((f) => {
          const ev = f.evidence?.type === 'doc' ? f.evidence : null
          return (
            <tr key={f.finding_id}>
              <td className="font-medium">{f.system ?? f.kind}</td>
              <td><Cond c={f.condition} /></td>
              <td className="tabular-nums">{f.install_year ?? '—'}</td>
              <td className="tabular-nums">{money(f.repair_cost_usd) ?? '—'}</td>
              <td className="max-w-[420px]">
                {ev ? (
                  <button onClick={() => open(ev)} className="text-left hover:underline" title="Open the PDF at this quote">
                    <mark>“{ev.quote}”</mark> <span className="text-[11px] text-accent">p.{ev.page}</span>
                  </button>
                ) : <span className="text-muted">{f.summary ?? f.deficiency}</span>}
              </td>
              <td className="text-[12px]">{f.status.replace('_', ' ')}</td>
              <td className="text-right">
                {msg[f.finding_id] ?? (f.status === 'needs_review' && (
                  <button onClick={() => propose(f.finding_id, ev?.evidence_id)} className="h-7 whitespace-nowrap rounded border border-accent bg-white px-2 text-accent hover:bg-blue-50">Propose accept</button>
                ))}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

function Rows({ rows, job }: { rows: ImportJobDetail['rows']; job: ImportJob }) {
  const meta = useContext(MetaCtx)
  const roles = meta.action_types.find((t) => t.action_type === 'ImportDataset')?.approver_roles ?? 'data_steward,facilities_director'
  const who = meta.actors.filter((a) => roles.split(',').includes(a.role) && a.actor_id !== job.user_id).map((a) => a.display_name)
  const parse = (s: string | null) => { try { return s ? JSON.parse(s) : null } catch { return null } }
  const cols = [...new Set(rows.flatMap((r) => Object.keys(parse(r.data_json) ?? {})))]
  return (
    <div className="space-y-2">
      {job.status === 'proposed' && (
        <p className="rounded border border-line bg-slate-50 px-2 py-1.5 text-[12px]">
          Proposed as run #{job.run_id}. {who.length ? `${who.join(' or ')} must approve it` : 'A different data steward or facilities director must approve it'} in{' '}
          <a className="text-accent underline" href="#/approvals">Approvals</a>. Only valid rows are imported.
        </p>
      )}
      <div className="overflow-auto rounded-md border border-line bg-white">
        <table className="dense">
          <thead><tr><th>Row</th>{cols.map((c) => <th key={c}>{c.replaceAll('_', ' ')}</th>)}<th>Errors</th></tr></thead>
          <tbody>
            {rows.map((r) => {
              const data = parse(r.data_json) ?? {}
              const errs: string[] = parse(r.errors_json) ?? []
              return (
                <tr key={r.row_no} className={errs.length ? 'bg-red-50' : ''}>
                  <td className="tabular-nums text-muted">{r.row_no}</td>
                  {cols.map((c) => <td key={c}>{String(data[c] ?? '')}</td>)}
                  <td className="text-[12px] text-red-800">{errs.join('; ')}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
