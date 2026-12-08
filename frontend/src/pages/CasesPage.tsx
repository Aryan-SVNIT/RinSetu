import { ReportPage } from '../components/dashboard/ReportPage'
import { PriorityCases } from '../components/dashboard/PriorityCases'

export function CasesPage({ title }: { title: string }) {
  return <ReportPage title={title} description="Browse masked case records for the selected intake cohort.">
    {report => <PriorityCases rows={report.rows} />}
  </ReportPage>
}
