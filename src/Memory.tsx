// What the desk remembers: active memories, their history (superseded / forgotten) and the memory_event log.
import { useEffect, useState } from 'react'
import { ApiError, actorId, api, useApi, type Provenance } from './api'
import { ErrorNote, Icon, Prov, When } from './ui'

type Kind = 'preference' | 'fact' | 'decision' | 'open_question'
interface MemoryRow {
  memory_id: string; user_id: string; building_id: string | null; kind: Kind; text: string; provenance: Provenance
  source_type: 'conversation' | 'action' | 'user'; source_ref: string | null; status: 'active' | 'superseded' | 'forgotten'
  superseded_by: string | null; invalid_at: string | null; created_at: string; updated_at: string
}
interface MemEvent { event_id: number; memory_id: string; op: string; actor: string; model: string | null; detail: string | null; at: string }

const kinds: [Kind | 'all', string][] = [['all', 'All'], ['preference', 'Preferences'], ['decision', 'Decisions'], ['fact', 'Facts'], ['open_question', 'Open questions']]
const kindLabel: Record<Kind, string> = { preference: 'Preference', decision: 'Decision', fact: 'Fact', open_question: 'Open question' }
const opWord: Record<string, string> = { ADD: 'remembered', UPDATE: 'updated', DELETE: 'superseded', NOOP: 'kept', FORGET: 'forgot', RECALL: 'recalled' }

async function forget(id: string) {
  const res = await fetch(`/api/memory/${encodeURIComponent(id)}`, { method: 'DELETE', headers: { 'X-Demo-User': actorId() } })
  if (!res.ok) throw new ApiError(res.status, ((await res.json().catch(() => ({}))) as { error?: string }).error || res.statusText)
}

export default function Memory({ focus }: { focus?: string }) {
  const q = useApi<{ memories: MemoryRow[] } | MemoryRow[]>('/api/memory')
  const all = (Array.isArray(q.data) ? q.data : q.data?.memories) ?? []
  const [tab, setTab] = useState<'active' | 'history' | 'log'>('active')
  const [kind, setKind] = useState<Kind | 'all'>('all')
  const [confirm, setConfirm] = useState<MemoryRow | null>(null)
  const [err, setErr] = useState<Error | null>(null)
  const [busy, setBusy] = useState(false)

  // a memory chip in Ask links here: show its tab and scroll to it
  useEffect(() => {
    const m = all.find((x) => x.memory_id === focus)
    if (!m) return
    setTab(m.status === 'active' ? 'active' : 'history')
    setTimeout(() => document.getElementById(`mem-${m.memory_id}`)?.scrollIntoView({ block: 'center' }), 0)
  }, [focus, q.data])

  const shown = all.filter((m) => (tab === 'active' ? m.status === 'active' : m.status !== 'active') && (kind === 'all' || m.kind === kind))
  const byId = new Map(all.map((m) => [m.memory_id, m]))

  const doForget = async () => {
    if (!confirm) return
    setBusy(true); setErr(null)
    try { await forget(confirm.memory_id); setConfirm(null); q.reload() }
    catch (e) { setErr(e as Error) }
    finally { setBusy(false) }
  }

  const tabBtn = (t: typeof tab, label: string, n?: number) => (
    <button onClick={() => setTab(t)} className={`-mb-px border-b-2 px-3 py-1.5 ${tab === t ? 'border-accent font-medium text-ink' : 'border-transparent text-muted hover:text-ink'}`}>
      {label}{n != null && <span className="ml-1 text-[11px] text-muted">{n}</span>}
    </button>
  )

  return (
    <div className="mx-auto max-w-[900px] space-y-4">
      <div>
        <h1 className="text-[20px] font-semibold tracking-tight">Review what the desk remembers and where each memory came from</h1>
        <p className="mt-1 text-muted">Memories are context, not evidence: when they disagree with a document or table, the desk goes with the source. You see your own memories plus decisions shared with the whole desk.</p>
      </div>

      <div className="flex border-b border-line">
        {tabBtn('active', 'Remembered', all.filter((m) => m.status === 'active').length)}
        {tabBtn('history', 'History', all.filter((m) => m.status !== 'active').length)}
        {tabBtn('log', 'Log')}
      </div>

      {q.error ? <ErrorNote e={q.error} /> : !q.data ? <p className="text-muted">Loading…</p> : tab === 'log' ? <Log mems={all} /> : (
        <>
          <div className="flex flex-wrap gap-1">
            {kinds.map(([k, label]) => (
              <button key={k} onClick={() => setKind(k)} className={`rounded-full border px-2.5 leading-6 ${kind === k ? 'border-accent bg-blue-50 text-accent' : 'border-line bg-white text-muted hover:text-ink'}`}>{label}</button>
            ))}
          </div>
          {all.length === 0 ? (
            <p className="rounded-md border border-dashed border-line bg-white p-6 text-center text-muted">The desk hasn't remembered anything yet. Tell it a priority in Ask the desk.</p>
          ) : shown.length === 0 ? (
            <p className="text-muted">{tab === 'active' ? 'Nothing remembered' : 'No superseded or forgotten memories'}{kind === 'all' ? '' : ' of this kind'}.</p>
          ) : (
            <ul className="divide-y divide-line rounded-md border border-line bg-white">
              {shown.map((m) => (
                <li key={m.memory_id} id={`mem-${m.memory_id}`} className={`flex items-start gap-3 p-3 ${m.memory_id === focus ? 'bg-violet-50/60' : ''}`}>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className={m.status === 'active' ? '' : 'text-muted line-through decoration-slate-300'}>{m.text}</p>
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-muted">
                      <span className="rounded border border-violet-300 bg-violet-50 px-1 text-[11px] text-ai">{kindLabel[m.kind] ?? m.kind}</span>
                      <Prov p={m.provenance} />
                      {m.building_id && <a href={`#/b/${m.building_id}`} className="font-mono text-[11px] text-accent hover:underline">{m.building_id}</a>}
                      {m.user_id === 'org' && <span>shared with the desk</span>}
                      <span>{m.source_type === 'action' ? <a href="#/audit" className="text-accent hover:underline">from approved run #{m.source_ref}</a> : m.source_type === 'user' ? 'added by a person' : 'from a conversation'}</span>
                      <When at={m.created_at} />
                    </p>
                    {m.status === 'superseded' && (
                      <p className="text-[12px] text-muted">Superseded <When at={m.invalid_at} /> by a newer memory{m.superseded_by && byId.get(m.superseded_by) ? <>: “{byId.get(m.superseded_by)!.text}”</> : '.'}</p>
                    )}
                    {m.status === 'forgotten' && <p className="text-[12px] text-muted">Forgotten by a person <When at={m.invalid_at ?? m.updated_at} />; the desk no longer recalls it.</p>}
                  </div>
                  {m.status === 'active' && (
                    <button onClick={() => { setErr(null); setConfirm(m) }} aria-label="Forget this memory" className="inline-flex h-7 items-center gap-1 rounded border border-line px-2 text-[12px] text-muted hover:border-red-300 hover:text-red-700">
                      <Icon n="trash" className="h-3 w-3" />Forget
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {confirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30" onClick={() => !busy && setConfirm(null)}>
          <div role="alertdialog" aria-modal aria-labelledby="forget-title" onClick={(e) => e.stopPropagation()} className="w-[min(420px,90vw)] space-y-3 rounded-md border border-line bg-white p-4 shadow-2xl">
            <h2 id="forget-title" className="text-[15px] font-semibold">Forget this memory?</h2>
            <p className="rounded border border-line bg-slate-50 p-2">{confirm.text}</p>
            <p className="text-muted">The desk will stop recalling it. This cannot be undone; the record stays in History and the Log.</p>
            {err && <ErrorNote e={err} />}
            <div className="flex justify-end gap-2">
              <button disabled={busy} onClick={() => setConfirm(null)} className="h-8 rounded border border-line px-3">Cancel</button>
              <button disabled={busy} onClick={doForget} className="h-8 rounded bg-red-700 px-3 font-medium text-white hover:bg-red-800 disabled:opacity-50">Forget</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/** memory_event rows for every memory, newest first. */
function Log({ mems }: { mems: MemoryRow[] }) {
  const [events, setEvents] = useState<MemEvent[] | null>(null)
  const [err, setErr] = useState<Error | null>(null)
  useEffect(() => {
    // shortcut: one request per memory, capped at 40; add a /api/memory/events route if the list grows past that
    Promise.all(mems.slice(0, 40).map((m) => api<MemEvent[] | { events: MemEvent[] }>(`/api/memory/${encodeURIComponent(m.memory_id)}/events`)))
      .then((rs) => setEvents(rs.flatMap((r) => (Array.isArray(r) ? r : r.events ?? [])).sort((a, b) => b.at.localeCompare(a.at) || b.event_id - a.event_id)), setErr)
  }, [mems.map((m) => m.memory_id).join()]) // ids, not the array: a new [] each render must not refetch
  if (err) return <ErrorNote e={err} />
  if (!events) return <p className="text-muted">Loading…</p>
  if (!events.length) return <p className="text-muted">No memory events yet.</p>
  const text = new Map(mems.map((m) => [m.memory_id, m.text]))
  return (
    <ol className="divide-y divide-line rounded-md border border-line bg-white">
      {events.map((e) => (
        <li key={e.event_id} className="flex items-baseline gap-2 px-3 py-2 text-[12px]">
          <span className="min-w-0 flex-1">
            <span className={`font-medium ${e.actor === 'agent' ? 'text-ai' : ''}`}>{e.actor === 'agent' ? 'Desk AI' : e.actor}</span> {opWord[e.op] ?? e.op.toLowerCase()} “{text.get(e.memory_id) ?? e.memory_id}”
            {e.model && <span className="text-ai"> · {e.model}</span>}
            {e.detail && <span className="block text-muted">{e.detail}</span>}
          </span>
          <When at={e.at} />
        </li>
      ))}
    </ol>
  )
}
