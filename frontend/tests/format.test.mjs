import test from 'node:test'
import assert from 'node:assert/strict'
import { formatINR, formatIndianNumber, formatPercent, formatDate } from '../src/utils/format.ts'

test('Indian grouping and rupees retain zero and fractional amounts', () => {
  assert.equal(formatINR(125000), '₹1,25,000')
  assert.equal(formatINR(0), '₹0')
  assert.equal(formatINR(10.5), '₹10.5')
  assert.equal(formatIndianNumber(12345678), '1,23,45,678')
})

test('percent accepts a ratio', () => {
  assert.equal(formatPercent(0.345), '34.5%')
  assert.equal(formatPercent(0), '0%')
})

test('missing and non-finite numbers share one fallback', () => {
  for (const format of [formatINR, formatIndianNumber, formatPercent]) {
    for (const value of [null, undefined, NaN, Infinity, -Infinity]) assert.equal(format(value), '—')
  }
})

test('date uses the Indian calendar day across UTC midnight', () => {
  assert.equal(formatDate('2026-12-07T20:00:00Z'), formatDate('2026-12-08'))
  assert.match(formatDate('2026-12-07T20:00:00Z', true), /1:30/)
})

test('invalid dates, ambiguous timestamps and missing dates have a fallback', () => {
  for (const value of [null, undefined, '', 'bad', '2026-02-30', '2026-10-01T10:00', new Date(NaN)]) {
    assert.equal(formatDate(value), '—')
  }
})
