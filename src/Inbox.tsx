import { useState, type ReactNode } from 'react'
import { useApi, type ActionRun, type Audit } from './api'
import { ActorName, Card, Load, Pill, RunCard } from './ui'

export function Approvals() {
  const [status, setStatus] = useState('proposed')
  const q = useApi<ActionRun[]>(`/api/actions${status ? `?status=${status}` : ''}`)
  return (
    <Card title="Approvals inbox" right={
      <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status filter" className="h-7 rounded border border-line px-1">
        <option value="proposed">Waiting for a decision</option>
        <option value="applied">Applied</option>
        <option value="rejected">Rejected</option>
        <option value="">All</option>
      </select>
    }>
      <p className="mb-3 text-[12px] text-muted">
        The desk AI can only <em>propose</em>. Each proposal shows the checks it passed and the evidence behind it; a person with an approving role decides, and nobody can approve their own proposal.
      </p>
      <Load q={q} empty={(d) => d.length === 0}>
        {(runs) => <div className="space-y-2">{runs.map((r) => <RunCard key={r.run_id} run={r} onDone={q.reload} />)}</div>}
      </Load>
    </Card>
  )
}

type Event = { at: string; key: string; body: ReactNode }

export function AuditLog() {
  const q = useApi<Audit>('/api/audit')
  return (
    <Card title="Audit log" right={<span className="text-[11px] text-muted">Every proposal, decision, edit and AI call, newest first</span>}>
      <Load q={q} empty={(a) => !a.runs.length && !a.edits.length && !a.ai_calls.length}>
        {(a) => {
          const ev: Event[] = []
          for (const r of a.runs) {
            ev.push({ at: r.proposed_at, key: `p${r.run_id}`, body: (
              <>
                <ActorName id={r.proposed_by} /> proposed <b>{r.action_type}</b> on {r.object_id} <Pill s={r.status} />
                {r.model_id && <span className="text-ai"> · {r.model_id}</span>}
                {' '}<a className="text-[11px] text-accent hover:underline" href={`/api/prov/${r.run_id}`} target="_blank" rel="noreferrer">PROV-O #{r.run_id}</a>
              </>
            ) })
            if (r.decided_at) ev.push({ at: r.decided_at, key: `d${r.run_id}`, body: (
              <><ActorName id={r.decided_by} /> {r.status === 'rejected' ? 'rejected' : 'approved'} run #{r.run_id}{r.decision_note && <> — “{r.decision_note}”</>}</>
            ) })
          }
          for (const e of a.edits) ev.push({ at: e.edited_at, key: `e${e.edit_id}`, body: (
            <>
              <ActorName id={e.actor_id} /> changed <span className="font-mono">{e.object_type} {e.object_id} · {e.property}</span>:{' '}
              <span className="text-red-700 line-through">{e.old_value ?? '∅'}</span> → <span className="font-semibold text-emerald-700">{e.new_value ?? '∅'}</span>
              {e.run_id && <span className="text-muted"> (run #{e.run_id})</span>}
            </>
          ) })
          for (const c of a.ai_calls) ev.push({ at: c.at, key: `a${c.call_id}`, body: (
            <span className="text-ai">
              AI call · {c.model} · {c.purpose} · {c.latency_ms != null ? `${(c.latency_ms / 1000).toFixed(1)}s` : '—'}
              {c.input_tokens != null && ` · ${c.input_tokens}→${c.output_tokens} tokens`}{c.ok === 0 && <span className="text-red-700"> · failed</span>}
            </span>
          ) })
          ev.sort((x, y) => (x.at < y.at ? 1 : -1))
          return (
            <ol className="divide-y divide-line">
              {ev.map((e) => (
                <li key={e.key} className="flex gap-3 py-1.5">
                  <span className="w-40 shrink-0 font-mono text-[11px] text-muted">{e.at}</span>
                  <span>{e.body}</span>
                </li>
              ))}
            </ol>
          )
        }}
      </Load>
    </Card>
  )
}
