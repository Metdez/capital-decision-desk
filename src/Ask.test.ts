import { expect, test } from 'vitest'
import { numberCites } from './Ask'
import type { Citation } from './api'

test('numbers markers by first use, maps memory and alias ids, lists unmarked citations last', () => {
  const doc: Citation = { type: 'doc', evidence_id: 'ev1', doc_id: 'FCA', page: 3, quote: 'q', url: '' }
  const row: Citation = { type: 'row', table: 'building_system', pk: 'BPS-049/Roof', column: 'install_year', value: 2016, provenance: 'SIMULATED' }
  const mem: Citation = { type: 'row', table: 'memory', pk: 'm1', column: 'text', value: 'roof first', provenance: 'PUBLIC' }
  const extra: Citation = { type: 'doc', evidence_id: 'ev9', doc_id: 'X', page: 1, quote: '', url: '' }
  // 'building_system:BPS-049/Roof' is a whole-row alias: matched by position
  const { ids, list } = numberCites('A [[ev1]] B [[building_system:BPS-049/Roof]] C [[ev1]] D [[mem:m1]]', [doc, row, mem, extra])
  expect([...ids]).toEqual([['ev1', 1], ['building_system:BPS-049/Roof', 2], ['mem:m1', 3]])
  expect(list).toEqual([doc, row, mem, extra])
})
