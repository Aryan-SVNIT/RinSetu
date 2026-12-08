import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { buildReport, periods } from '../src/services/portfolioReport.ts'

const demo = JSON.parse(readFileSync(new URL('../src/mocks/portfolio.json', import.meta.url), 'utf8'))
const expected = [[826000, 93500, 10], [490000, 44500, 6]]

for (const [index, period] of periods.entries()) {
  test(period.label + ' financial totals, chart, ageing and risk reconcile', () => {
    const r = buildReport(demo, period)
    const [original, recovered, cases] = expected[index]
    assert.deepEqual([r.original, r.recovered, r.rows.length], [original, recovered, cases])
    assert.equal(r.remaining, original - recovered)
    assert.equal(r.rate, recovered / original)
    assert.equal(r.daily.reduce((sum, d) => sum + d.amount, 0), recovered)
    assert.equal(r.ageing.reduce((sum, b) => sum + b.amount, 0), r.remaining)
    assert.equal(r.ageing.reduce((sum, b) => sum + b.count, 0), r.active)
    assert.equal(r.risks.reduce((sum, b) => sum + b.count, 0), r.active)
    assert.equal(r.active, cases - 1)
    assert.equal(r.daily[0].date, period.start)
    assert.equal(r.daily.at(-1).date, period.end)
  })

  test(period.label + ' operations reference the same cohort and cutoff', () => {
    const r = buildReport(demo, period)
    for (const a of r.agents) {
      const cases = r.rows.filter(c => c.agent === a.id)
      assert.equal(a.assigned, cases.length)
      assert.equal(a.active, cases.filter(c => c.remaining > 0).length)
      assert.equal(a.recovered, cases.reduce((sum, c) => sum + c.recovered, 0))
      assert.equal(a.visits, r.visits.filter(v => v.agent === a.id).length)
    }
    for (const p of r.promises) {
      const received = r.payments.filter(t => t.caseId === p.caseId && t.status === 'Confirmed' && t.date <= p.due)
        .reduce((sum, t) => sum + t.amount, 0)
      if (p.status === 'Upcoming') assert.ok(p.due > period.end)
      if (p.status === 'Fulfilled') assert.ok(received >= p.amount)
      if (p.status === 'Broken') assert.ok(p.due < period.end && received < p.amount)
    }
    assert.equal(r.unassignedHigh.length, 1)
    assert.equal(r.broken.length, 1)
    assert.equal(r.overdueActions.length, 3)
  })
}

test('outside-cohort, late, pending and failed receipts do not increase recovery', () => {
  const extra = ['Confirmed', 'Pending', 'Failed'].map(status => ({caseId: 'DEMO-1201', date: status === 'Confirmed' ? '2026-12-09' : '2026-12-04', amount: 99999, status}))
  extra.push({caseId: 'DEMO-1101', date: '2026-12-02', amount: 7000, status: 'Confirmed'})
  assert.equal(buildReport({...demo, payments: [...demo.payments, ...extra]}, periods[0]).recovered, 93500)
})

test('empty cohort yields zero financial metrics and a zero-filled chart', () => {
  const r = buildReport({...demo, cases: []}, periods[0])
  assert.deepEqual([r.original, r.rate, r.remaining, r.active, r.recovered], [0,0,0,0,0])
  assert.ok(r.daily.every(d => d.amount === 0))
})
