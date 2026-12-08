const apiOrigin = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')

export async function isBackendHealthy(signal: AbortSignal): Promise<boolean> {
  const response = await fetch(`${apiOrigin}/api/health`, { signal, cache: 'no-store' })
  return response.ok && (await response.json()).status === 'ok'
}
