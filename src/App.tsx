import { useEffect, useState } from 'react'
import { useApi, type DocCitation, type Meta } from './api'
import { CiteCtx, MetaCtx } from './ui'
import Desk from './Desk'
import BuildingPage from './Building'
import { Approvals, AuditLog } from './Inbox'
import Ask from './Ask'

function useHash() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const f = () => setHash(location.hash)
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  return hash
}

export default function App() {
  const hash = useHash()
  const [, page = '', id] = hash.split('/') // '#/b/BPS-049' -> ['#', 'b', 'BPS-049']
  const [actor, setActor] = useState(() => localStorage.getItem('actor_id') || 'director')
  const meta = useApi<Meta>('/api/meta')
  const [cite, setCite] = useState<DocCitation | null>(null)
  const [askOpen, setAskOpen] = useState(false)
  const buildingId = page === 'b' ? decodeURIComponent(id ?? '') : undefined

  const pickActor = (a: string) => { localStorage.setItem('actor_id', a); setActor(a) }
  const nav = (href: string, label: string, on: boolean) => (
    <a href={href} className={`rounded px-2 py-1 ${on ? 'bg-blue-50 font-medium text-accent' : 'text-muted hover:text-ink'}`}>{label}</a>
  )
  const people = meta.data?.actors.filter((a) => a.kind === 'person') ?? []

  return (
    <MetaCtx.Provider value={meta.data ?? { actors: [], action_types: [], property_defs: [] }}>
      <CiteCtx.Provider value={setCite}>
        <div className="min-h-screen">
          <header className="sticky top-0 z-30 flex h-11 items-center gap-3 border-b border-line bg-white px-4">
            <a href="#/" className="font-semibold tracking-tight">Capital Decision Desk</a>
            <span className="text-[11px] text-muted">Boston Public Schools · facilities</span>
            <nav className="ml-4 flex gap-1">
              {nav('#/', 'Desk', page === '' || page === 'b')}
              {nav('#/approvals', 'Approvals', page === 'approvals')}
              {nav('#/audit', 'Audit log', page === 'audit')}
            </nav>
            <div className="ml-auto flex items-center gap-2">
              <button onClick={() => setAskOpen((o) => !o)} className="h-7 rounded border border-ai/40 bg-violet-50 px-3 font-medium text-ai hover:bg-violet-100">
                Ask the desk
              </button>
              <label className="flex items-center gap-1 text-[12px] text-muted">
                Acting as
                <select value={actor} onChange={(e) => pickActor(e.target.value)} className="h-7 rounded border border-line bg-white px-1 text-ink">
                  {people.length === 0 && <option value={actor}>{actor}</option>}
                  {people.map((a) => <option key={a.actor_id} value={a.actor_id}>{a.display_name}</option>)}
                </select>
              </label>
            </div>
          </header>

          {/* key on actor: switching persona refetches everything as that user */}
          <main key={actor} className={`mx-auto max-w-[1400px] p-4 ${askOpen ? 'mr-[440px]' : ''}`}>
            {page === 'b' && buildingId ? <BuildingPage id={buildingId} />
              : page === 'approvals' ? <Approvals />
              : page === 'audit' ? <AuditLog />
              : <Desk />}
          </main>

          {askOpen && <Ask key={buildingId ?? 'all'} buildingId={buildingId} onClose={() => setAskOpen(false)} />}
          {cite && <CiteDrawer c={cite} onClose={() => setCite(null)} />}
        </div>
      </CiteCtx.Provider>
    </MetaCtx.Provider>
  )
}

function CiteDrawer({ c, onClose }: { c: DocCitation; onClose: () => void }) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [onClose])
  const src = `${c.url}#page=${c.page}`
  return (
    <aside role="dialog" aria-label="Source document" className="fixed inset-y-0 right-0 z-50 flex w-[min(720px,100vw)] flex-col border-l border-line bg-white shadow-2xl">
      <header className="flex items-center gap-2 border-b border-line px-3 py-2">
        <span className="font-semibold">{c.doc_id}</span>
        <span className="text-muted">page {c.page}</span>
        <a href={src} target="_blank" rel="noreferrer" className="ml-auto text-accent hover:underline">Open PDF</a>
        <button onClick={onClose} aria-label="Close" className="rounded px-2 text-lg leading-none text-muted hover:text-ink">×</button>
      </header>
      <div className="border-b border-line bg-amber-50/50 p-3">
        <p className="mb-1 text-[11px] font-semibold uppercase text-muted">Exact quote on this page</p>
        <blockquote className="text-[14px]"><mark>{c.quote}</mark></blockquote>
      </div>
      <iframe key={src} src={src} title={`${c.doc_id} page ${c.page}`} className="flex-1" />
    </aside>
  )
}
