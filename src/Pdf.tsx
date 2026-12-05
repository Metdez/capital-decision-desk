// Citation viewer: renders the cited PDF page with PDF.js (canvas + text layer) and highlights the exact quote.
import { useEffect, useRef, useState } from 'react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import type { DocCitation } from './api'

const norm = (s: string) => s.normalize('NFKC').toLowerCase().replace(/\s+/g, '')

/** Indexes of the text items that cover `quote`, matched ignoring case and whitespace. [] when the quote is not on the page. */
export function quoteItems(items: string[], quote: string): number[] {
  const q = norm(quote)
  if (!q) return []
  let text = ''
  const owner: number[] = []
  items.forEach((s, i) => {
    const n = norm(s)
    text += n
    for (let k = 0; k < n.length; k++) owner.push(i)
  })
  const at = text.indexOf(q)
  return at < 0 ? [] : [...new Set(owner.slice(at, at + q.length))]
}

const docs: Record<string, Promise<PDFDocumentProxy>> = {}

export type Cite = DocCitation & { label?: string }

export default function CiteDrawer({ c, onClose }: { c: Cite; onClose: () => void }) {
  const base = c.url.split('#')[0]
  const [page, setPage] = useState(c.page)
  const [pages, setPages] = useState<number>()
  const [found, setFound] = useState<boolean | null>(null) // null = still rendering, or not the cited page
  const [err, setErr] = useState<string | null>(null)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const f = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [onClose])

  useEffect(() => {
    let dead = false
    const el = box.current!
    el.replaceChildren()
    setFound(null); setErr(null)
    ;(async () => {
      const pdfjs = await import('pdfjs-dist')
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl
      const doc = await (docs[base] ??= pdfjs.getDocument({ url: base }).promise)
      if (dead) return
      setPages(doc.numPages)
      const p = await doc.getPage(Math.min(Math.max(page, 1), doc.numPages))
      const scale = (el.clientWidth - 2) / p.getViewport({ scale: 1 }).width
      const vp = p.getViewport({ scale })
      const ratio = devicePixelRatio || 1
      const canvas = document.createElement('canvas')
      canvas.width = Math.floor(vp.width * ratio)
      canvas.height = Math.floor(vp.height * ratio)
      Object.assign(canvas.style, { width: `${vp.width}px`, height: `${vp.height}px`, display: 'block' })
      const layer = document.createElement('div')
      layer.className = 'textLayer'
      const sheet = document.createElement('div')
      sheet.className = 'pdf-page'
      sheet.style.setProperty('--total-scale-factor', String(scale))
      Object.assign(sheet.style, { width: `${vp.width}px`, height: `${vp.height}px` })
      sheet.append(canvas, layer)
      if (dead) return
      el.append(sheet)
      await p.render({ canvas, canvasContext: canvas.getContext('2d')!, viewport: vp, transform: ratio === 1 ? undefined : [ratio, 0, 0, ratio, 0, 0] }).promise
      const tl = new pdfjs.TextLayer({ textContentSource: await p.getTextContent(), container: layer, viewport: vp })
      await tl.render()
      if (dead || page !== c.page || !c.quote) return
      const hits = quoteItems(tl.textContentItemsStr, c.quote)
      hits.forEach((i) => tl.textDivs[i]?.classList.add('mark'))
      setFound(hits.length > 0)
      tl.textDivs[hits[0]]?.scrollIntoView({ block: 'center' })
    })().catch((e) => {
      delete docs[base] // let the next open retry instead of replaying a failed load
      if (!dead) setErr(String((e as Error)?.message ?? e))
    })
    return () => { dead = true }
  }, [base, page, c.page, c.quote])

  const btn = 'h-7 rounded border border-line px-2 disabled:opacity-40'
  return (
    <aside role="dialog" aria-label="Source document" className="fixed inset-y-0 right-0 z-50 flex w-[min(760px,100vw)] flex-col border-l border-line bg-white shadow-2xl">
      <header className="flex items-center gap-2 border-b border-line px-3 py-2">
        <span className="font-semibold">{c.doc_id}</span>
        <span className="text-muted">page {page}{pages ? ` of ${pages}` : ''}</span>
        <button className={btn} disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Previous page">‹ Prev</button>
        <button className={btn} disabled={!!pages && page >= pages} onClick={() => setPage(page + 1)} aria-label="Next page">Next ›</button>
        <a href={`${base}#page=${page}`} target="_blank" rel="noreferrer" className="ml-auto text-accent hover:underline">Open full PDF</a>
        <button onClick={onClose} aria-label="Close" className="rounded px-2 text-lg leading-none text-muted hover:text-ink">×</button>
      </header>
      <div className="border-b border-line bg-amber-50/50 p-3">
        {c.quote ? (
          <>
            <p className="mb-1 text-[11px] font-semibold uppercase text-muted">Exact quote · page {c.page}</p>
            <blockquote className="text-[14px]"><mark>{c.quote}</mark></blockquote>
            {found === false && <p className="mt-1 text-[12px] text-amber-900">Exact quote not located on this page.</p>}
          </>
        ) : (
          <>
            <p className="mb-1 text-[11px] font-semibold uppercase text-muted">Cited page {c.page}</p>
            <p className="text-[14px]">{c.label}</p>
            <p className="mt-1 text-[12px] text-muted">This citation names a page, not a quote, so nothing is highlighted.</p>
          </>
        )}
        {page !== c.page && <button className="mt-1 text-[12px] text-accent hover:underline" onClick={() => setPage(c.page)}>Back to cited page {c.page}</button>}
      </div>
      {err && <p className="m-3 rounded border border-amber-300 bg-amber-50 px-2 py-1 text-amber-900">Could not render this PDF ({err}). Use “Open full PDF”.</p>}
      <div className="flex-1 overflow-auto bg-slate-100 p-2">
        <div ref={box} className="mx-auto" />
      </div>
    </aside>
  )
}
