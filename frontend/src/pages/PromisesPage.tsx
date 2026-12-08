import { ReportPage } from '../components/dashboard/ReportPage'
import { PromiseOverview } from '../components/dashboard/Operations'

export function PromisesPage({ title }: { title: string }) {
  return <ReportPage title={title} description="Payment commitments and their status at the reporting cutoff.">
    {report => <PromiseOverview report={report} details />}
  </ReportPage>
}
