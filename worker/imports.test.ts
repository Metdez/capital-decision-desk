import { describe, expect, it } from 'vitest'
import { docIdFor, TARGETS, validateRow } from './imports'

const wo = TARGETS.find(t => t.target === 'work_order')!
const sys = TARGETS.find(t => t.target === 'building_system')!
const ids = new Set(['BPS-049'])

describe('validateRow', () => {
  it('accepts a good work order', () => {
    expect(validateRow(wo, { building_id: 'BPS-049', opened: '2026-03-01', trade: 'HVAC', priority: 'High', description: 'Boiler lockout', status: 'Open' }, ids)).toEqual([])
  })
  it('flags missing required, unknown building, bad date and bad status', () => {
    const e = validateRow(wo, { building_id: 'BPS-999', opened: '03/01/2026', description: '', status: 'Done' }, ids)
    expect(e).toEqual(expect.arrayContaining([expect.stringMatching(/building_id/), expect.stringMatching(/opened/), expect.stringMatching(/description/), expect.stringMatching(/status/)]))
    expect(e).toHaveLength(4)
  })
  it('flags non-numeric year, condition outside 1-5, bad system, non-number cost', () => {
    const e = validateRow(sys, { building_id: 'BPS-049', system: 'Moat', install_year: 'nineteen', condition: '7', replacement_cost_usd: 'lots' }, ids)
    expect(e).toHaveLength(4)
    expect(validateRow(sys, { building_id: 'BPS-049', system: 'Roof', install_year: '1998', condition: '4', replacement_cost_usd: '$250,000' }, ids)).toEqual([])
  })
})

describe('docIdFor', () => {
  it('is up- prefixed, slug-safe and unique', () => {
    const a = docIdFor('fca', 'BPS-049', '2024-10-17', 'BPS 049 (copy).pdf')
    const b = docIdFor('fca', 'BPS-049', '2024-10-17', 'BPS 049 (copy).pdf')
    expect(a).toMatch(/^up-fca-BPS-049-2024-10-17-BPS-049-copy-[a-z0-9]+$/)
    expect(a).not.toBe(b)
    expect(docIdFor('minutes', null, null, 'x.pdf')).toMatch(/^up-minutes-x-[a-z0-9]+$/)
  })
})
