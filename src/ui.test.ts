import { describe, expect, it } from 'vitest'
import { citeTarget } from './ui'

describe('citeTarget', () => {
  it('sends a systems-table cell to its building page row', () =>
    expect(citeTarget({ table: 'building_system', pk: 'BPS-049/Roof' })).toEqual({ route: '#/b/BPS-049', ids: ['cite-row:building_system:BPS-049/Roof', 'cite-row:building_system:BPS-049', 'cite-row:building:BPS-049'] }))
  it('sends a work order to its row, then the building work-order card', () =>
    expect(citeTarget({ table: 'work_order', pk: 'BPS-124/WO-S-000001' }).ids.slice(0, 2)).toEqual(['cite-row:work_order:BPS-124/WO-S-000001', 'cite-row:work_order:BPS-124']))
  it('sends a portfolio fact to the desk', () =>
    expect(citeTarget({ table: 'fact', pk: 'capital_fy27_bps_dedup_total' })).toEqual({ route: '#/', ids: ['cite-row:fact:capital_fy27_bps_dedup_total', 'cite-row:fact:*'] }))
  it('sends an action run to approvals', () => expect(citeTarget({ table: 'action_run', pk: '11' }).route).toBe('#/approvals'))
  it('sends a finding to its building', () => expect(citeTarget({ table: 'finding', pk: 'f-fca-BPS-049-roof' }).route).toBe('#/b/BPS-049'))
})
