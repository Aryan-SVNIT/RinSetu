import { useEffect, useState } from 'react'

import { isBackendHealthy } from '../services/health'
type Connection = 'Checking…' | 'Connected' | 'Disconnected'

export function useBackendHealth(): Connection {
  const [connection, setConnection] = useState<Connection>('Checking…')

  useEffect(() => {
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 5000)
    let mounted = true

    async function checkHealth() {
      try {
        const healthy = await isBackendHealthy(controller.signal)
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

  return connection
}
