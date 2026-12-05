import { expect, test } from 'vitest'
import { autoMap, parseCsv, rowErrors } from './csv'
import type { ImportColumn } from './api'

test('parses quoted fields, commas and newlines inside quotes, escaped quotes, CRLF and a BOM', () => {
  const text = '﻿id,desc,n\r\nW1,"Boiler, east wing",3\r\nW2,"says ""leak""\non two lines",\r\n\r\n'
  expect(parseCsv(text)).toEqual([['id', 'desc', 'n'], ['W1', 'Boiler, east wing', '3'], ['W2', 'says "leak"\non two lines', '']])
})

test('auto-maps headers ignoring case, spaces and underscores', () => {
  expect(autoMap(['Building ID', 'Install Year', 'Notes'], ['building_id', 'install_year'])).toEqual({ 'Building ID': 'building_id', 'Install Year': 'install_year', Notes: '' })
})

test('flags missing, non-numeric, out-of-range and unknown-building values', () => {
  const cols: ImportColumn[] = [
    { name: 'building_id', type: 'text', required: true },
    { name: 'install_year', type: 'integer', required: false },
    { name: 'condition', type: 'integer', required: false },
    { name: 'system', type: 'text', required: true, enum: ['Roof', 'Boiler'] },
  ]
  const ids = new Set(['BPS-049'])
  expect(rowErrors(cols, { building_id: 'BPS-049', install_year: '1998', condition: '4', system: 'Roof' }, ids)).toEqual([])
  expect(rowErrors(cols, { building_id: 'BPS-999', install_year: 'old', condition: '7', system: 'Door' }, ids)).toHaveLength(4)
  expect(rowErrors(cols, { building_id: '' }, ids)).toEqual(['building_id is required', 'system is required'])
})
