import type { ReactNode } from 'react'

const variants = {
  neutral: 'bg-page text-brand-secondary',
  success: 'bg-success/10 text-success-ink',
  warning: 'bg-warning/10 text-warning-ink',
  danger: 'bg-danger/10 text-danger-ink',
}

type BadgeProps = { variant?: keyof typeof variants; children: ReactNode }

export function Badge({ variant = 'neutral', children }: BadgeProps) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${variants[variant]}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />{children}
    </span>
  )
}
