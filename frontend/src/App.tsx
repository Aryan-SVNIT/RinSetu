import { useEffect, useState } from 'react'

const apiOrigin = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')
type Connection = 'Checking…' | 'Connected' | 'Disconnected'

export default function App() {
  const [connection, setConnection] = useState<Connection>('Checking…')

  useEffect(() => {
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 5000)
    let mounted = true

    async function checkHealth() {
      try {
        const response = await fetch(`${apiOrigin}/api/health`, {
          signal: controller.signal,
          cache: 'no-store',
        })
        const healthy = response.ok && (await response.json()).status === 'ok'
        if (mounted) setConnection(healthy ? 'Connected' : 'Disconnected')
      } catch {
        if (mounted) setConnection('Disconnected')
      } finally {
        window.clearTimeout(timeout)
      }
    }

    void checkHealth()
    return () => {
      mounted = false
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [])

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
      <h1 className="text-6xl font-semibold tracking-tighter sm:text-8xl">RecoverIQ</h1>
      <p className="mt-4 text-xl text-emerald-950/75">Intelligent Debt Recovery Platform</p>
      <dl className="mt-12 divide-y divide-emerald-950/15 border-y border-emerald-950/25">
        <div className="flex items-center justify-between gap-4 py-5">
          <dt>Frontend status</dt>
          <dd className="font-semibold text-emerald-800">Running</dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-5">
          <dt>Backend connection status</dt>
          <dd aria-live="polite" className={connection === 'Disconnected' ? 'font-semibold text-red-800' : 'font-semibold'}>{connection}</dd>
        </div>
      </dl>
    </main>
  )
}
