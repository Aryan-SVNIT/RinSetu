import { Link } from 'react-router'
import { PagePlaceholder } from './PagePlaceholder'

export function LoginPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <p className="mb-6 font-heading text-xl font-bold text-brand">rinsetu <span lang="hi">ऋणसेतु</span></p>
      <PagePlaceholder title="Login" description="Access to the RinSetu workspace."
        heading="Sign-in unavailable" message="Sign-in will be available once authentication is connected." />
      <Link className="page-link" to="/dashboard">Return to Overview</Link>
    </main>
  )
}
