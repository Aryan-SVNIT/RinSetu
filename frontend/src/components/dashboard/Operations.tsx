import { Link } from 'react-router'
import { DataTable, type Column } from '../ui/DataTable'
import { AmountDisplay } from '../ui/Indicators'
import { formatDate, formatINR } from '../../utils/format'
import type { Report } from '../../services/portfolioReport'

const agentColumns: Column<Report['agents'][number]>[] = [
  { id: 'name', heading: 'Field agent', cell: a => a.name },
  { id: 'assigned', heading: 'Assigned cases', cell: a => a.assigned },
  { id: 'visits', heading: 'Completed visits', cell: a => a.visits },
  { id: 'recovered', heading: 'Confirmed receipts', cell: a => <AmountDisplay rupees={a.recovered} /> },
  { id: 'active', heading: 'Pending cases', cell: a => a.active },
]

export function AgentOverview({ report }: { report: Report }) {
  return <DataTable label="Agent workload" rows={report.agents} columns={agentColumns} rowKey={a => a.id} />
}

export function PromiseOverview({ report, details = false }: { report: Report; details?: boolean }) {
  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-3 gap-2">{(['Upcoming', 'Fulfilled', 'Broken'] as const).map(status => (
        <div key={status}><dt className="text-sm text-muted">{status}</dt><dd className="text-xl font-semibold tabular-nums">{report.promises.filter(p => p.status === status).length}</dd></div>
      ))}</dl>
      {details ? <ul className="divide-y divide-line">{report.promises.map(p => <li key={p.caseId + p.due} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
        <Link className="font-semibold underline" to={'/cases/' + p.caseId}>{p.caseId}</Link>
        <span>{p.status} · due {formatDate(p.due)}</span><AmountDisplay rupees={p.amount} />
      </li>)}</ul> : <Link className="text-sm font-semibold underline" to={'/promises?period=' + report.period.id}>View commitments</Link>}
    </div>
  )
}

export function Distribution({ report }: { report: Report }) {
  const riskLabels = { high: 'High', medium: 'Medium', low: 'Low', unassessed: 'Not assessed' }
  return <div className="grid gap-5 md:grid-cols-2">
    <section className="border-t border-line pt-4"><h2>Overdue ageing</h2><p className="caption">Days past due for active accounts at the reporting cutoff.</p>
      <table className="mt-3 w-full text-left text-sm tabular-nums"><thead><tr><th>Days</th><th>Accounts</th><th className="text-right">Outstanding</th></tr></thead>
        <tbody>{report.ageing.map(b => <tr key={b.label} className="border-t border-line"><td className="py-2">{b.label}</td><td>{b.count}</td><td className="text-right">{formatINR(b.amount)}</td></tr>)}</tbody></table>
    </section>
    <section className="border-t border-line pt-4"><h2>Risk distribution</h2><p className="caption">Example assessments for active accounts.</p>
      <dl className="mt-3 space-y-2">{report.risks.map(r => <div key={r.level} className="grid grid-cols-[6rem_1fr_2rem] items-center gap-2 text-sm">
        <dt>{riskLabels[r.level]}</dt><dd className="col-span-2 flex items-center gap-3"><span aria-hidden="true" className="h-2 flex-1 rounded-full bg-line"><span className="block h-2 rounded-full bg-brand-secondary" style={{width: (report.active ? 100*r.count/report.active : 0) + '%'}} /></span><span className="w-5 text-right">{r.count}</span></dd>
      </div>)}</dl>
    </section></div>
}

export function Attention({ report }: { report: Report }) {
  const groups = [
    { label: 'Unassigned high-risk cases', ids: report.unassignedHigh.map(c => c.id) },
    { label: 'Broken commitments', ids: report.broken.map(p => p.caseId) },
    { label: 'Overdue follow-ups', ids: report.overdueActions.map(c => c.id) },
  ]
  return <section><h2>Attention required</h2><ul className="mt-2 divide-y divide-line">{groups.map(g => <li className="flex flex-wrap justify-between gap-2 py-2 text-sm" key={g.label}>
    <span>{g.label} ({g.ids.length})</span><span className="flex flex-wrap gap-x-3">{g.ids.map(id => <Link key={id} className="underline" to={'/cases/'+id}>{id}</Link>)}</span>
  </li>)}</ul></section>
}
