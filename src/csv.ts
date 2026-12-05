// CSV parsing, column auto-mapping and row checks for the Import wizard (csv.test.ts).
import type { ImportColumn } from './api'

/** RFC 4180: quoted fields, "" escapes, commas and newlines inside quotes, CRLF, a leading BOM. Blank lines are dropped. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = [], cell = '', q = false
  const end = () => { row.push(cell); cell = ''; if (row.length > 1 || row[0] !== '') rows.push(row); row = [] }
  const t = text.replace(/^﻿/, '')
  for (let i = 0; i < t.length; i++) {
    const c = t[i]
    if (q) {
      if (c !== '"') cell += c
      else if (t[i + 1] === '"') { cell += '"'; i++ }
      else q = false
    } else if (c === '"') q = true
    else if (c === ',') { row.push(cell); cell = '' }
    else if (c === '\r' || c === '\n') { if (c === '\r' && t[i + 1] === '\n') i++; end() }
    else cell += c
  }
  if (cell || row.length) end()
  return rows
}

const key = (s: string) => s.toLowerCase().replace(/[\s_-]+/g, '')

/** CSV header -> target column ('' = do not import), matched ignoring case, spaces, dashes and underscores. */
export function autoMap(headers: string[], columns: string[]): Record<string, string> {
  return Object.fromEntries(headers.map((h) => [h, columns.find((c) => key(c) === key(h)) ?? '']))
}

/** Client-side preview of the server's row validation; the server's verdict on propose is the one that counts. */
export function rowErrors(cols: ImportColumn[], row: Record<string, string>, buildingIds?: Set<string>): string[] {
  const e: string[] = []
  for (const c of cols) {
    const v = (row[c.name] ?? '').trim()
    if (!v) { if (c.required) e.push(`${c.name} is required`); continue }
    const n = Number(v)
    if (c.type === 'integer' && !/^-?\d+$/.test(v)) e.push(`${c.name} “${v}” is not a whole number`)
    else if (c.type === 'real' && isNaN(n)) e.push(`${c.name} “${v}” is not a number`)
    else if (c.type === 'date' && isNaN(Date.parse(v))) e.push(`${c.name} “${v}” is not a date`)
    else if (c.name === 'condition' && (n < 1 || n > 5)) e.push(`condition ${v} is outside 1–5`)
    else if (c.enum && !c.enum.includes(v)) e.push(`${c.name} “${v}” is not one of ${c.enum.join(', ')}`)
    else if (c.name === 'building_id' && buildingIds?.size && !buildingIds.has(v)) e.push(`unknown building ${v}`)
  }
  return e
}
