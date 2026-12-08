import { Link, useParams } from 'react-router'
import { DemoPortfolio } from '../components/dashboard/DemoPortfolio'
import { Badge } from '../components/ui/Badge'
import { EmptyState } from '../components/ui/Feedback'
import { RiskIndicator } from '../components/ui/Indicators'
import { buildReport, periods } from '../services/portfolioReport'
import { formatDate, formatINR } from '../utils/format'

export function CaseDetailsPage() {
  const { caseId } = useParams()
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center gap-3"><h1>Case Details</h1><Badge variant="warning">Demo Data</Badge></div>
    <DemoPortfolio>{data => {
      const source = data.cases.find(c => c.id === caseId)
      const period = periods.find(p => source && source.intake >= p.start && source.intake <= p.end)
      if (!period) return <><EmptyState title="Case not found">No synthetic record matches {caseId}.</EmptyState><Link className="page-link" to="/cases">Back to Recovery Cases</Link></>
      const report = buildReport(data, period)
      const entry = report.rows.find(c => c.id === caseId)!
      const payments = report.payments.filter(p => p.caseId === caseId)
      const promises = report.promises.filter(p => p.caseId === caseId)
      const events = [
        { date: entry.intake, text: 'Case entered the portfolio' },
        ...report.visits.filter(v => v.caseId === caseId).map(v => ({ date: v.date, text: 'Field visit completed' })),
        ...payments.map(p => ({ date: p.date, text: p.status + ' payment · ' + formatINR(p.amount) })),
        ...promises.map(p => ({ date: p.recorded, text: 'Promise recorded · ' + formatINR(p.amount) })),
      ].sort((a, b) => b.date.localeCompare(a.date))
      const facts = [
        ['Borrower', entry.borrower], ['Loan account', entry.loan + ' · ' + entry.account],
        ['Original overdue', formatINR(entry.original)], ['Outstanding', formatINR(entry.remaining)],
        ['Days past due', entry.dpd], ['Assigned agent', entry.assignee], ['Case status', entry.status],
      ]
      return <>
        <div><h2>{entry.id}</h2><p className="caption">Read-only snapshot · {formatDate(period.end)}</p></div>
        <dl className="grid gap-4 rounded-panel border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-3">{facts.map(([label,value]) =>
          <div key={label}><dt className="text-sm text-muted">{label}</dt><dd className="font-semibold tabular-nums">{value}</dd></div>)}</dl>
        <section><h2>Example risk assessment</h2><div className="mt-2 flex flex-wrap items-center gap-3"><RiskIndicator level={entry.risk} /><span>Sample score: {entry.score ?? 'Not assessed'}</span></div><p className="mt-2 text-sm">{entry.reason} This is an illustrative fixture.</p></section>
        <section><h2>Payment history</h2>{payments.length ? <ul>{payments.map(p => <li key={p.date + p.status} className="border-b border-line py-2">{formatDate(p.date)} · {p.status} · {formatINR(p.amount)}</li>)}</ul> : <p>No payments recorded.</p>}</section>
        <section><h2>Promises to pay</h2>{promises.length ? <ul>{promises.map(p => <li key={p.due} className="py-2">{p.status} · {formatINR(p.amount)} due {formatDate(p.due)}</li>)}</ul> : <p>No commitments recorded.</p>}</section>
        <section><h2>Activity timeline</h2><ol className="mt-3 space-y-2 border-l-2 border-accent pl-4">{events.map(e => <li key={e.date + e.text}><time className="text-sm text-muted">{formatDate(e.date)}</time> · {e.text}</li>)}</ol></section>
        <Link className="page-link" to={'/cases?period=' + period.id}>Back to Recovery Cases</Link>
      </>
    }}</DemoPortfolio>
  </div>
}
