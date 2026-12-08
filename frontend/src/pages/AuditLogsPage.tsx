import { PagePlaceholder } from './PagePlaceholder'

export function AuditLogsPage({ title }: { title: string }) {
  return (
    <PagePlaceholder title={title} description="Trace case changes and recovery activity."
      heading="Audit trail" message="Recorded events will appear once the audit service is connected." />
  )
}
