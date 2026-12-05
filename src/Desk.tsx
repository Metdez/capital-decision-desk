import { useMemo, useState, type ReactNode } from 'react'
import { useApi, type BuildingRow, type Fact, type MsbaCheck } from './api'
import { Card, Load, Pill, Prov, V, money, num, useProv } from './ui'

export default function Desk() {
  const q = useApi<BuildingRow[]>('/api/buildings')
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_340px]">
        <div>
          <h1 className="mb-2 text-[15px] font-semibold">Featured buildings — where the sources disagree</h1>
          <Load q={q} empty={(d) => d.length === 0}>
            {(rows) => (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {rows.filter((r) => r.featured).map((r) => <Featured key={r.building_id} b={r} />)}
              </div>
            )}
          </Load>
        </div>
        <Facts />
      </div>
      <Card title="All BPS buildings">
        <Load q={q} empty={(d) => d.length === 0}>{(rows) => <BuildingTable rows={rows} />}</Load>
      </Card>
    </div>
  )
}

function Featured({ b }: { b: BuildingRow }) {
  const prov = useProv()
  const msba = useApi<MsbaCheck>(`/api/msba/${b.building_id}`)
  const pct = b.enrollment_sy2026 && b.design_capacity_sim ? Math.round((100 * b.enrollment_sy2026) / b.design_capacity_sim) : null
  return (
    <a href={`#/b/${b.building_id}`} className="block rounded-md border border-line bg-white p-3 hover:border-accent">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-semibold">{b.name}</span>
        <span className="font-mono text-[11px] text-muted">{b.building_id}</span>
      </div>
      <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[12px]">
        <dt className="text-muted">Built</dt><dd><V p={prov('building', 'year_built')}>{b.year_built}</V></dd>
        <dt className="text-muted">Enrolled / capacity</dt>
        <dd className="flex flex-wrap gap-1">
          <V p={prov('building', 'enrollment_sy2026')}>{num(b.enrollment_sy2026)}</V>/
          <V p={prov('building', 'design_capacity_sim')}>{num(b.design_capacity_sim)}</V>
          {pct != null && <span className={pct > 115 || pct < 60 ? 'font-semibold text-red-700' : ''}>{pct}%</span>}
        </dd>
        <dt className="text-muted">Conflicts</dt>
        <dd><V p="DERIVED"><span className={b.conflict_count ? 'font-semibold text-red-700' : ''}>{b.conflict_count ?? 0}</span></V></dd>
        <dt className="text-muted">Critical systems</dt><dd><V p="DERIVED">{b.critical_systems ?? 0}</V></dd>
      </dl>
      <div className="mt-2 border-t border-line pt-2 text-[12px]">
        <span className="text-muted">MSBA: </span>
        {msba.data ? (
          <span className="inline-flex flex-wrap gap-1">
            {msba.data.pathways.map((p) => <span key={p.program}>{p.program} <Pill s={p.verdict} /></span>)}
          </span>
        ) : <span className="text-muted">{msba.error ? 'not available yet' : 'checking…'}</span>}
      </div>
    </a>
  )
}

function Facts() {
  const q = useApi<Fact[]>('/api/facts')
  const fmt = (f: Fact) =>
    f.value_text ?? (f.value_num == null ? '—' : /usd|\$|budget|cost|dollar/i.test(f.fact_id + f.label) ? money(f.value_num) : num(f.value_num))
  const list = (facts: Fact[]) => (
    <ul className="space-y-2">
      {facts.map((f) => (
        <li key={f.fact_id}>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-muted">{f.label}</span>
            <V p={f.provenance}><span className="whitespace-nowrap text-[14px] font-semibold">{fmt(f)}</span></V>
          </div>
          {(f.note || f.source) && <p className="text-[11px] text-muted">{f.note}{f.note && f.source ? ' · ' : ''}{f.source}</p>}
        </li>
      ))}
    </ul>
  )
  return (
    <Card title="Capital plan, corrected">
      <Load q={q} empty={(d) => d.length === 0}>
        {(facts) => {
          // headline = the FY27 capital plan facts; everything else stays one click away
          const head = facts.filter((f) => f.fact_id.startsWith('capital_fy27')).sort((a, b) => Number(b.fact_id.includes('raw')) - Number(a.fact_id.includes('raw')))
          const rest = facts.filter((f) => !f.fact_id.startsWith('capital_fy27'))
          return (
            <>
              {list(head.length ? head : facts)}
              {head.length > 0 && rest.length > 0 && (
                <details className="mt-3 border-t border-line pt-2">
                  <summary className="cursor-pointer text-accent">{rest.length} more numbers checked against the sources</summary>
                  <div className="mt-2">{list(rest)}</div>
                </details>
              )}
            </>
          )
        }}
      </Load>
    </Card>
  )
}

type Col = { k: keyof BuildingRow; label: string; fmt?: (r: BuildingRow) => ReactNode }
const cols: Col[] = [
  { k: 'building_id', label: 'ID' },
  { k: 'name', label: 'Name' },
  { k: 'neighborhood', label: 'Neighborhood' },
  { k: 'typology', label: 'Type' },
  { k: 'year_built', label: 'Built' },
  { k: 'enrollment_sy2026', label: 'Enrolled', fmt: (r) => num(r.enrollment_sy2026) },
  { k: 'design_capacity_sim', label: 'Capacity', fmt: (r) => num(r.design_capacity_sim) },
  { k: 'fci_sim', label: 'FCI', fmt: (r) => r.fci_sim?.toFixed(2) },
  { k: 'condition_2015', label: 'Cond. 2015' },
  { k: 'conflict_count', label: 'Conflicts' },
  { k: 'critical_systems', label: 'Critical' },
  { k: 'open_work_orders', label: 'Open WOs' },
  { k: 'capital_fy27_usd', label: 'FY27 capital', fmt: (r) => money(r.capital_fy27_usd) },
]

function BuildingTable({ rows }: { rows: BuildingRow[] }) {
  const prov = useProv()
  const [sort, setSort] = useState<{ k: keyof BuildingRow; dir: 1 | -1 }>({ k: 'conflict_count', dir: -1 })
  const [text, setText] = useState('')
  const [onlyConflicts, setOnlyConflicts] = useState(false)
  const shown = useMemo(() => {
    const t = text.toLowerCase()
    return rows
      .filter((r) => !t || [r.building_id, r.name, r.neighborhood, r.typology].some((v) => v?.toLowerCase().includes(t)))
      .filter((r) => !onlyConflicts || (r.conflict_count ?? 0) > 0)
      .sort((a, b) => {
        const x = a[sort.k], y = b[sort.k]
        if (x == null) return 1
        if (y == null) return -1
        return (x < y ? -1 : x > y ? 1 : 0) * sort.dir
      })
  }, [rows, text, onlyConflicts, sort])
  // derived columns are computed by the API; everything else takes its provenance from property_def
  const colProv = (k: string) => (['conflict_count', 'critical_systems', 'open_work_orders', 'capital_fy27_usd'].includes(k) ? 'DERIVED' : prov('building', k))
  return (
    <>
      <div className="mb-2 flex items-center gap-3">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Filter by name, ID, neighborhood…" aria-label="Filter buildings"
          className="h-7 w-72 rounded border border-line px-2" />
        <label className="flex items-center gap-1"><input type="checkbox" checked={onlyConflicts} onChange={(e) => setOnlyConflicts(e.target.checked)} /> Only with conflicts</label>
        <span className="ml-auto text-muted">{shown.length} of {rows.length}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="dense">
          <thead>
            <tr>
              {cols.map((c) => (
                <th key={c.k} aria-sort={sort.k === c.k ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}>
                  <button onClick={() => setSort((s) => ({ k: c.k, dir: s.k === c.k ? (-s.dir as 1 | -1) : -1 }))} className="inline-flex items-center gap-1 hover:text-ink">
                    {c.label}{sort.k === c.k ? (sort.dir === 1 ? ' ▲' : ' ▼') : ''}
                  </button>{' '}
                  {c.k !== 'building_id' && c.k !== 'name' && <Prov p={colProv(c.k)} />}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.building_id} className={r.featured ? 'bg-blue-50/40' : ''}>
                {cols.map((c) => (
                  <td key={c.k} className={c.k === 'building_id' ? 'whitespace-nowrap font-mono text-[11px]' : c.k === 'name' ? 'min-w-[200px]' : ''}>
                    {c.k === 'name' ? <a href={`#/b/${r.building_id}`} className="text-accent hover:underline">{r.name}</a>
                      : c.k === 'conflict_count' && r.conflict_count ? <span className="font-semibold text-red-700">{r.conflict_count}</span>
                      : c.fmt ? c.fmt(r) : String(r[c.k] ?? '')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
