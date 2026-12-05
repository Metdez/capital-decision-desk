import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, useApi, type BuildingRow, type Conflict, type Fact, type MsbaCheck, type Provenance } from './api'
import { Card, Icon, Load, Pill, Prov, V, money, num, rowId, useProv } from './ui'

const kindLabel: Record<string, string> = {
  doc_vs_table: 'consultant report vs systems table',
  workorders_vs_doc: 'work orders vs consultant report',
  request_vs_rules: 'committee request vs MSBA rules',
}

/** MSBA checks for a handful of buildings (one request each); missing ones stay missing. */
function useMsba(ids: string[]) {
  const key = ids.join(',')
  const [m, setM] = useState<Record<string, MsbaCheck>>({})
  useEffect(() => {
    let live = true
    Promise.allSettled(key.split(',').filter(Boolean).map((id) => api<MsbaCheck>(`/api/msba/${id}`))).then((rs) => {
      if (live) setM(Object.fromEntries(rs.flatMap((r) => (r.status === 'fulfilled' ? [[r.value.building_id, r.value]] : []))))
    })
    return () => { live = false }
  }, [key])
  return m
}

export default function Desk() {
  const b = useApi<BuildingRow[]>('/api/buildings')
  const c = useApi<Conflict[]>('/api/conflicts')
  const f = useApi<Fact[]>('/api/facts')
  const rows = b.data ?? []
  // MSBA is checked for the featured buildings and any building whose sources disagree (one call each, not 141)
  const checkIds = rows.filter((r) => r.featured || (r.conflict_count ?? 0) > 0).map((r) => r.building_id)
  const msba = useMsba(checkIds)
  return (
    <div className="space-y-4">
      <Load q={b}>{(rows) => <Headline rows={rows} conflicts={c.data} />}</Load>
      <Kpis rows={b.data} conflicts={c.data} facts={f.data} msba={msba} />
      {f.data && f.data.length > 0 && <FactList facts={f.data} />}
      <Card title="All BPS buildings">
        <Load q={b} empty={(d) => d.length === 0}>{(rows) => <BuildingTable rows={rows} msba={msba} />}</Load>
      </Card>
    </div>
  )
}

function Headline({ rows, conflicts }: { rows: BuildingRow[]; conflicts?: Conflict[] }) {
  const n = rows.filter((r) => (r.conflict_count ?? 0) > 0).length
  const kinds = [...new Set((conflicts ?? []).map((x) => x.kind))].map((k) => [k, conflicts!.filter((x) => x.kind === k).length] as const)
  return (
    <div>
      <h1 className="text-[22px] font-semibold tracking-tight">
        {n ? `${n} building${n > 1 ? 's' : ''} need${n > 1 ? '' : 's'} a decision before the School Committee` : 'No building has conflicting sources right now'}
      </h1>
      <p className="mt-0.5 text-muted">{n ? 'Their sources disagree. Open one to see each side, cited to the page.' : 'Every building’s documents agree with the tables the desk loaded.'}</p>
      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[12px]">
        {kinds.map(([k, xs]) => (
          <span key={k} className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 leading-6 text-red-800">
            <span className="h-1.5 w-1.5 rounded-full bg-red-600" />{xs} {kindLabel[k] ?? k.replaceAll('_', ' ')}
          </span>
        ))}
        <span className="inline-flex items-center gap-1 text-[11px] text-muted"><Prov p="SIMULATED" /> condition reports, minutes, systems table and work orders are organizer-simulated, not real BPS records</span>
      </div>
    </div>
  )
}

function Kpi({ label, children, sub, p }: { label: string; children: ReactNode; sub?: ReactNode; p?: Provenance }) {
  return (
    <div className="min-w-0 px-4 py-3">
      <p className="flex items-center gap-1 text-[11px] font-medium text-muted">{label} <Prov p={p} /></p>
      <p className="mt-0.5 text-[22px] font-semibold tabular-nums leading-tight">{children ?? <span className="text-muted">—</span>}</p>
      {sub && <p className="mt-0.5 text-[11px] text-muted">{sub}</p>}
    </div>
  )
}

function Kpis({ rows, conflicts, facts, msba }: { rows?: BuildingRow[]; conflicts?: Conflict[]; facts?: Fact[]; msba: Record<string, MsbaCheck> }) {
  const prov = useProv()
  const fact = (id: string) => facts?.find((x) => x.fact_id === id)
  const raw = fact('capital_fy27_bps_raw_total'), dedup = fact('capital_fy27_bps_dedup_total')
  const rawRows = fact('capital_fy27_bps_raw_rows'), projects = fact('capital_fy27_bps_projects')
  const open = rows?.reduce((s, r) => s + (r.open_work_orders ?? 0), 0)
  const verdicts = Object.values(msba).flatMap((m) => m.pathways)
  const human = verdicts.filter((p) => p.verdict === 'needs_human').length
  return (
    <div className="grid grid-cols-2 divide-line rounded-md border border-line bg-white md:grid-cols-5 md:divide-x">
      <Kpi label="Buildings" p="DERIVED" sub={rows && `${rows.filter((r) => r.featured).length} featured for this exercise`}>{rows && num(rows.length)}</Kpi>
      <Kpi label="FY27 capital plan, counted once" p={dedup?.provenance}
        sub={raw && <>published sum <span className="line-through">{money(raw.value_num)}</span> <Prov p={raw.provenance} />{rawRows && projects && <> · {rawRows.value_num} rows → {projects.value_num} projects</>}</>}>
        {dedup ? money(dedup.value_num) : facts && <span className="text-[13px] font-normal text-muted">not in /api/facts</span>}
      </Kpi>
      <Kpi label="Open work orders" p={prov('work_order', 'status')} sub={rows && `across ${rows.filter((r) => (r.open_work_orders ?? 0) > 0).length} buildings`}>{open != null && num(open)}</Kpi>
      <Kpi label="Source conflicts" p="DERIVED" sub={conflicts && `${conflicts.filter((x) => x.kind === 'doc_vs_table').length} report vs systems table`}>
        {conflicts && <span className={conflicts.length ? 'text-red-700' : ''}>{conflicts.length}</span>}
      </Kpi>
      <Kpi label="MSBA calls that need a person" p="DERIVED" sub={verdicts.length ? `of ${verdicts.length} pathway checks on ${Object.keys(msba).length} buildings` : undefined}>
        {verdicts.length ? <span className="text-amber-800">{human}</span> : null}
      </Kpi>
    </div>
  )
}

function FactList({ facts }: { facts: Fact[] }) {
  const fmt = (f: Fact) =>
    f.value_text ?? (f.value_num == null ? null : /usd|total|budget|cost/i.test(f.fact_id) ? money(f.value_num) : num(f.value_num))
  return (
    <details className="rounded-md border border-line bg-white px-3 py-2">
      <summary className="cursor-pointer text-accent">{facts.length} numbers the desk checked against the sources</summary>
      <table className="dense mt-2">
        <thead><tr><th>Number</th><th className="text-right">Value</th><th>Source</th><th>Note</th></tr></thead>
        <tbody>
          {facts.map((f) => (
            <tr key={f.fact_id} id={rowId('fact', f.fact_id)}>
              <td>{f.label}</td>
              <td className="whitespace-nowrap text-right font-semibold"><V p={f.provenance}>{fmt(f)}</V></td>
              <td className="text-[11px] text-muted">{f.source}</td>
              <td className="text-[11px] text-muted">{f.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}

type Col = { k: keyof BuildingRow; label: string; fmt?: (r: BuildingRow) => ReactNode; p?: Provenance | 'col' }
const cols: Col[] = [
  { k: 'neighborhood', label: 'Neighborhood', p: 'col' },
  { k: 'typology', label: 'Type', p: 'col' },
  { k: 'year_built', label: 'Built', p: 'col' },
  { k: 'enrollment_sy2026', label: 'Enrolled', fmt: (r) => num(r.enrollment_sy2026), p: 'col' },
  { k: 'design_capacity_sim', label: 'Capacity', fmt: (r) => num(r.design_capacity_sim), p: 'col' },
  { k: 'fci_sim', label: 'FCI', fmt: (r) => r.fci_sim?.toFixed(2), p: 'col' },
  { k: 'conflict_count', label: 'Conflicts', p: 'DERIVED' },
  { k: 'open_work_orders', label: 'Open WOs', p: 'SIMULATED' },
  { k: 'capital_fy27_usd', label: 'FY27 capital', fmt: (r) => money(r.capital_fy27_usd), p: 'DERIVED' },
]

const chips: [string, string, (r: BuildingRow) => boolean][] = [
  ['all', 'All', () => true],
  ['conflict', 'Sources disagree', (r) => (r.conflict_count ?? 0) > 0],
  ['featured', 'Featured', (r) => !!r.featured],
  ['over', 'Over capacity', (r) => r.enrollment_sy2026 != null && r.design_capacity_sim != null && r.enrollment_sy2026 > r.design_capacity_sim],
]

function BuildingTable({ rows, msba }: { rows: BuildingRow[]; msba: Record<string, MsbaCheck> }) {
  const prov = useProv()
  const [sort, setSort] = useState<{ k: keyof BuildingRow; dir: 1 | -1 } | null>(null)
  const [text, setText] = useState('')
  const [chip, setChip] = useState('all')
  const shown = useMemo(() => {
    const t = text.toLowerCase()
    const test = chips.find((c) => c[0] === chip)![2]
    return rows
      .filter((r) => test(r) && (!t || [r.building_id, r.name, r.neighborhood, r.typology].some((v) => v?.toLowerCase().includes(t))))
      .sort((a, b) => {
        // default: buildings whose sources disagree first, then featured
        if (!sort) return (b.conflict_count ?? 0) - (a.conflict_count ?? 0) || b.featured - a.featured
        const x = a[sort.k], y = b[sort.k]
        if (x == null) return 1
        if (y == null) return -1
        return (x < y ? -1 : x > y ? 1 : 0) * sort.dir
      })
  }, [rows, text, chip, sort])
  const th = (k: keyof BuildingRow, label: string, p?: Provenance) => (
    <th key={k} aria-sort={sort?.k === k ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}>
      <button onClick={() => setSort((s) => ({ k, dir: s?.k === k ? (-s.dir as 1 | -1) : -1 }))} className="inline-flex items-center gap-1 hover:text-ink">
        {label}{sort?.k === k ? (sort.dir === 1 ? ' ▲' : ' ▼') : ''}
      </button>{' '}<Prov p={p} />
    </th>
  )
  return (
    <>
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        {chips.map(([id, label, test]) => (
          <button key={id} onClick={() => setChip(id)} aria-pressed={chip === id}
            className={`h-7 rounded-full border px-3 text-[12px] ${chip === id ? 'border-accent bg-blue-50 font-medium text-accent' : 'border-line text-muted hover:text-ink'}`}>
            {label} <span className="tabular-nums">{rows.filter(test).length}</span>
          </button>
        ))}
        <label className="ml-auto flex h-7 w-72 items-center gap-1.5 rounded border border-line px-2 text-muted">
          <Icon n="search" />
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Search name, ID, neighborhood" aria-label="Search buildings"
            className="h-full min-w-0 flex-1 bg-transparent text-ink outline-none" />
        </label>
      </div>
      <div className="overflow-x-auto">
        <table className="dense">
          <thead>
            <tr>
              <th>Status</th>
              {th('name', 'Building')}
              {cols.map((c) => th(c.k, c.label, c.p === 'col' ? prov('building', c.k) : c.p))}
              <th>MSBA Accelerated Repair</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => {
              const conflicted = (r.conflict_count ?? 0) > 0
              const ar = msba[r.building_id]?.pathways.find((p) => p.program === 'Accelerated Repair')
              return (
                <tr key={r.building_id} className={conflicted ? 'bg-red-50/50' : ''}>
                  <td className="whitespace-nowrap">
                    {conflicted
                      ? <span className="inline-flex items-center gap-1.5 text-red-800"><span className="h-2 w-2 rounded-full bg-red-600" />Sources disagree</span>
                      : <span className="inline-flex items-center gap-1.5 text-muted"><span className="h-2 w-2 rounded-full bg-slate-300" />No conflict</span>}
                  </td>
                  <td className="min-w-[220px]">
                    <a href={`#/b/${r.building_id}`} className="font-medium text-accent hover:underline">{r.name ?? r.building_id}</a>
                    <span className="ml-1.5 whitespace-nowrap font-mono text-[11px] text-muted">{r.building_id}</span>
                    {!!r.featured && <span className="ml-1.5 rounded border border-line px-1 text-[10px] text-muted">featured</span>}
                  </td>
                  {cols.map((c) => (
                    <td key={c.k} className={c.k === 'neighborhood' || c.k === 'typology' ? 'whitespace-nowrap text-muted' : ''}>
                      {c.k === 'conflict_count' && conflicted ? <span className="font-semibold text-red-700">{r.conflict_count}</span>
                        : c.fmt ? c.fmt(r) : r[c.k] == null ? '' : String(r[c.k])}
                    </td>
                  ))}
                  <td>{ar ? <Pill s={ar.verdict} /> : <span className="text-[11px] text-muted">not checked</span>}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {shown.length === 0 && <p className="py-4 text-center text-muted">No buildings match.</p>}
      </div>
    </>
  )
}
