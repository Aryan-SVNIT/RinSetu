import { useSearchParams } from 'react-router'
import type { ReactNode } from 'react'
import { DemoPortfolio } from './DemoPortfolio'
import { buildReport, periods, type Report } from '../../services/portfolioReport'
import { Badge } from '../ui/Badge'
import { Select } from '../ui/Fields'
import { EmptyState } from '../ui/Feedback'

export function ReportPage({ title, description, children }: {
  title: string; description: string; children: (report: Report) => ReactNode
}) {
  const [params, setParams] = useSearchParams()
  const period = periods.find(p => p.id === params.get('period')) ?? periods[0]
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><div className="flex flex-wrap items-center gap-3"><h1>{title}</h1><Badge variant="warning">Demo Data</Badge></div>
          <p className="mt-2 text-sm text-muted">{description}</p></div>
        <Select label="Reporting period" value={period.id} onChange={e => setParams({ period: e.target.value })}>
          {periods.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
        </Select>
      </div>
      <DemoPortfolio>{data => {
        const report = buildReport(data, period)
        return report.rows.length ? <div key={period.id} className="space-y-6">{children(report)}</div>
          : <EmptyState title="No cases in this cohort">Choose another reporting period.</EmptyState>
      }}</DemoPortfolio>
    </div>
  )
}
