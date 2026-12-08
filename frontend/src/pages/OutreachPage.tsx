import { PagePlaceholder } from './PagePlaceholder'

export function OutreachPage({ title }: { title: string }) {
  return (
    <PagePlaceholder title={title} description="Review borrower reminders and communication history."
      heading="Communication history" message="Messages will appear once the outreach channels are connected." />
  )
}
