import { useContext, useState, type ReactNode } from 'react'
import { useApi, type ActionRun, type Audit } from './api'
import { ActorName, Avatar, Card, Load, MetaCtx, RunCard, When, rowId } from './ui'

const filters: [string, string][] = [['proposed', 'Waiting for a decision'], ['applied', 'Applied'], ['rejected', 'Rejected'], ['', 'All']]
const dot: Record<string, string> = { proposed: 'bg-accent', applied: 'bg-emerald-600', approved: 'bg-emerald-600', rejected: 'bg-slate-400' }

export function Approvals() {
  const meta = useContext(MetaCtx)
  const [status, setStatus] = useState('proposed')
  const [pick, setPick] = useState<number | null>(null)
  const q = useApi<ActionRun[]>(`/api/actions${status ? `?status=${status}` : ''}`)
  const label = (r: ActionRun) => meta.action_types.find((t) => t.action_type === r.action_type)?.label ?? r.action_type
  return (
    <div className="space-y-3">
      <div>
        <h1 className="text-[18px] font-semibold">Approvals</h1>
        <p className="text-[12px] text-muted">The desk AI can only propose. A person with an approving role decides, and nobody can approve something they asked for.</p>
      </div>
      <div className="flex gap-1" role="tablist">
        {filters.map(([v, l]) => (
          <button key={v} role="tab" aria-selected={status === v} onClick={() => { setStatus(v); setPick(null) }}
            className={`h-7 rounded-full border px-3 text-[12px] ${status === v ? 'border-accent bg-blue-50 font-medium text-accent' : 'border-line bg-white text-muted hover:text-ink'}`}>{l}</button>
        ))}
      </div>
      <Load q={q}>
        {(runs) => {
          if (!runs.length) return <p className="rounded-md border border-dashed border-line bg-white p-6 text-center text-muted">No {status ? filters.find((f) => f[0] === status)![1].toLowerCase() : ''} proposals.</p>
          const sel = runs.find((r) => r.run_id === pick) ?? runs[0]
          return (
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-[360px_minmax(0,1fr)]">
              <ul className="divide-y divide-line self-start rounded-md border border-line bg-white">
                {runs.map((r) => (
                  <li key={r.run_id} id={rowId('action_run', String(r.run_id))}>
                    <button onClick={() => setPick(r.run_id)} aria-current={r.run_id === sel.run_id}
                      className={`flex w-full items-start gap-2 px-3 py-2 text-left hover:bg-slate-50 ${r.run_id === sel.run_id ? 'bg-blue-50/60' : ''}`}>
                      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dot[r.status] ?? 'bg-slate-300'}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{label(r)}</span>
                        <span className="block truncate text-[11px] text-muted">
                          {typeof r.params?.building_id === 'string' ? `${r.params.building_id} · ` : ''}{r.object_type} {r.object_id} · <ActorName id={r.proposed_by} />
                        </span>
                      </span>
                      <When at={r.proposed_at} />
                    </button>
                  </li>
                ))}
              </ul>
              <RunCard key={sel.run_id} run={sel} onDone={q.reload} />
            </div>
          )
        }}
      </Load>
    </div>
  )
}

type Event = { at: string; key: string; who: string | null; body: ReactNode; model?: string | null }

const did = (purpose: string | null) =>
  !purpose ? 'run' : purpose === 'chat' ? 'answer a question' : purpose.startsWith('brief:') ? `draft a ${purpose.slice(6)} brief` : purpose

export function AuditLog() {
  const meta = useContext(MetaCtx)
  const q = useApi<Audit>('/api/audit')
  const label = (t: string) => meta.action_types.find((x) => x.action_type === t)?.label ?? t
  return (
    <Card title="Audit log" right={<span className="text-[11px] text-muted">Every proposal, decision, edit and AI call, newest first</span>}>
      <Load q={q}>
        {(a) => {
          const ev: Event[] = []
          for (const r of a.runs) {
            ev.push({ at: r.proposed_at, key: `p${r.run_id}`, who: r.proposed_by, model: r.model_id, body: (
              <>
                <ActorName id={r.proposed_by} /> proposed “{label(r.action_type)}” for {r.object_type} {r.object_id}
                {r.proposed_on_behalf_of && <> on behalf of <ActorName id={r.proposed_on_behalf_of} /></>}.{' '}
                <a className="text-[11px] text-accent hover:underline" href={`/api/prov/${r.run_id}`} target="_blank" rel="noreferrer">PROV-O record #{r.run_id}</a>
              </>
            ) })
            if (r.decided_at) ev.push({ at: r.decided_at, key: `d${r.run_id}`, who: r.decided_by, body: (
              <>
                <ActorName id={r.decided_by} /> {r.status === 'rejected' ? 'rejected' : 'approved'} “{label(r.action_type)}” (run #{r.run_id})
                {r.status === 'applied' && ' and it was applied'}{r.decision_note && <>: “{r.decision_note}”</>}.
              </>
            ) })
          }
          for (const e of a.edits) ev.push({ at: e.edited_at, key: `e${e.edit_id}`, who: e.actor_id, body: (
            <>
              <ActorName id={e.actor_id} /> changed {e.property.replaceAll('_', ' ')} of {e.object_type} <span className="font-mono">{e.object_id}</span> from{' '}
              <span className="text-red-700 line-through">{e.old_value ?? 'empty'}</span> to <span className="font-semibold text-emerald-700">{e.new_value ?? 'empty'}</span>
              {e.run_id && <> (run #{e.run_id})</>}.
            </>
          ) })
          for (const c of a.ai_calls) ev.push({ at: c.at, key: `a${c.call_id}`, who: null, model: c.model, body: (
            <>
              The desk called the model to {did(c.purpose)}
              {c.input_tokens != null && <span className="text-muted"> · {c.input_tokens.toLocaleString()} tokens in</span>}
              {c.output_tokens != null && <span className="text-muted">, {c.output_tokens.toLocaleString()} out</span>}
              {c.latency_ms != null && <span className="text-muted"> · {(c.latency_ms / 1000).toFixed(1)} s</span>}
              {c.ok === 0 && <span className="font-medium text-red-700"> · the call failed</span>}.
            </>
          ) })
          if (!ev.length) return <p className="text-muted">No proposals, decisions, edits or AI calls recorded yet.</p>
          ev.sort((x, y) => (x.at < y.at ? 1 : -1))
          return (
            <table className="dense">
              <thead><tr><th className="w-8" /><th>What happened</th><th>Model</th><th className="text-right">When</th></tr></thead>
              <tbody>
                {ev.map((e) => (
                  <tr key={e.key}>
                    <td>{e.who ? <Avatar id={e.who} /> : <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-violet-100 text-[10px] font-semibold text-ai">AI</span>}</td>
                    <td className="py-1.5">{e.body}</td>
                    <td className="whitespace-nowrap font-mono text-[11px] text-ai">{e.model ?? ''}</td>
                    <td className="text-right"><When at={e.at} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        }}
      </Load>
    </Card>
  )
}
