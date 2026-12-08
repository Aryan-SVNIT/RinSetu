import { ReportPage } from '../components/dashboard/ReportPage'
import { AgentOverview } from '../components/dashboard/Operations'

export function AgentsPage({ title }: { title: string }) {
  return <ReportPage title={title} description="Assigned workload, completed visits and confirmed receipts by field agent.">
    {report => <AgentOverview report={report} />}
  </ReportPage>
}
