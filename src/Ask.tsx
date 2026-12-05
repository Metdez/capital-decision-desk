import { useContext, useState, type ReactNode } from 'react'
import { api, type ChatReply, type Citation, type Provenance } from './api'
import { CiteCtx, ErrorNote, Icon, Prov, flashRow } from './ui'

const prompts: Record<string, string[]> = {
  'BPS-049': ['When was the roof really installed, and does it matter for MSBA Accelerated Repair?', 'Draft one paragraph for the committee on the roof.'],
  'BPS-124': ['Can we apply for the boiler in the next MSBA Accelerated Repair round?', 'Do the work orders agree with the consultant on the boiler?'],
  'BPS-123': ['Parents blame the boiler. What do the sources say?', 'Which Quincy building is this, exactly?'],
  'BPS-101': ['Is O\'Bryant eligible for Accelerated Repair given enrollment?'],
  'BPS-058': ['Should we invest in Community Academy given enrollment and consolidation?'],
}
const general = ['Which featured buildings have conflicting sources?', 'How big is the FY27 capital plan once duplicates are removed?']

type Msg = { role: 'user'; content: string } | { role: 'assistant'; content: string; reply?: ChatReply; error?: Error }

export default function Ask({ buildingId, onClose }: { buildingId?: string; onClose: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const suggested = [...(buildingId ? prompts[buildingId] ?? ['Summarise this building for the committee.', 'What do the sources disagree on here?'] : []), ...general]

  // base = the conversation before this question (Retry resends the failed question on the same base)
  const send = async (q: string, base: Msg[] = msgs) => {
    if (!q.trim() || busy) return
    const history = [...base, { role: 'user' as const, content: q }]
    setMsgs(history); setText(''); setBusy(true)
    try {
      const reply = await api<ChatReply>('/api/agent/chat', {
        messages: history.filter((m) => m.content).map((m) => ({ role: m.role, content: m.content })),
        building_id: buildingId,
      })
      setMsgs([...history, { role: 'assistant', content: reply.answer, reply }])
    } catch (e) {
      setMsgs([...history, { role: 'assistant', content: '', error: e as Error }])
    } finally { setBusy(false) }
  }

  return (
    <aside aria-label="Ask the desk" className="fixed bottom-0 right-0 top-11 z-40 flex w-[440px] flex-col border-l border-line bg-white shadow-xl">
      <header className="flex items-center gap-2 border-b border-line px-3 py-2">
        <span className="font-semibold text-ai">Ask the desk</span>
        <span className="text-[11px] text-muted">{buildingId ? `about ${buildingId}` : 'all buildings'} · answers cite sources; actions are only proposed</span>
        <button onClick={onClose} aria-label="Close" className="ml-auto px-2 text-lg leading-none text-muted hover:text-ink">×</button>
      </header>
      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {msgs.length === 0 && (
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase text-muted">Try</p>
            {suggested.map((s) => (
              <button key={s} onClick={() => send(s)} className="block w-full rounded border border-line px-2 py-1 text-left hover:border-ai">{s}</button>
            ))}
          </div>
        )}
        {msgs.map((m, i) => m.role === 'user' ? (
          <p key={i} className="ml-8 rounded bg-slate-100 px-2 py-1">{m.content}</p>
        ) : m.error ? (
          <div key={i} role="alert" className="space-y-1.5">
            <ErrorNote e={m.error} />
            <button disabled={busy} onClick={() => send((msgs[i - 1] as Msg).content, msgs.slice(0, i - 1))}
              className="h-7 rounded border border-line px-3 font-medium hover:border-ai disabled:opacity-50">Retry</button>
          </div>
        ) : (
          <div key={i} className="rounded border border-l-4 border-line border-l-ai p-2">
            {m.reply ? <Answer r={m.reply} /> : <Md text={m.content} />}
          </div>
        ))}
        {busy && <p className="text-ai">Desk AI (Grok) is reading the sources…</p>}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(text) }} className="flex gap-2 border-t border-line p-2">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about this building…" aria-label="Question"
          className="h-8 flex-1 rounded border border-line px-2" />
        <button disabled={busy || !text.trim()} className="h-8 rounded bg-ai px-3 font-medium text-white disabled:opacity-50">Ask</button>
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

function Answer({ r }: { r: ChatReply }) {
  const { ids, list } = numberCites(r.answer, r.citations ?? [])
  return (
    <div className="space-y-2">
      <Md text={r.answer} cite={(id) => { const n = ids.get(id); return n ? <Num n={n} c={list[n - 1]} /> : null }} />
      {list.length > 0 && (
        <div className="border-t border-line pt-2">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted">Sources</p>
          <ol className="space-y-1">{list.map((c, i) => <Source key={i} n={i + 1} c={c} />)}</ol>
        </div>
      )}
      {r.proposed_run_ids?.length > 0 && (
        <p className="rounded bg-violet-50 px-2 py-1 text-[12px]">
          Proposed for approval: {r.proposed_run_ids.map((id) => <a key={id} href="#/approvals" className="mr-1 text-accent underline">#{id}</a>)}
        </p>
      )}
      {r.tool_calls?.length > 0 && (
        <details className="text-[12px]">
          <summary className="cursor-pointer text-muted">{r.tool_calls.length} tool call{r.tool_calls.length > 1 ? 's' : ''}</summary>
          <ul className="mt-1 space-y-0.5 font-mono text-[11px] text-muted">
            {r.tool_calls.map((t, i) => <li key={i}>{t.name}({JSON.stringify(t.args)})</li>)}
          </ul>
        </details>
      )}
      <p className="text-[11px] text-ai">AI-authored · {r.model}</p>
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
