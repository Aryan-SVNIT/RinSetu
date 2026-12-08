import type { CaseRow, Portfolio } from '../types/portfolio'

export const periods = [
  { id: '2026-12', label: '1–8 Dec 2026', start: '2026-12-01', end: '2026-12-08' },
  { id: '2026-11', label: '1–30 Nov 2026', start: '2026-11-01', end: '2026-11-30' },
] as const
export type Period = typeof periods[number]

export function buildReport(data: Portfolio, period: Period) {
  const inPeriod = (day: string) => day >= period.start && day <= period.end
  const cases = data.cases.filter(c => inPeriod(c.intake))
  const ids = new Set(cases.map(c => c.id))
  const payments = data.payments.filter(p => ids.has(p.caseId) && inPeriod(p.date))
  const promises = data.promises.filter(p => ids.has(p.caseId) && inPeriod(p.recorded))
  const visits = data.visits.filter(v => ids.has(v.caseId) && inPeriod(v.date))
  const confirmed = payments.filter(p => p.status === 'Confirmed')
  const rows: CaseRow[] = cases.map(c => {
    const recovered = confirmed.filter(p => p.caseId === c.id).reduce((sum, p) => sum + p.amount, 0)
    const remaining = c.original - recovered
    const assignee = data.agents.find(a => a.id === c.agent)?.name ?? 'Unassigned'
    return { ...c, recovered, remaining, assignee, status: remaining === 0 ? 'Resolved' : 'Active' }
  })
  const original = rows.reduce((sum, c) => sum + c.original, 0)
  const recovered = rows.reduce((sum, c) => sum + c.recovered, 0)
  const active = rows.filter(c => c.status === 'Active')
  const daily: { date: string; amount: number }[] = []
  const day = new Date(period.start)
  while (day.toISOString().slice(0, 10) <= period.end) {
    const date = day.toISOString().slice(0, 10)
    daily.push({ date, amount: confirmed.filter(p => p.date === date).reduce((sum, p) => sum + p.amount, 0) })
    day.setUTCDate(day.getUTCDate() + 1)
  }
  const ageing = [{ label: '1–30', min: 1, max: 30 }, { label: '31–60', min: 31, max: 60 },
    { label: '61–90', min: 61, max: 90 }, { label: '91+', min: 91, max: Infinity }].map(bucket => {
    const members = active.filter(c => c.dpd >= bucket.min && c.dpd <= bucket.max)
    return { label: bucket.label, count: members.length, amount: members.reduce((sum, c) => sum + c.remaining, 0) }
  })
  const risks = (['high', 'medium', 'low', 'unassessed'] as const).map(level => ({
    level, count: active.filter(c => c.risk === level).length,
  }))
  const agents = data.agents.map(a => {
    const assigned = rows.filter(c => c.agent === a.id)
    return { ...a, assigned: assigned.length, active: assigned.filter(c => c.status === 'Active').length,
      visits: visits.filter(v => v.agent === a.id).length, recovered: assigned.reduce((sum, c) => sum + c.recovered, 0) }
  })
  return { period, rows, original, recovered, remaining: original - recovered, rate: original ? recovered / original : 0,
    active: active.length, daily, ageing, risks, agents, promises, visits, payments,
    unassignedHigh: active.filter(c => c.agent === null && c.risk === 'high'),
    overdueActions: active.filter(c => c.followUp && c.followUp < period.end),
    broken: promises.filter(p => p.status === 'Broken') }
}

export type Report = ReturnType<typeof buildReport>
