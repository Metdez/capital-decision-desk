import { useState } from 'react'
import { api, type ChatReply } from './api'
import { Cites, ErrorNote } from './ui'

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

  const send = async (q: string) => {
    if (!q.trim() || busy) return
    const history = [...msgs, { role: 'user' as const, content: q }]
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
        ) : (
          <div key={i} className="rounded border border-l-4 border-line border-l-ai p-2">
            {m.error ? <ErrorNote e={m.error} /> : <p className="whitespace-pre-wrap">{m.content}</p>}
            {m.reply && <ReplyMeta r={m.reply} />}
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

function ReplyMeta({ r }: { r: ChatReply }) {
  return (
    <div className="mt-2 space-y-1 text-[12px]">
      {r.citations?.length > 0 && <div className="flex flex-wrap items-center gap-1"><span className="text-muted">Sources:</span><Cites cs={r.citations} /></div>}
      {r.proposed_run_ids?.length > 0 && (
        <p className="rounded bg-violet-50 px-2 py-1">
          Proposed for approval: {r.proposed_run_ids.map((id) => <a key={id} href="#/approvals" className="mr-1 text-accent underline">#{id}</a>)}
        </p>
      )}
      {r.tool_calls?.length > 0 && (
        <details>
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
