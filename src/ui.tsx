// Small shared pieces: provenance badges, condition chips, citation chips, run cards, load states.
import { Fragment, createContext, useContext, useState, type ReactNode } from 'react'
import { ApiError, actorId, decide, type ActionRun, type Citation, type Meta, type Provenance, type RowCitation } from './api'
import type { Cite } from './Pdf'

export const MetaCtx = createContext<Meta>({ actors: [], action_types: [], property_defs: [] })
export const CiteCtx = createContext<(c: Cite) => void>(() => {})

// property_def only covers building and building_system; the other tables take the prefix of their input file
// (inputs/schools: SIMULATED_work_orders.csv, SIMULATED_cost_options.csv, SIMULATED_enrollment_projection.csv,
// PUBLIC_capital_plan_fy27.csv, PUBLIC_enrollment_history.csv, DERIVED_msba_project_list.csv).
const tableProv: Record<string, Provenance> = {
  work_order: 'SIMULATED', cost_option: 'SIMULATED', enrollment_projection: 'SIMULATED',
  capital_project: 'PUBLIC', enrollment: 'PUBLIC', msba_project: 'DERIVED',
}
export function useProv() {
  const meta = useContext(MetaCtx)
  return (objectType: string, prop: string): Provenance | undefined =>
    meta.property_defs.find((d) => d.object_type === objectType && d.property === prop)?.provenance ?? tableProv[objectType]
}

const provStyle: Record<Provenance, string> = {
  PUBLIC: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  DERIVED: 'bg-slate-100 text-slate-700 border-slate-300',
  SIMULATED: 'bg-amber-50 text-amber-900 border-amber-400',
}
const provTitle: Record<Provenance, string> = {
  PUBLIC: 'From a public source (Analyze Boston, DESE, MSBA, BPS PDFs)',
  DERIVED: 'Computed by the desk from public or simulated data',
  SIMULATED: 'Simulated by the hackathon organizers — not a real BPS record',
}
export const Prov = ({ p }: { p?: Provenance | null }) =>
  p ? (
    <span title={provTitle[p]} className={`inline-block rounded-sm border px-1 text-[9px] font-semibold leading-[14px] tracking-wide align-middle ${provStyle[p]}`}>
      {p}
    </span>
  ) : null

/** A value with its provenance badge. Missing values show a dash, never a guess. */
export function V({ children, p }: { children: ReactNode; p?: Provenance | null }) {
  return (
    <span className="inline-flex items-center gap-1 tabular-nums">
      {children ?? <span className="text-muted">—</span>}
      <Prov p={p} />
    </span>
  )
}

// Lucide icons (ISC), inlined so we don't add a dependency for five glyphs.
const icons = {
  file: <><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M16 13H8M16 17H8M10 9H8" /></>,
  check: <path d="M20 6 9 17l-5-5" />,
  x: <path d="M18 6 6 18M6 6l12 12" />,
  alert: <><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4M12 17h.01" /></>,
  help: <><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01" /></>,
  search: <><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></>,
  spark: <path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0l1.58 6.14a2 2 0 0 0 1.44 1.44l6.14 1.58a.5.5 0 0 1 0 .96l-6.14 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z" />,
  msg: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  plus: <path d="M5 12h14M12 5v14" />,
  trash: <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />,
  building: <><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" /><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2M10 6h4M10 10h4M10 14h4M10 18h4" /></>,
  bookmark: <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />,
}
export const Icon = ({ n, className = 'h-3.5 w-3.5' }: { n: keyof typeof icons; className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`inline-block shrink-0 ${className}`}>
    {icons[n]}
  </svg>
)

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
        title={`Open page ${c.page}: “${c.quote}”`}
        className="inline-flex items-center gap-1 rounded border border-accent/40 bg-blue-50 px-1.5 text-[11px] leading-5 text-accent hover:bg-blue-100"
      >
        <Icon n="file" className="h-3 w-3" />
        {c.doc_id} p.{c.page}
        {/* the agent's citations carry the document's provenance; the API's do not */}
        <Prov p={(c as { provenance?: Provenance }).provenance} />
      </button>
    )
  return (
    <button onClick={() => flashRow(c)} title={`Go to ${c.table} ${c.pk}`} className="inline-flex items-center gap-1 rounded border border-line bg-white px-1.5 text-[11px] leading-5 text-muted hover:border-accent">
      <span className="font-mono">{c.table}.{c.column}</span> = <span className="text-ink">{String(c.value ?? '—')}</span>
      <Prov p={c.provenance} />
    </button>
  )
}

/** Row ids the building page puts on table rows so a row citation can find them. */
export const rowId = (table: string, pk: string) => `cite-row:${table}:${pk}`

/** Where a row citation lives: the page to open and the anchors to try, most specific first. Pure (ui.test.ts). */
export function citeTarget(c: Pick<RowCitation, 'table' | 'pk'>): { route: string | null; ids: string[] } {
  const b = c.pk.match(/BPS-\d+[A-Z]?/)?.[0]
  const route = c.table === 'fact' ? '#/' : c.table === 'action_run' ? '#/approvals' : b ? `#/b/${b}` : null
  // facts have no row of their own on screen: fall back to the desk's key-number strip
  const fallback = c.table === 'fact' ? [rowId('fact', '*')] : b ? [rowId(c.table, b), rowId('building', b)] : []
  return { route, ids: [rowId(c.table, c.pk), ...fallback] }
}

/** Go to the page the cited row is on, open its section, scroll to it and highlight it briefly. */
export function flashRow(c: RowCitation) {
  const { route, ids } = citeTarget(c)
  if (route && (location.hash || '#/') !== route) location.hash = route
  const t0 = Date.now()
  const tick = () => {
    // the target page may still be loading after navigation: poll briefly for its anchor
    const el = ids.map((i) => document.getElementById(i)).find(Boolean)
    if (!el) { if (Date.now() - t0 < 4000) setTimeout(tick, 100); return }
    el.closest('details')?.setAttribute('open', '')
    el.scrollIntoView({ block: 'center', behavior: 'smooth' })
    el.classList.add('row-flash')
    setTimeout(() => el.classList.remove('row-flash'), 1800)
  }
  tick()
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

/** "12 min ago" for the API's UTC 'YYYY-MM-DD HH:MM:SS' timestamps; the exact time is in the tooltip. */
export function When({ at, className = '' }: { at: string | null; className?: string }) {
  if (!at) return null
  const t = Date.parse(/[TZ]/.test(at) ? at : `${at.replace(' ', 'T')}Z`)
  const s = (Date.now() - t) / 1000
  const rel = isNaN(t) ? at : s < 60 ? 'just now' : s < 3600 ? `${Math.floor(s / 60)} min ago` : s < 86400 ? `${Math.floor(s / 3600)} h ago` : `${Math.floor(s / 86400)} d ago`
  return <time dateTime={at} title={`${at} UTC`} className={`whitespace-nowrap text-[11px] text-muted ${className}`}>{rel}</time>
}

const useActor = (id: string | null) => useContext(MetaCtx).actors.find((x) => x.actor_id === id)

export function ActorName({ id }: { id: string | null }) {
  const a = useActor(id)
  if (!id) return null
  return <span className={`font-medium ${a?.kind === 'software' ? 'text-ai' : ''}`}>{a?.display_name ?? id}</span>
}

/** Initials in a circle; violet for software so AI is never mistaken for a person. */
export function Avatar({ id }: { id: string | null }) {
  const a = useActor(id)
  const name = a?.display_name ?? id ?? '?'
  const ai = a?.kind === 'software'
  return (
    <span aria-hidden className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${ai ? 'bg-violet-100 text-ai' : 'bg-slate-200 text-slate-700'}`}>
      {name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
    </span>
  )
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
  <span className={`inline-block whitespace-nowrap rounded border px-1.5 text-[11px] leading-5 ${statusStyle[s] ?? 'border-line'}`}>{s.replace('_', ' ')}</span>
)

const words = (roles: string) => roles.split(',').map((r) => r.trim().replaceAll('_', ' '))

/** Why the current persona cannot approve this run, or null if they can. Mirrors the API's 403 rules. */
function useBlocked(run: ActionRun): string | null {
  const meta = useContext(MetaCtx)
  const me = actorId()
  const roles = meta.action_types.find((t) => t.action_type === run.action_type)?.approver_roles
  if (!roles) return null
  const allowed = roles.split(',').map((r) => r.trim())
  const others = meta.actors
    .filter((a) => allowed.includes(a.role) && a.actor_id !== run.proposed_by && a.actor_id !== run.proposed_on_behalf_of)
    .map((a) => a.display_name)
  const switchTo = others.length ? ` Switch “Acting as” (top right) to ${others.join(' or ')}.` : ''
  if (me === run.proposed_by || me === run.proposed_on_behalf_of)
    return `You asked for this, so a different person must approve it (two-person rule).${switchTo}`
  const mine = meta.actors.find((a) => a.actor_id === me)?.role
  if (mine && !allowed.includes(mine)) return `Your role (${mine.replaceAll('_', ' ')}) can't approve this. Approvers: ${words(roles).join(', ')}.${switchTo}`
  return null
}

/** Approve (filled) / Reject (text, needs a reason) for one proposed run. A blocked persona sees why before and after clicking. */
export function DecideBar({ run, onDone }: { run: ActionRun; onDone: () => void }) {
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const blocked = useBlocked(run)
  if (run.status !== 'proposed') return null
  const go = async (d: 'approve' | 'reject') => {
    if (d === 'reject' && !note.trim()) return setErr('Write a reason before rejecting.')
    setBusy(true); setErr(null)
    try { await decide(run.run_id, d, note || undefined); onDone() }
    catch (e) { setErr(e instanceof ApiError && e.status === 403 ? `Refused by the server (403): ${e.message}` : (e as Error).message) }
    finally { setBusy(false) }
  }
  return (
    <div className="mt-3 space-y-2 border-t border-line pt-3">
      {blocked && (
        <p role="note" className="flex gap-2 rounded border border-amber-300 bg-amber-50 px-2 py-1.5 text-[12px] text-amber-900">
          <Icon n="alert" className="mt-0.5 h-3.5 w-3.5" /><span>{blocked}</span>
        </p>
      )}
      <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Decision note (required to reject)" aria-label="Decision note"
        className="h-8 w-full rounded border border-line px-2" />
      <div className="flex items-center gap-3">
        <button disabled={busy} onClick={() => go('approve')} className="h-8 rounded bg-accent px-4 font-medium text-white hover:bg-blue-700 disabled:opacity-50">Approve</button>
        <button disabled={busy} onClick={() => go('reject')} className="h-8 px-1 font-medium text-red-700 hover:underline disabled:opacity-50">Reject</button>
        <span className="text-[11px] text-muted">Approving applies the change and writes the audit log.</span>
      </div>
      {err && <p role="alert" className="rounded border border-red-300 bg-red-50 px-2 py-1 text-red-900">{err}</p>}
    </div>
  )
}

/** Proposed → decided → applied, with who, when and the model. */
export function RunActivity({ run }: { run: ActionRun }) {
  const steps: [string | null, ReactNode, string | null][] = [
    [run.proposed_by, <>proposed this{run.proposed_on_behalf_of && <> on behalf of <ActorName id={run.proposed_on_behalf_of} /></>}{run.model_id && <span className="text-ai"> · {run.model_id}</span>}</>, run.proposed_at],
  ]
  if (run.decided_by)
    steps.push([run.decided_by, <>{run.status === 'rejected' ? 'rejected' : 'approved'} it{run.decision_note && <> — “{run.decision_note}”</>}</>, run.decided_at])
  if (run.status === 'applied') steps.push([null, <>The change was applied and written to the audit log.</>, run.decided_at])
  return (
    <ol className="space-y-1.5">
      {steps.map(([who, what, at], i) => (
        <li key={i} className="flex items-center gap-2 text-[12px]">
          {who ? <Avatar id={who} /> : <span className="inline-flex h-6 w-6 items-center justify-center text-emerald-700"><Icon n="check" /></span>}
          <span className="min-w-0 flex-1">{who && <ActorName id={who} />} {what}</span>
          <When at={at} />
        </li>
      ))}
    </ol>
  )
}

const statusLine: Record<string, [string, string]> = {
  proposed: ['Awaiting a decision', 'text-red-700'],
  applied: ['Approved and applied', 'text-emerald-700'],
  approved: ['Approved', 'text-emerald-700'],
  rejected: ['Rejected', 'text-slate-600'],
}

export function RunCard({ run, onDone }: { run: ActionRun; onDone: () => void }) {
  const meta = useContext(MetaCtx)
  const type = meta.action_types.find((t) => t.action_type === run.action_type)
  const ai = useActor(run.proposed_by)?.kind === 'software'
  const building = typeof run.params?.building_id === 'string' ? run.params.building_id : run.object_id.startsWith('BPS-') ? run.object_id.split(/[:/]/)[0] : null
  const [status, tone] = statusLine[run.status] ?? [run.status, 'text-muted']
  return (
    <div className="rounded-md border border-line bg-white p-3">
      <div className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-[14px] font-semibold">{type?.label ?? run.action_type}</span>
        <span className="font-mono text-[11px] text-muted">run #{run.run_id}</span>
        <span className={`ml-auto text-[12px] font-semibold ${tone}`}>{status}</span>
      </div>
      <p className="text-[12px] text-muted">
        {run.object_type} <span className="font-mono">{run.object_id}</span>
        {building && <> · <a className="text-accent hover:underline" href={`#/b/${building}`}>{building}</a></>}
      </p>

      <div className={`mt-2 rounded border p-2 ${ai ? 'border-violet-200 bg-violet-50/40' : 'border-line bg-slate-50'}`}>
        <div className="flex items-center gap-2 text-[12px]">
          <Avatar id={run.proposed_by} />
          <span className="min-w-0 flex-1">
            Proposed by <ActorName id={run.proposed_by} />
            {run.proposed_on_behalf_of && <> on behalf of <ActorName id={run.proposed_on_behalf_of} /></>}
            {run.model_id && <span className="text-ai"> · {run.model_id}</span>}
          </span>
          <When at={run.proposed_at} />
        </div>
        {run.rationale && <p className="mt-1.5 text-[13px]">{run.rationale}</p>}
      </div>

      {Object.keys(run.params ?? {}).length > 0 && (
        <dl className="mt-2 grid grid-cols-[max-content_1fr] gap-x-3 gap-y-0.5 text-[12px]">
          {Object.entries(run.params).map(([k, v]) => (
            <Fragment key={k}><dt className="text-muted">{k.replaceAll('_', ' ')}</dt><dd className="font-mono">{typeof v === 'string' ? v : JSON.stringify(v)}</dd></Fragment>
          ))}
        </dl>
      )}

      {run.check_results?.length > 0 && (
        <ul className="mt-2 space-y-0.5">
          {run.check_results.map((c, i) => (
            <li key={i} className="flex items-center gap-1.5 text-[12px]">
              <span className={c.passed ? 'text-emerald-700' : 'text-red-700'}><Icon n={c.passed ? 'check' : 'x'} /></span>
              <span className="font-medium">{c.check}</span>
              <span className="text-muted">{c.detail}</span>
            </li>
          ))}
        </ul>
      )}
      {run.evidence_ids?.length > 0 && (
        <p className="mt-2 flex flex-wrap items-center gap-1 text-[11px]">
          <span className="text-muted">Evidence</span>
          {run.evidence_ids.map((e) => <span key={e} className="rounded border border-line px-1 font-mono">{e}</span>)}
        </p>
      )}

      <DecideBar run={run} onDone={onDone} />

      <div className="mt-3 border-t border-line pt-2">
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted">Activity</p>
        <RunActivity run={run} />
      </div>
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
