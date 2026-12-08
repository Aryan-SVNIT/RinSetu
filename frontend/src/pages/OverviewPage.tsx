import { lazy, Suspense } from 'react'
import { ReportPage } from '../components/dashboard/ReportPage'
import { Attention, Distribution, AgentOverview, PromiseOverview } from '../components/dashboard/Operations'
import { PriorityCases } from '../components/dashboard/PriorityCases'
import { Badge } from '../components/ui/Badge'
import { LoadingSpinner } from '../components/ui/Feedback'
import { useBackendHealth } from '../hooks/useBackendHealth'
import { formatINR, formatPercent } from '../utils/format'

const CollectionsChart = lazy(() => import('../components/charts/CollectionsChart'))

export function OverviewPage({ title }: { title: string }) {
  const connection = useBackendHealth()
  const variants = { Connected: 'success', Disconnected: 'danger', 'Checking…': 'neutral' } as const
  return (
    <>
      <ReportPage title={title} description="Portfolio intake and confirmed collections through the selected cutoff.">{report => (
        <>
          <section aria-label="Portfolio metrics" className="rounded-panel bg-brand px-5 py-6 text-surface sm:px-7">
            <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr]">
              <div><dt className="text-sm text-line">Confirmed recovered</dt><dd className="mt-1 font-heading text-3xl font-semibold tabular-nums text-accent">{formatINR(report.recovered)}</dd></div>
              <div><dt className="text-sm text-line">Original assigned overdue</dt><dd className="mt-1 text-xl font-semibold tabular-nums">{formatINR(report.original)}</dd></div>
              <div><dt className="text-sm text-line">Remaining overdue</dt><dd className="mt-1 text-xl font-semibold tabular-nums">{formatINR(report.remaining)}</dd></div>
            </dl>
            <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-2 border-t border-surface/25 pt-3 text-sm">
              <div className="flex gap-2"><dt>Recovery rate</dt><dd className="font-semibold">{formatPercent(report.rate)}</dd></div>
              <div className="flex gap-2"><dt>Active cases</dt><dd className="font-semibold">{report.active} of {report.rows.length}</dd></div>
            </dl>
          </section>
          <Suspense fallback={<LoadingSpinner label="Loading collection chart" />}><CollectionsChart report={report} /></Suspense>
          <Distribution report={report} />
          <PriorityCases rows={report.rows} />
          <section className="space-y-3"><h2>Field agent workload</h2><AgentOverview report={report} /></section>
          <div className="grid gap-6 border-t border-line pt-5 lg:grid-cols-2"><section><h2 className="mb-3">Promises to pay</h2><PromiseOverview report={report} /></section><Attention report={report} /></div>
        </>
      )}</ReportPage>
      <p className="mt-8 flex items-center gap-2 text-sm text-muted">Backend connection status
        <span aria-live="polite"><Badge variant={variants[connection]}>{connection}</Badge></span></p>
    </>
  )
}
