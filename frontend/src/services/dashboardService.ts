import demoUrl from '../mocks/portfolio.json?url&no-inline'
import type { Portfolio } from '../types/portfolio'

// Read the bundled demo file. A failed request is surfaced to the view.
export async function loadDemoPortfolio(signal: AbortSignal): Promise<Portfolio> {
  const response = await fetch(demoUrl, { signal })
  if (!response.ok) throw new Error('Unable to load the demo portfolio.')
  const data: Portfolio = await response.json()
  if (![data.cases, data.agents, data.payments, data.promises, data.visits].every(Array.isArray)) {
    throw new Error('Incomplete demo portfolio.')
  }
  return data
}
