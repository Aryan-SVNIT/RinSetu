import { useEffect, useState, type ReactNode } from 'react'
import type { Portfolio } from '../../types/portfolio'
import { loadDemoPortfolio } from '../../services/dashboardService'
import { ErrorState, LoadingSpinner } from '../ui/Feedback'

export function DemoPortfolio({ children }: { children: (data: Portfolio) => ReactNode }) {
  const [data, setData] = useState<Portfolio | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    loadDemoPortfolio(controller.signal).then(result => {
      if (!controller.signal.aborted) setData(result)
    }).catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [attempt])
  if (failed) return <ErrorState message="The synthetic portfolio could not be loaded." onRetry={() => { setFailed(false); setAttempt(n => n + 1) }} />
  if (!data) return <LoadingSpinner label="Loading demo portfolio" />
  return children(data)
}
