import { useContext, useEffect, useState, type ReactNode } from 'react'
import { api, useApi, type BuildingRow, type ChatReply, type Citation, type Provenance } from './api'
import { CiteCtx, ErrorNote, Icon, Prov, When, flashRow } from './ui'

// Contract additions from package A/M; optional so the panel works before they land.
type MemoryHit = { memory_id: string; text: string; kind: string; provenance: Provenance; building_id: string | null }
type Reply = ChatReply & { thread_id?: string; memories_used?: MemoryHit[] }
type Msg = { role: 'user'; content: string } | { role: 'assistant'; content: string; reply?: Reply; error?: Error; secs?: number }
type ThreadRow = { thread_id: string; title: string | null; building_id: string | null; updated_at: string }
// M's route returns citations/tool_calls parsed; the raw *_json columns are the fallback
type MessageRow = { role: 'user' | 'assistant'; content: string; citations?: Citation[]; tool_calls?: ChatReply['tool_calls']; citations_json?: string | null; tool_calls_json?: string | null; model: string | null }

const parse = <T,>(s: string | null, d: T): T => { try { return s ? JSON.parse(s) ?? d : d } catch { return d } }

/** Up to 4 starting points built from live /api/buildings rows, never from hardcoded values. */
function suggestions(all: BuildingRow[], scope?: BuildingRow) {
  const out: { title: string; sub: string; q: string }[] = []
  const label = (b: BuildingRow) => `${b.building_id} ${b.name ?? ''}`.trim()
  if (scope) {
    if (scope.conflict_count) out.push({ title: `What do the sources disagree on at ${scope.name ?? scope.building_id}?`, sub: `${scope.building_id} · ${scope.conflict_count} conflict${scope.conflict_count === 1 ? '' : 's'} flagged`, q: `What do the sources disagree on at ${label(scope)}? Show both sides.` })
    out.push({ title: 'Draft the committee brief', sub: `${scope.building_id} · one cited paragraph for the School Committee`, q: `Draft a short committee paragraph for ${label(scope)}: the decision needed and what the sources say.` })
    out.push({ title: 'Check the MSBA pathways', sub: `${scope.building_id} · runs the MSBA rules with citations`, q: `Which MSBA pathways is ${label(scope)} eligible for, and why?` })
  }
  const featured = all.filter((b) => b.featured && b.conflict_count && b.building_id !== scope?.building_id)
  if (featured.length > 1)
    out.push({ title: 'Which featured buildings have conflicting sources?', sub: `${featured.length} featured buildings · ${featured.reduce((s, b) => s + (b.conflict_count ?? 0), 0)} conflicts flagged`, q: 'Which featured buildings have conflicting sources?' })
  for (const b of [...featured].sort((x, y) => (y.conflict_count ?? 0) - (x.conflict_count ?? 0)))
    out.push({ title: `What do the sources disagree on at ${b.name ?? b.building_id}?`, sub: `${b.building_id} · ${b.conflict_count} conflict${b.conflict_count === 1 ? '' : 's'} · ${b.open_work_orders ?? 0} open work orders`, q: `What do the sources disagree on at ${label(b)}? Show both sides.` })
  return out.slice(0, 4)
}

export default function Ask({ buildingId, onClose }: { buildingId?: string; onClose: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState<number | null>(null) // start time while waiting
  const [now, setNow] = useState(Date.now())
  const [scope, setScope] = useState(buildingId)
  const [threadId, setThreadId] = useState<string>()
  const [loadErr, setLoadErr] = useState<Error>()
  const buildings = useApi<BuildingRow[]>('/api/buildings')
  const threads = useApi<ThreadRow[] | { threads: ThreadRow[] }>(`/api/threads${scope ? `?building_id=${encodeURIComponent(scope)}` : ''}`)
  const recent = Array.isArray(threads.data) ? threads.data : threads.data?.threads ?? []
  const here = buildings.data?.find((b) => b.building_id === scope)

  useEffect(() => {
    if (busy === null) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [busy])

  // base = the conversation before this question (Retry resends the failed question on the same base)
  const send = async (q: string, base: Msg[] = msgs) => {
    if (!q.trim() || busy !== null) return
    const history = [...base, { role: 'user' as const, content: q }]
    const t0 = Date.now()
    setMsgs(history); setText(''); setBusy(t0); setNow(t0)
    try {
      const reply = await api<Reply>('/api/agent/chat', {
        messages: history.filter((m) => m.content).map((m) => ({ role: m.role, content: m.content })),
        building_id: scope,
        thread_id: threadId,
      })
      if (reply.thread_id) setThreadId(reply.thread_id)
      setMsgs([...history, { role: 'assistant', content: reply.answer, reply, secs: Math.round((Date.now() - t0) / 1000) }])
      threads.reload()
    } catch (e) {
      setMsgs([...history, { role: 'assistant', content: '', error: e as Error }])
    } finally { setBusy(null) }
  }

  const openThread = async (id: string) => {
    setLoadErr(undefined)
    try {
      const d = await api<{ messages: MessageRow[] }>(`/api/threads/${encodeURIComponent(id)}`)
      setMsgs(d.messages.map((m): Msg => m.role === 'user' ? { role: 'user', content: m.content } : {
        role: 'assistant', content: m.content,
        reply: { answer: m.content, citations: m.citations ?? parse(m.citations_json ?? null, []), tool_calls: m.tool_calls ?? parse(m.tool_calls_json ?? null, []), proposed_run_ids: [], model: m.model ?? '' },
      }))
      setThreadId(id)
    } catch (e) { setLoadErr(e as Error) }
  }
  const newChat = () => { setMsgs([]); setThreadId(undefined); setLoadErr(undefined) }

  return (
    <aside aria-label="Ask the desk" className="fixed bottom-0 right-0 top-11 z-40 flex w-[max(360px,min(520px,40vw))] flex-col border-l border-line bg-white shadow-xl">
      <header className="flex h-10 shrink-0 items-center gap-2 border-b border-line px-3">
        <span className="font-semibold">Ask the desk</span>
        {msgs.length > 0 && (
          <button onClick={newChat} disabled={busy !== null} className="ml-auto inline-flex h-7 items-center gap-1 rounded border border-line px-2 text-[12px] hover:border-ai disabled:opacity-50">
            <Icon n="plus" className="h-3 w-3" />New chat
          </button>
        )}
        <button onClick={onClose} aria-label="Close" className={`${msgs.length ? '' : 'ml-auto'} px-2 text-lg leading-none text-muted hover:text-ink`}>×</button>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {msgs.length === 0 && (
          <div className="space-y-5 pt-6">
            <div>
              <h2 className="text-[20px] font-semibold tracking-tight">What do you need for the committee?</h2>
              <p className="mt-1 text-muted">Every answer cites the PDF page or table row it rests on. Actions are only proposed; a person approves them.</p>
            </div>
            {buildings.error ? <ErrorNote e={buildings.error} /> : (
              <div className="space-y-1.5">
                {!buildings.data && <p className="text-muted">Loading suggestions…</p>}
                {buildings.data && suggestions(buildings.data, here).map((s) => (
                  <button key={s.q} onClick={() => send(s.q)} className="flex w-full items-start gap-3 rounded-md border border-line px-3 py-2 text-left hover:border-ai hover:bg-violet-50/30">
                    <Icon n="spark" className="mt-0.5 h-4 w-4 text-ai" />
                    <span className="min-w-0 flex-1"><span className="block font-medium">{s.title}</span><span className="block text-[12px] text-muted">{s.sub}</span></span>
                  </button>
                ))}
              </div>
            )}
            <div>
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted">Recent</p>
              {threads.error ? <p className="text-[12px] text-muted">Saved conversations are not available yet.</p>
                : !threads.data ? <p className="text-[12px] text-muted">Loading…</p>
                : recent.length === 0 ? <p className="text-[12px] text-muted">No saved conversations yet{scope ? ` about ${scope}` : ''}.</p>
                : (
                  <ul className="space-y-0.5">
                    {recent.slice(0, 8).map((t) => (
                      <li key={t.thread_id}>
                        <button onClick={() => openThread(t.thread_id)} className="flex w-full items-center gap-2 rounded px-2 py-1 text-left hover:bg-slate-50">
                          <Icon n="msg" className="h-3.5 w-3.5 text-muted" />
                          <span className="min-w-0 flex-1 truncate">{t.title || 'Untitled conversation'}</span>
                          {t.building_id && <span className="font-mono text-[11px] text-muted">{t.building_id}</span>}
                          <When at={t.updated_at} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              {loadErr && <div className="mt-1"><ErrorNote e={loadErr} /></div>}
            </div>
          </div>
        )}

        {msgs.map((m, i) => m.role === 'user' ? (
          <div key={i} className="ml-10 rounded-lg border border-line bg-slate-50 px-3 py-2">{m.content}</div>
        ) : m.error ? (
          <div key={i} role="alert" className="space-y-1.5">
            <ErrorNote e={m.error} />
            <button disabled={busy !== null} onClick={() => send((msgs[i - 1] as Msg).content, msgs.slice(0, i - 1))}
              className="h-7 rounded border border-line px-3 font-medium hover:border-ai disabled:opacity-50">Retry</button>
          </div>
        ) : (
          <div key={i} className="border-l-2 border-ai pl-3">
            {m.reply ? <Answer r={m.reply} secs={m.secs} /> : <Md text={m.content} />}
          </div>
        ))}

        {busy !== null && (
          <div aria-live="polite" className="border-l-2 border-ai pl-3">
            <p className="text-[12px] text-ai">Thinking · reading the sources · {Math.max(0, Math.round((now - busy) / 1000))} s</p>
            <div className="mt-2 animate-pulse space-y-1.5">
              <div className="h-2.5 w-11/12 rounded bg-violet-100" /><div className="h-2.5 w-4/5 rounded bg-violet-100" /><div className="h-2.5 w-2/3 rounded bg-violet-100" />
            </div>
          </div>
        )}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(text) }} className="shrink-0 border-t border-line p-3">
        <div className="rounded-lg border border-line focus-within:border-ai">
          <div className="flex items-center gap-1 px-2 pt-2">
            {scope ? (
              <span className="inline-flex items-center gap-1 rounded border border-line bg-slate-50 px-1.5 text-[12px] leading-6">
                <Icon n="building" className="h-3 w-3 text-muted" /><span className="font-mono text-[11px]">{scope}</span> {here?.name}
                <button type="button" onClick={() => setScope(undefined)} aria-label={`Stop asking about ${scope}`} className="ml-0.5 px-0.5 text-muted hover:text-ink">×</button>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded border border-line bg-slate-50 px-1.5 text-[12px] leading-6">
                <Icon n="building" className="h-3 w-3 text-muted" />All buildings
                {buildingId && <button type="button" onClick={() => setScope(buildingId)} className="ml-1 text-accent hover:underline">only {buildingId}</button>}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 p-2">
            <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Question"
              placeholder={scope ? `Ask about ${here?.name ?? scope}…` : 'Ask about any building or the whole portfolio…'}
              className="h-8 flex-1 bg-transparent px-1 outline-none" />
            <button disabled={busy !== null || !text.trim()} className="h-8 rounded bg-ai px-3 font-medium text-white disabled:opacity-50">Ask</button>
          </div>
        </div>
      </form>
    </aside>
  )
}

// ---------- answer rendering: markdown + numbered citation chips + Sources list ----------

const MARK = /\[\[([^\][]+)\]\]/g
/** The id the agent uses for a citation in its [[...]] markers. */
const citeKey = (c: Citation) => c.type === 'doc' ? c.evidence_id : c.table === 'memory' ? `mem:${c.pk}` : `${c.table}:${c.pk}:${c.column}`

/** Number each distinct marker in order of first use and pair it with its citation. The API lists citations in that
 *  same order (validateCitations keeps first-use order), so position is the fallback when a marker is an alias. */
export function numberCites(text: string, cs: Citation[]): { ids: Map<string, number>; list: Citation[] } {
  const order = [...new Set([...text.matchAll(MARK)].map((m) => m[1].trim()))]
  const list: Citation[] = []
  const ids = new Map<string, number>()
  order.forEach((id, i) => {
    const c = cs.find((x) => citeKey(x) === id) ?? cs[i]
    if (!c) return
    const n = list.indexOf(c)
    ids.set(id, n >= 0 ? n + 1 : list.push(c))
  })
  for (const c of cs) if (!list.includes(c)) list.push(c) // cited but not marked inline: still listed
  return { ids, list }
}

function useOpenCite() {
  const open = useContext(CiteCtx)
  return (c: Citation) =>
    c.type === 'doc' ? open(c) : c.table === 'memory' ? (location.hash = `#/memory/${encodeURIComponent(c.pk)}`) : flashRow(c)
}

/** A tool call as a plain-language step. */
function step(name: string, args: unknown): string {
  const a = (args ?? {}) as Record<string, unknown>
  const on = a.building_id ? ` for ${a.building_id}` : ''
  switch (name) {
    case 'search_buildings': return `Searched buildings for “${a.query ?? ''}”`
    case 'get_building': return `Read the building record and systems table${on}`
    case 'get_evidence': return `Read document findings${on}${a.system ? ` (${a.system})` : ''}`
    case 'get_conflicts': case 'list_conflicts': return `Read source conflicts${on || ' across all buildings'}`
    case 'get_work_orders': return `Read work orders${on}`
    case 'msba_check': return `Ran the MSBA rules${on}`
    case 'propose_action': return `Proposed ${a.action_type ?? 'an action'} for human approval`
    case 'list_featured_buildings': return 'Listed the featured buildings'
    case 'portfolio_facts': return 'Read portfolio facts'
    default: return `${name.replaceAll('_', ' ')}${on}`
  }
}

function Answer({ r, secs }: { r: Reply; secs?: number }) {
  const { ids, list } = numberCites(r.answer, r.citations ?? [])
  const calls = r.tool_calls ?? []
  const mems = r.memories_used ?? []
  return (
    <div className="space-y-2">
      {calls.length > 0 && (
        <details className="group text-[12px]">
          <summary className="cursor-pointer list-none text-muted hover:text-ink">
            {secs != null ? `Worked for ${secs} s · ` : ''}{calls.length} step{calls.length > 1 ? 's' : ''} · checked {list.length} source{list.length === 1 ? '' : 's'} <span className="inline-block transition-transform group-open:rotate-90">›</span>
          </summary>
          <ul className="mt-1 space-y-0.5">
            {calls.map((t, i) => <li key={i} className="flex items-center gap-1.5"><Icon n="check" className="h-3 w-3 text-emerald-700" />{step(t.name, t.args)}</li>)}
          </ul>
        </details>
      )}
      <Md text={r.answer} cite={(id) => { const n = ids.get(id); return n ? <Num n={n} c={list[n - 1]} /> : null }} />
      {list.length > 0 && (
        <div className="border-t border-line pt-2">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted">Sources</p>
          <ol className="space-y-1">{list.map((c, i) => <Source key={i} n={i + 1} c={c} />)}</ol>
        </div>
      )}
      {mems.length > 0 && (
        <div className="flex flex-wrap items-center gap-1 text-[12px]">
          <span className="text-muted">Used {mems.length} memor{mems.length === 1 ? 'y' : 'ies'}</span>
          {mems.map((m) => (
            <a key={m.memory_id} href={`#/memory/${encodeURIComponent(m.memory_id)}`} title={m.text}
              className="inline-flex max-w-[220px] items-center gap-1 rounded border border-violet-300 bg-violet-50 px-1.5 leading-5 text-ai hover:bg-violet-100">
              <Icon n="bookmark" className="h-3 w-3" /><span className="truncate">{m.text}</span>
            </a>
          ))}
        </div>
      )}
      {r.proposed_run_ids?.length > 0 && (
        <p className="rounded bg-violet-50 px-2 py-1 text-[12px]">
          Proposed for approval: {r.proposed_run_ids.map((id) => <a key={id} href="#/approvals" className="mr-1 text-accent underline">#{id}</a>)}
        </p>
      )}
      <p className="text-[11px] text-ai">AI-authored{r.model ? ` · ${r.model}` : ''}</p>
    </div>
  )
}

function Num({ n, c }: { n: number; c?: Citation }) {
  const open = useOpenCite()
  if (!c) return null
  return (
    <button onClick={() => open(c)} title={c.type === 'doc' ? `${c.doc_id} p.${c.page}: “${c.quote}”` : `${c.table}.${c.column} = ${c.value ?? '—'}`}
      className="mx-0.5 inline-flex h-4 min-w-4 -translate-y-1 items-center justify-center rounded border border-accent/40 bg-blue-50 px-1 align-baseline text-[10px] font-semibold leading-none text-accent hover:bg-blue-100">
      {n}
    </button>
  )
}

function Source({ n, c }: { n: number; c: Citation }) {
  const open = useOpenCite()
  return (
    <li>
      <button onClick={() => open(c)} className="flex w-full items-start gap-2 rounded px-1 py-0.5 text-left hover:bg-slate-50">
        <span className="mt-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded border border-accent/40 bg-blue-50 px-1 text-[10px] font-semibold text-accent">{n}</span>
        {c.type === 'doc' ? (
          <span className="min-w-0 flex-1 text-[12px]">
            <span className="inline-flex items-center gap-1 font-medium"><Icon n="file" className="h-3 w-3 text-muted" />{c.doc_id} · p.{c.page} <Prov p={(c as { provenance?: Provenance }).provenance} /></span>
            {c.quote && <span className="line-clamp-2 block text-muted">“{c.quote}”</span>}
          </span>
        ) : c.table === 'memory' ? (
          <span className="min-w-0 flex-1 text-[12px]">
            <span className="mr-1 rounded border border-violet-300 bg-violet-50 px-1 text-[10px] font-semibold text-ai">Memory</span>
            {String(c.value ?? '')} <Prov p={c.provenance} />
          </span>
        ) : (
          <span className="min-w-0 flex-1 text-[12px]">
            <span className="font-mono text-[11px]">{c.table}.{c.column}</span> = <span className="font-medium">{String(c.value ?? '—')}</span> <Prov p={c.provenance} />
            <span className="block font-mono text-[11px] text-muted">{c.pk}</span>
          </span>
        )}
      </button>
    </li>
  )
}

/** Small markdown subset the model uses: # headings, - / 1. lists, **bold**, whole-line _notes_, and [[cite]] markers. */
export function Md({ text, cite = () => null }: { text: string; cite?: (id: string) => ReactNode }) {
  const inline = (s: string) =>
    s.split(/(\*\*[^*]+\*\*|\[\[[^\][]+\]\])/).map((p, i) =>
      p.startsWith('**') && p.endsWith('**') && p.length > 4 ? <b key={i}>{p.slice(2, -2)}</b>
        : p.startsWith('[[') ? <span key={i}>{cite(p.slice(2, -2).trim())}</span>
        : p)
  const out: ReactNode[] = []
  let list: { ordered: boolean; items: string[] } | null = null
  const flush = () => {
    if (!list) return
    const L = list.ordered ? 'ol' : 'ul'
    out.push(<L key={out.length} className={`ml-5 space-y-0.5 ${list.ordered ? 'list-decimal' : 'list-disc'}`}>{list.items.map((t, i) => <li key={i}>{inline(t)}</li>)}</L>)
    list = null
  }
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    const li = /^(?:([-*•])|(\d+)[.)])\s+(.*)$/.exec(line)
    if (li) {
      const ordered = !li[1]
      if (list && list.ordered !== ordered) flush()
      ;(list ??= { ordered, items: [] }).items.push(li[3])
      continue
    }
    flush()
    if (!line) continue
    const h = /^#{1,4}\s+(.*)$/.exec(line)
    if (h) out.push(<p key={out.length} className="mt-1 font-semibold text-ink">{inline(h[1])}</p>)
    else if (/^_[^_].*_$/.test(line)) out.push(<p key={out.length} className="text-[12px] italic text-muted">{line.slice(1, -1)}</p>)
    else out.push(<p key={out.length}>{inline(line)}</p>)
  }
  flush()
  return <div className="space-y-1.5 leading-relaxed">{out}</div>
}
