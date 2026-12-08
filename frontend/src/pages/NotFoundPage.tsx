import { Link } from 'react-router'
import { PagePlaceholder } from './PagePlaceholder'

export function NotFoundPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <p className="mb-6 font-heading text-xl font-bold text-brand">rinsetu <span lang="hi">ऋणसेतु</span></p>
      <PagePlaceholder title="404 — Page not found" description="This address does not match a RinSetu page."
        heading="Find your workspace" message="Return to the recovery overview to continue." />
      <Link className="page-link" to="/dashboard">Return to Overview</Link>
    </main>
  )
}
