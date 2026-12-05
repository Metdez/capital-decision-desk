import { expect, test } from 'vitest'
import { quoteItems } from './Pdf'

test('finds a quote split across text items, ignoring case and whitespace', () => {
  const items = ['Roof', ' ', '1998.0', '4', 'Original 1998 built-up', 'membrane at END of life;', 'Boiler 2010']
  expect(quoteItems(items, 'Roof 1998.0 4 Original 1998 built-up membrane at end of life')).toEqual([0, 2, 3, 4, 5])
})

test('returns nothing when the quote is not on the page, or empty', () => {
  expect(quoteItems(['Roof 2016'], 'Roof 1998')).toEqual([])
  expect(quoteItems(['Roof 2016'], '')).toEqual([])
})
