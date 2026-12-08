import { Link } from 'react-router'
import { PagePlaceholder } from './PagePlaceholder'

export function AgentWorklistPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <p className="mb-6 font-heading text-xl font-bold text-brand">rinsetu <span lang="hi">ऋणसेतु</span></p>
      <PagePlaceholder title="Agent Worklist" description="Review assigned visits and follow-up actions."
        heading="Field assignments" message="Visit schedules and tasks will appear once agent assignments are connected." />
      <Link className="page-link" to="/dashboard">Return to Overview</Link>
    </main>
  )
}
