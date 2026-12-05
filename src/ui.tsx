// Small shared pieces: provenance badges, condition chips, citation chips, run cards, load states.
import { createContext, useContext, useState, type ReactNode } from 'react'
import { ApiError, actorId, decide, type ActionRun, type Citation, type Meta, type Provenance, type RowCitation } from './api'
import type { Cite } from './Pdf'

export const MetaCtx = createContext<Meta>({ actors: [], action_types: [], property_defs: [] })
export const CiteCtx = createContext<(c: Cite) => void>(() => {})

// shortcut: properties missing from property_def fall back to SIMULATED for *_sim columns, else DERIVED; data package should define them all.
export function useProv() {
  const meta = useContext(MetaCtx)
  return (objectType: string, prop: string): Provenance =>
    meta.property_defs.find((d) => d.object_type === objectType && d.property === prop)?.provenance ??
    (prop.endsWith('_sim') ? 'SIMULATED' : 'DERIVED')
}

const provStyle: Record<Provenance, string> = {
  PUBLIC: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  DERIVED: 'bg-slate-100 text-blue-800 border-slate-300',
  SIMULATED: 'bg-amber-50 text-amber-800 border-amber-400',
}
const provTitle: Record<Provenance, string> = {
  PUBLIC: 'From a public source (Analyze Boston, DESE, MSBA, BPS PDFs)',
  DERIVED: 'Computed by the desk from public or simulated data',
  SIMULATED: 'Simulated for this demo — not a real BPS record',
}
export const Prov = ({ p }: { p?: Provenance | null }) =>
  p ? (
    <span title={provTitle[p]} className={`inline-block rounded border px-1 text-[9px] font-semibold leading-[14px] tracking-wide align-middle ${provStyle[p]}`}>
      {p}
    </span>
  ) : null

/** A value with its provenance badge. */
export function V({ children, p }: { children: ReactNode; p?: Provenance | null }) {
  return (
    <span className="inline-flex items-center gap-1 tabular-nums">
      {children ?? <span className="text-muted">—</span>}
      <Prov p={p} />
    </span>
  )
}

const condColor = ['#8A93A0', '#1C8C5E', '#4E9A57', '#D9822B', '#C23030', '#7A1F1F']
const condLabel = ['Unknown', 'Excellent', 'Good', 'Fair', 'Poor', 'Critical']
export function Cond({ c }: { c: number | null | undefined }) {
  const i = c && c >= 1 && c <= 5 ? c : 0
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: condColor[i] }} />
      <span className="tabular-nums">{i || '—'}</span>
      <span className="text-muted">{condLabel[i]}</span>
    </span>
  )
}

export function CiteChip({ c }: { c: Citation }) {
  const open = useContext(CiteCtx)
  if (c.type === 'doc')
    return (
      <button
        onClick={() => open(c)}
        title={`“${c.quote}”`}
        className="inline-flex items-center gap-1 rounded border border-accent/40 bg-blue-50 px-1.5 text-[11px] leading-5 text-accent hover:bg-blue-100"
      >
        <span aria-hidden>¶</span>
        {c.doc_id} p.{c.page}
      </button>
    )
  return (
    <button onClick={() => flashRow(c)} title={`Show ${c.table} ${c.pk} on this page`} className="inline-flex items-center gap-1 rounded border border-line bg-white px-1.5 text-[11px] leading-5 text-muted hover:border-accent">
      <span className="font-mono">{c.table}.{c.column}</span> = <span className="text-ink">{String(c.value ?? '—')}</span>
      <Prov p={c.provenance} />
    </button>
  )
}

/** Row ids the building page puts on table rows so a row citation can find them. */
export const rowId = (table: string, pk: string) => `cite-row:${table}:${pk}`

/** Scroll to the cited row and highlight it briefly; no-op when that row is not on screen. */
function flashRow(c: RowCitation) {
  const el = document.getElementById(rowId(c.table, c.pk))
  if (!el) return
  el.scrollIntoView({ block: 'center', behavior: 'smooth' })
  el.classList.add('row-flash')
  setTimeout(() => el.classList.remove('row-flash'), 1800)
}

export const Cites = ({ cs }: { cs?: Citation[] | null }) =>
  cs?.length ? <span className="inline-flex flex-wrap gap-1">{cs.map((c, i) => <CiteChip key={i} c={c} />)}</span> : null

export function Card({ title, right, children, className = '', id }: { title?: ReactNode; right?: ReactNode; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`rounded-md border border-line bg-white ${className}`}>
      {title && (
        <header className="flex items-center justify-between gap-2 border-b border-line px-3 py-2">
          <h2 className="text-[13px] font-semibold text-ink">{title}</h2>
          {right}
        </header>
      )}
      <div className="p-3">{children}</div>
    </section>
  )
}

export function Load<T>({ q, empty, children }: { q: { data?: T; error?: Error; loading: boolean }; empty?: (d: T) => boolean; children: (d: T) => ReactNode }) {
  if (q.error) return <ErrorNote e={q.error} />
  if (q.data === undefined) return <p className="text-muted">Loading…</p>
  if (empty?.(q.data)) return <p className="text-muted">Nothing here yet.</p>
  return <>{children(q.data)}</>
}

export function ErrorNote({ e }: { e: Error }) {
  const s = e instanceof ApiError ? e.status : 0
  const msg = s === 501 ? 'This part of the desk is not live yet (the API returned 501). Refresh in a few minutes.' : s === 404 ? `Not found: ${e.message}` : e.message
  return <p className="rounded border border-amber-300 bg-amber-50 px-2 py-1 text-amber-900">{msg}</p>
}

export const money = (n: number | null | undefined) =>
  n == null ? null : Math.abs(n) >= 1e6 ? `$${(n / 1e6).toFixed(1)}M` : Math.abs(n) >= 1e3 ? `$${Math.round(n / 1e3)}k` : `$${Math.round(n)}`
export const num = (n: number | null | undefined) => (n == null ? null : n.toLocaleString())

export function ActorName({ id }: { id: string | null }) {
  const meta = useContext(MetaCtx)
  if (!id) return null
  const a = meta.actors.find((x) => x.actor_id === id)
  if (a?.kind === 'software' || id === 'agent')
    return <span className="font-medium text-ai">{a?.display_name ?? 'Desk AI (Grok)'}</span>
  return <span className="font-medium">{a?.display_name ?? id}</span>
}

const statusStyle: Record<string, string> = {
  proposed: 'bg-blue-50 text-accent border-accent/40',
  applied: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  approved: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  rejected: 'bg-slate-100 text-slate-600 border-slate-300',
  draft: 'bg-violet-50 text-ai border-violet-300',
  eligible: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  not_eligible: 'bg-red-50 text-red-800 border-red-300',
  needs_human: 'bg-amber-50 text-amber-900 border-amber-400',
}
export const Pill = ({ s }: { s: string }) => (
  <span className={`inline-block rounded border px-1.5 text-[11px] leading-5 ${statusStyle[s] ?? 'border-line'}`}>{s.replace('_', ' ')}</span>
)

/** Plain-language reason for a 403 on decide. */
function guidance(run: ActionRun, roles: string | undefined) {
  const me = actorId()
  if (me === run.proposed_by || me === run.proposed_on_behalf_of)
    return 'You proposed this — a different person must approve. Switch persona (top right) to someone else.'
  return `Your role can't approve this.${roles ? ` Approvers: ${roles.replaceAll('_', ' ').replaceAll(',', ', ')}.` : ''}`
}

/** Approve / Reject for one proposed run; shows 403s as guidance. */
export function DecideBar({ run, onDone }: { run: ActionRun; onDone: () => void }) {
  const meta = useContext(MetaCtx)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const roles = meta.action_types.find((t) => t.action_type === run.action_type)?.approver_roles
  if (run.status !== 'proposed') return null
  const go = async (d: 'approve' | 'reject') => {
    if (d === 'reject' && !note.trim()) return setErr('Give a reason when rejecting.')
    setBusy(true); setErr(null)
    try { await decide(run.run_id, d, note || undefined); onDone() }
    catch (e) { setErr(e instanceof ApiError && e.status === 403 ? guidance(run, roles) : (e as Error).message) }
    finally { setBusy(false) }
  }
  return (
    <div className="mt-2 flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Decision note (required to reject)" aria-label="Decision note"
          className="h-7 flex-1 rounded border border-line px-2" />
        <button disabled={busy} onClick={() => go('approve')} className="h-7 rounded bg-accent px-3 font-medium text-white disabled:opacity-50">Approve</button>
        <button disabled={busy} onClick={() => go('reject')} className="h-7 rounded border border-line px-3 disabled:opacity-50">Reject</button>
      </div>
      {roles && <p className="text-[11px] text-muted">Can approve: {roles.replaceAll('_', ' ').replaceAll(',', ', ')}. Approving applies the change and writes the audit log.</p>}
      {err && <p className="rounded border border-amber-300 bg-amber-50 px-2 py-1 text-amber-900">{err}</p>}
    </div>
  )
}

export function RunCard({ run, onDone }: { run: ActionRun; onDone: () => void }) {
  const meta = useContext(MetaCtx)
  const label = meta.action_types.find((t) => t.action_type === run.action_type)?.label ?? run.action_type
  const ai = run.proposed_by === 'agent'
  return (
    <div className={`rounded-md border bg-white p-3 ${ai ? 'border-l-4 border-l-ai border-line' : 'border-line'}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[11px] text-muted">#{run.run_id}</span>
        <span className="font-semibold">{label}</span>
        <Pill s={run.status} />
        <a className="text-accent hover:underline" href={run.object_id.startsWith('BPS-') ? `#/b/${run.object_id.split(/[:/]/)[0]}` : undefined}>
          {run.object_type} {run.object_id}
        </a>
        <span className="ml-auto text-[11px] text-muted">{run.proposed_at}</span>
      </div>
      <p className="mt-1 text-[12px]">
        Proposed by <ActorName id={run.proposed_by} />
        {run.proposed_on_behalf_of && <> on behalf of <ActorName id={run.proposed_on_behalf_of} /></>}
        {run.model_id && <span className="text-ai"> · {run.model_id}</span>}
      </p>
      {run.rationale && <p className="mt-1 text-[13px]">{run.rationale}</p>}
      {Object.keys(run.params ?? {}).length > 0 && (
        <p className="mt-1 font-mono text-[11px] text-muted">{Object.entries(run.params).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(' · ')}</p>
      )}
      {run.check_results?.length > 0 && (
        <ul className="mt-2 space-y-0.5">
          {run.check_results.map((c, i) => (
            <li key={i} className="flex gap-2 text-[12px]">
              <span className={c.passed ? 'text-emerald-700' : 'text-red-700'}>{c.passed ? '✓' : '✗'}</span>
              <span className="font-medium">{c.check}</span>
              <span className="text-muted">{c.detail}</span>
            </li>
          ))}
        </ul>
      )}
      {run.evidence_ids?.length > 0 && (
        <p className="mt-1 flex flex-wrap gap-1 text-[11px]">
          Evidence: {run.evidence_ids.map((e) => <span key={e} className="rounded border border-line px-1 font-mono">{e}</span>)}
        </p>
      )}
      {run.decided_by && (
        <p className="mt-1 text-[12px]">
          {run.status === 'rejected' ? 'Rejected' : 'Approved'} by <ActorName id={run.decided_by} /> at {run.decided_at}
          {run.decision_note && <> — “{run.decision_note}”</>}
        </p>
      )}
      <DecideBar run={run} onDone={onDone} />
    </div>
  )
}

/** Model text: **bold** and [[table:pk:col]] citation markers rendered inline; everything else plain. */
export function Rich({ text }: { text: string }) {
  let n = 0
  return (
    <p className="whitespace-pre-wrap">
      {text.split(/(\*\*[^*]+\*\*|\[\[[^\]]+\]\])/).map((part, i) =>
        part.startsWith('**') && part.endsWith('**') ? <b key={i}>{part.slice(2, -2)}</b>
          : part.startsWith('[[') ? <sup key={i} title={part.slice(2, -2)} className="cursor-help text-accent">[{++n}]</sup>
          : part,
      )}
    </p>
  )
}
