import { LoaderCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from './Button'

export function LoadingSpinner({ label = 'Loading' }: { label?: string }) {
  return <span role="status" className="inline-flex items-center gap-2 text-sm text-muted"><LoaderCircle size={16} aria-hidden="true" className="motion-safe:animate-spin" />{label}</span>
}

export function Skeleton() {
  return <div aria-hidden="true" className="my-2 h-4 w-2/3 rounded-control bg-line motion-safe:animate-pulse" />
}

export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return <div className="py-4"><h3 className="font-semibold">{title}</h3><div className="mt-1 text-sm text-muted">{children}</div></div>
}

export function InlineAlert({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'error' }) {
  const error = tone === 'error'
  return <div role={error ? 'alert' : 'status'} className={`rounded-control border-l-4 p-3 text-sm ${error ? 'border-danger bg-danger/10 text-danger-ink' : 'border-brand-secondary bg-accent/40 text-brand'}`}>{children}</div>
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <div className="space-y-2"><InlineAlert tone="error">{message}</InlineAlert>{onRetry && <Button variant="secondary" onClick={onRetry}>Retry</Button>}</div>
}
