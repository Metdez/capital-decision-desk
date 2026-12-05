import { useContext, useState, type ReactNode } from 'react'
import { api, parseClaims, useApi, type BriefReply, type BuildingDetail, type Claim, type Conflict, type ActionRun, type ProposeInput } from './api'
import { Card, CiteCtx, Cites, Cond, ErrorNote, Load, Pill, Prov, Rich, RunCard, V, money, num, rowId, useProv } from './ui'

export default function BuildingPage({ id }: { id: string }) {
  const q = useApi<BuildingDetail>(`/api/buildings/${encodeURIComponent(id)}`)
  return (
    <Load q={q}>
      {(d) => (
        <div className="space-y-3">
          <Header d={d} />
          <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1fr)_400px]">
            <div className="min-w-0 space-y-3">
              <Conflicts d={d} reload={q.reload} />
              <Msba d={d} />
              <Systems d={d} />
              <Findings d={d} />
              <Briefs d={d} reload={q.reload} />
            </div>
            <div className="min-w-0 space-y-3">
              <Actions runs={d.actions} reload={q.reload} />
              <WorkOrders d={d} />
              <Money d={d} />
              <Enrollment d={d} />
            </div>
          </div>
        </div>
      )}
    </Load>
  )
}

function Header({ d }: { d: BuildingDetail }) {
  const prov = useProv()
  const b = d.building
  const p = (k: string) => d.provenance?.[k] ?? prov('building', k)
  const pct = b.enrollment_sy2026 && b.design_capacity_sim ? Math.round((100 * b.enrollment_sy2026) / b.design_capacity_sim) : null
  const facts: [string, string, ReactNode][] = [
    ['year_built', 'Built', b.year_built],
    ['gsf', 'Gross sq ft', num(b.gsf)],
    ['grades', 'Grades', b.grades],
    ['enrollment_sy2026', 'Enrolled SY26', num(b.enrollment_sy2026)],
    ['design_capacity_sim', 'Design capacity', num(b.design_capacity_sim)],
    ['fci_sim', 'FCI', b.fci_sim?.toFixed(2)],
    ['condition_2015', 'Condition (2015 BuildBPS)', b.condition_2015],
    ['building_status_sim', 'Status', b.building_status_sim],
  ]
  return (
    <div className="rounded-md border border-line bg-white p-3">
      <div className="flex flex-wrap items-baseline gap-x-3">
        <a href="#/" className="text-muted hover:text-ink">← Desk</a>
        <h1 className="text-[18px] font-semibold">{b.name}</h1>
        <span className="font-mono text-[12px] text-muted">{b.building_id}</span>
        <span className="text-muted">{[b.address, b.neighborhood, b.typology].filter(Boolean).join(' · ')}</span>
        {d.conflicts.length > 0 && <span className="ml-auto rounded bg-red-50 px-2 font-semibold text-red-800">{d.conflicts.length} source conflict{d.conflicts.length > 1 ? 's' : ''}</span>}
      </div>
      <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
        {facts.map(([k, label, v]) => (
          <div key={k}>
            <dt className="text-[11px] text-muted">{label}</dt>
            <dd><V p={p(k)}>{v}</V></dd>
          </div>
        ))}
        {pct != null && (
          <div>
            <dt className="text-[11px] text-muted">Enrolled vs capacity</dt>
            <dd><V p="DERIVED"><span className={pct > 115 || pct < 60 ? 'font-semibold text-red-700' : ''}>{pct}%</span></V></dd>
          </div>
        )}
      </dl>
    </div>
  )
}

const sides: Record<string, [string, string]> = {
  doc_vs_table: ['Consultant report says', 'Systems table says'],
  workorders_vs_doc: ['Consultant report says', 'Work orders say'],
  request_vs_rules: ['Committee minutes ask for', 'MSBA rules say'],
}

function Conflicts({ d, reload }: { d: BuildingDetail; reload: () => void }) {
  return (
    <Card title={<>Conflicts between sources <span className="font-normal text-muted">({d.conflicts.length})</span></>}>
      {d.conflicts.length === 0 ? <p className="text-muted">No contradictions found between the documents and the tables for this building.</p> : (
        <div className="space-y-3">{d.conflicts.map((c, i) => <ConflictRow key={i} c={c} reload={reload} />)}</div>
      )}
    </Card>
  )
}

function ConflictRow({ c, reload }: { c: Conflict; reload: () => void }) {
  const [left, right] = sides[c.kind] ?? ['Document says', 'Table says']
  const docs = c.citations.filter((x) => x.type === 'doc')
  const rows = c.citations.filter((x) => x.type === 'row')
  const [msg, setMsg] = useState<ReactNode>(null)
  const propose = async () => {
    const body: ProposeInput = {
      action_type: 'ConfirmDataCorrection',
      object_type: 'building_system',
      object_id: c.building_id,
      // numeric columns (install_year, condition) must stay numbers in D1
      params: { system: c.system, field: c.field, old_value: c.table_value, new_value: isNaN(Number(c.doc_value)) ? c.doc_value : Number(c.doc_value) },
      rationale: `${c.system} ${c.field}: consultant report says ${c.doc_value}, systems table says ${c.table_value}. ${c.detail}`,
      evidence_ids: docs.map((x) => x.evidence_id),
    }
    try {
      const run = await api<ActionRun>('/api/actions', body)
      setMsg(<>Proposed as run #{run.run_id}. A data steward or the facilities director (not you) must approve it in <a className="text-accent underline" href="#/approvals">Approvals</a>.</>)
      reload()
    } catch (e) { setMsg(<ErrorNote e={e as Error} />) }
  }
  return (
    <div className="rounded border border-red-200">
      <div className="flex items-center gap-2 border-b border-red-200 bg-red-50/60 px-3 py-1.5">
        <span className="font-semibold">{c.system}</span>
        <span className="text-muted">{c.field.replace('_', ' ')}</span>
        <span className="text-[11px] text-muted">{c.kind.replaceAll('_', ' ')}</span>
        {c.kind === 'doc_vs_table' && (
          <button onClick={propose} className="ml-auto h-7 rounded border border-accent px-2 text-accent hover:bg-blue-50">Propose correction</button>
        )}
      </div>
      <div className="grid grid-cols-2 divide-x divide-red-100">
        <div className="p-3">
          <p className="text-[11px] text-muted">{left}</p>
          <p className="text-[18px] font-semibold"><V p="PUBLIC">{c.doc_value}</V></p>
          {docs.map((x) => x.type === 'doc' && (
            <p key={x.evidence_id} className="mt-1 text-[12px]">“{x.quote}” <Cites cs={[x]} /></p>
          ))}
        </div>
        <div className="p-3">
          <p className="text-[11px] text-muted">{right}</p>
          <p className="text-[18px] font-semibold">{c.table_value}</p>
          <div className="mt-1"><Cites cs={rows} /></div>
        </div>
      </div>
      <p className="border-t border-red-100 px-3 py-1.5 text-[12px]">{c.detail}</p>
      {msg && <div className="border-t border-red-100 px-3 py-1.5 text-[12px]">{msg}</div>}
    </div>
  )
}

// shortcut: no API route lists documents and rule cites carry no URL; these paths copy the `document` rows in data/evidence.sql. Swap for an API lookup if one is added.
const ruleDocs: Record<string, string> = {
  'reg-963cmr2': '/docs/PUBLIC_963_cmr_2_msba_regulations.pdf',
  'guide-soi': '/docs/PUBLIC_msba_statement_of_interest_user_guide.pdf',
  'guide-roundtable': '/docs/PUBLIC_msba_soi_process_roundtable_2025-01.pdf',
  'guide-module3': '/docs/PUBLIC_msba_module3_feasibility.pdf',
}

function Msba({ d }: { d: BuildingDetail }) {
  const open = useContext(CiteCtx)
  const m = d.msba
  return (
    <Card title="MSBA funding pathway" right={<span className="text-[11px] text-muted">Rules as code, each with its citation</span>}>
      {!m?.pathways?.length ? <p className="text-muted">No MSBA check available yet.</p> : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {m.pathways.map((p) => (
            <div key={p.program} className="rounded border border-line p-2">
              <div className="mb-1 flex items-center justify-between"><span className="font-semibold">{p.program}</span><Pill s={p.verdict} /></div>
              <ul className="space-y-1.5">
                {p.rules.map((r, i) => (
                  <li key={i} className="text-[12px]">
                    <span className={r.passed === true ? 'text-emerald-700' : r.passed === false ? 'text-red-700' : 'text-amber-700'}>
                      {r.passed === true ? '✓ ' : r.passed === false ? '✗ ' : '? needs human · '}
                    </span>
                    <span className="font-medium">{r.rule}</span>
                    <span className="block text-muted">{r.detail}</span>
                    {ruleDocs[r.cite.doc_id] && r.cite.page
                      ? <button onClick={() => open({ type: 'doc', evidence_id: '', doc_id: r.cite.doc_id, page: r.cite.page!, quote: '', url: ruleDocs[r.cite.doc_id], label: r.cite.label })}
                          className="text-left text-[11px] text-accent hover:underline">§ {r.cite.label}, p. {r.cite.page}</button>
                      : <span className="text-[11px] text-muted">§ {r.cite.label}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
      {m?.caveat && <p className="mt-2 text-[12px] text-muted">{m.caveat}</p>}
    </Card>
  )
}

function Systems({ d }: { d: BuildingDetail }) {
  const prov = useProv()
  const conflicted = new Set(d.conflicts.map((c) => c.system))
  const h = (label: string, k: string) => <th>{label} <Prov p={prov('building_system', k)} /></th>
  return (
    <Card title="Building systems">
      {d.systems.length === 0 ? <p className="text-muted">No systems rows.</p> : (
        <div className="overflow-x-auto">
          <table className="dense">
            <thead><tr><th>System</th>{h('Installed', 'install_year')}{h('Life', 'expected_life_yrs')}{h('Condition', 'condition')}{h('Deficiency', 'deficiency')}{h('Repair', 'repair_cost_usd')}{h('Replace', 'replacement_cost_usd')}{h('Urgency', 'urgency')}<th>Basis</th></tr></thead>
            <tbody>
              {d.systems.map((s) => (
                <tr key={s.system} id={rowId('building_system', `${s.building_id}/${s.system}`)} className={conflicted.has(s.system) ? 'bg-red-50/60' : ''}>
                  <td className="min-w-[170px] font-medium">{s.system}{conflicted.has(s.system) && <span className="ml-1 text-[11px] text-red-700">conflict</span>}</td>
                  <td>{s.install_year}</td>
                  <td>{s.expected_life_yrs}</td>
                  <td><Cond c={s.condition} /></td>
                  <td className="max-w-[260px] truncate" title={s.deficiency ?? ''}>{s.deficiency}</td>
                  <td>{money(s.repair_cost_usd)}</td>
                  <td>{money(s.replacement_cost_usd)}</td>
                  <td>{s.urgency}</td>
                  <td className="text-[11px] text-muted" title={s.condition_basis ?? ''}>
                    {s.has_real_anchor ? <span className="rounded border border-emerald-300 bg-emerald-50 px-1 text-emerald-800">BuildBPS anchor</span> : s.assessed_by}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

function Findings({ d }: { d: BuildingDetail }) {
  return (
    <Card title={<>Findings from documents <span className="font-normal text-muted">({d.findings.length})</span></>}>
      {d.findings.length === 0 ? <p className="text-muted">No extracted findings yet.</p> : (
        <ul className="divide-y divide-line">
          {d.findings.map((f) => (
            <li key={f.finding_id} className="flex flex-wrap items-center gap-2 py-1.5">
              <span className="w-40 shrink-0 font-medium">{f.system ?? f.kind.replace('minutes_', 'minutes: ')}</span>
              {f.condition != null && <Cond c={f.condition} />}
              {f.install_year != null && <span className="text-muted">installed {f.install_year}</span>}
              {f.life_remaining_pct != null && <span className="text-muted">{Math.round(f.life_remaining_pct)}% life left</span>}
              <span className="min-w-0 flex-1">{f.summary}</span>
              <Prov p={f.provenance} />
              <Pill s={f.status} />
              {f.evidence && <Cites cs={[f.evidence]} />}
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function ClaimList({ claims, body }: { claims: Claim[]; body: string }) {
  if (!claims.length) return <Rich text={body} />
  return (
    <ol className="space-y-1.5">
      {claims.map((c, i) => (
        <li key={i} className="flex flex-wrap items-baseline gap-1.5">
          <Prov p={c.provenance} /> <Rich text={c.text} /> <Cites cs={c.citations} />
        </li>
      ))}
    </ol>
  )
}

function Briefs({ d, reload }: { d: BuildingDetail; reload: () => void }) {
  const [busy, setBusy] = useState<string | null>(null)
  const [err, setErr] = useState<Error | null>(null)
  const [fresh, setFresh] = useState<BriefReply[]>([])
  const draft = async (audience: 'committee' | 'family') => {
    setBusy(audience); setErr(null)
    try {
      const r = await api<BriefReply>('/api/agent/brief', { building_id: d.building.building_id, audience })
      setFresh((f) => [r, ...f]); reload()
    } catch (e) { setErr(e as Error) } finally { setBusy(null) }
  }
  const known = new Set(d.briefs.map((b) => b.brief_id))
  const all = [
    ...fresh.filter((r) => !known.has(r.brief_id)).map((r) => ({ brief_id: r.brief_id, audience: '', status: 'draft', run_id: r.run_id, model_id: r.model, created_at: 'just now', claims: r.claims, body: r.body_md })),
    ...d.briefs.map((b) => ({ ...b, claims: parseClaims(b.claims_json), body: b.body_md })),
  ]
  return (
    <Card title="Briefs" right={
      <div className="flex gap-2">
        <button disabled={!!busy} onClick={() => draft('committee')} className="h-7 rounded border border-ai/50 bg-violet-50 px-2 text-ai disabled:opacity-50">Draft committee brief</button>
        <button disabled={!!busy} onClick={() => draft('family')} className="h-7 rounded border border-ai/50 bg-violet-50 px-2 text-ai disabled:opacity-50">Draft family version</button>
      </div>
    }>
      {busy && <p className="mb-2 text-ai">Desk AI (Grok) is drafting the {busy} brief from the evidence… this can take up to a minute.</p>}
      {err && <ErrorNote e={err} />}
      {all.length === 0 && !busy && <p className="text-muted">No briefs yet. Drafts are AI-written, every sentence tagged PUBLIC / DERIVED / SIMULATED, and need human approval before use.</p>}
      <div className="space-y-3">
        {all.map((b) => {
          const run = d.actions.find((a) => a.run_id === b.run_id)
          return (
            <div key={b.brief_id} className="rounded border border-l-4 border-line border-l-ai p-3">
              <div className="mb-2 flex flex-wrap items-center gap-2 text-[12px]">
                <span className="font-semibold">Brief #{b.brief_id}{b.audience && ` · ${b.audience}`}</span>
                <Pill s={b.status} />
                <span className="text-ai">AI draft · {b.model_id}</span>
                <span className="ml-auto text-muted">{b.created_at}</span>
                <button onClick={() => print()} className="text-accent hover:underline">Print</button>
              </div>
              <ClaimList claims={b.claims} body={b.body} />
              {run ? <RunCard run={run} onDone={reload} /> : b.run_id ? <p className="mt-2 text-[12px]">Approval request #{b.run_id} is in <a className="text-accent underline" href="#/approvals">Approvals</a>.</p> : null}
            </div>
          )
        })}
      </div>
    </Card>
  )
}

function Actions({ runs, reload }: { runs: ActionRun[]; reload: () => void }) {
  return (
    <Card title={<>Actions on this building <span className="font-normal text-muted">({runs.length})</span></>}>
      {runs.length === 0 ? <p className="text-muted">Nothing proposed yet. The AI can only propose; a person with the right role approves.</p> : (
        <div className="space-y-2">{runs.map((r) => <RunCard key={r.run_id} run={r} onDone={reload} />)}</div>
      )}
    </Card>
  )
}

function WorkOrders({ d }: { d: BuildingDetail }) {
  const prov = useProv()
  const w = d.work_orders
  const p = prov('work_order', 'status')
  const max = Math.max(1, ...(w?.by_trade ?? []).map((t) => t.n))
  if (!w) return null
  return (
    <Card id={rowId('work_order', d.building.building_id!)} title={<>Work orders <Prov p={p} /></>}>
      <div className="mb-2 flex gap-4">
        <div><p className="text-[11px] text-muted">Total</p><p className="text-[16px] font-semibold">{num(w.total)}</p></div>
        <div><p className="text-[11px] text-muted">Open</p><p className="text-[16px] font-semibold">{num(w.open)}</p></div>
        <div><p className="text-[11px] text-muted">Heating lockouts, 24 mo</p><p className={`text-[16px] font-semibold ${w.heating_lockouts_24mo >= 5 ? 'text-red-700' : ''}`}>{w.heating_lockouts_24mo}</p></div>
      </div>
      <ul className="space-y-0.5">
        {w.by_trade.slice(0, 8).map((t) => (
          <li key={t.trade} className="flex items-center gap-2 text-[12px]">
            <span className="w-28 truncate">{t.trade}</span>
            <span className="h-2 rounded-sm bg-slate-400" style={{ width: `${(100 * t.n) / max}%`, maxWidth: 180 }} />
            <span className="tabular-nums text-muted">{t.n}</span>
          </li>
        ))}
      </ul>
      {w.recent.length > 0 && (
        <details className="mt-2">
          <summary className="cursor-pointer text-accent">Recent ({w.recent.length})</summary>
          <table className="dense mt-1"><tbody>
            {w.recent.map((r) => <tr key={r.wo_id}><td className="whitespace-nowrap">{r.opened?.slice(0, 10)}</td><td>{r.trade}</td><td>{r.description}</td><td>{r.status}</td></tr>)}
          </tbody></table>
        </details>
      )}
    </Card>
  )
}

function Money({ d }: { d: BuildingDetail }) {
  const prov = useProv()
  return (
    <Card title="Money">
      <p className="mb-1 text-[11px] font-semibold uppercase text-muted">Capital plan projects <Prov p={prov('capital_project', 'total_budget_usd')} /></p>
      {d.capital_projects.length === 0 ? <p className="text-muted">None matched to this building.</p> : (
        <table className="dense"><tbody>
          {d.capital_projects.map((c) => (
            <tr key={`${c.fiscal_year}-${c.project_number}`}>
              <td>FY{String(c.fiscal_year).slice(-2)}</td>
              <td>{c.title}{c.raw_rows > 1 && <span className="ml-1 text-[11px] text-amber-700" title="Duplicate rows in the published plan were merged">({c.raw_rows} rows merged)</span>}</td>
              <td className="text-right">{money(c.total_budget_usd)}</td>
            </tr>
          ))}
        </tbody></table>
      )}
      <p className="mb-1 mt-3 text-[11px] font-semibold uppercase text-muted">Cost options <Prov p={prov('cost_option', 'cost_low_usd')} /></p>
      {d.cost_options.length === 0 ? <p className="text-muted">No cost options.</p> : (
        <table className="dense"><tbody>
          {d.cost_options.map((o) => (
            <tr key={o.option}>
              <td className="font-medium">{o.option}</td>
              <td>{money(o.cost_low_usd)}–{money(o.cost_high_usd)}</td>
              <td className="text-muted">{o.years_low}–{o.years_high} yrs</td>
              <td className="text-[11px] text-muted">{o.msba_path}</td>
            </tr>
          ))}
        </tbody></table>
      )}
      {d.msba_projects.length > 0 && (
        <>
          <p className="mb-1 mt-3 text-[11px] font-semibold uppercase text-muted">MSBA history <Prov p={prov('msba_project', 'phase')} /></p>
          <ul className="text-[12px]">{d.msba_projects.map((m) => <li key={m.msba_id}>{m.project_type} · {m.phase} {m.scope && `· ${m.scope}`}</li>)}</ul>
        </>
      )}
    </Card>
  )
}

function Enrollment({ d }: { d: BuildingDetail }) {
  const prov = useProv()
  if (!d.enrollment.length && !d.projection.length) return null
  return (
    <Card title={<>Enrollment <Prov p={prov('enrollment', 'total')} /></>}>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12px]">
        {d.enrollment.slice(-6).map((e) => <span key={e.sy}><span className="text-muted">SY{e.sy}</span> {num(e.total)}</span>)}
      </div>
      {d.projection.length > 0 && (
        <p className="mt-1 text-[12px]"><span className="text-muted">Projected <Prov p={prov('enrollment_projection', 'projected')} />:</span>{' '}
          {d.projection.map((p) => `${p.school_year} ${num(p.projected)}`).join(' · ')}</p>
      )}
    </Card>
  )
}
