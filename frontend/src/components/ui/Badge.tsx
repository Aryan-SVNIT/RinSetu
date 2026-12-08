import type { ReactNode } from 'react'

const variants = {
  neutral: 'bg-page text-navy-secondary',
  success: 'bg-success/10 text-success-ink',
  warning: 'bg-warning/10 text-warning-ink',
  danger: 'bg-danger/10 text-danger-ink',
}

type BadgeProps = { variant?: keyof typeof variants; children: ReactNode }

export function Badge({ variant = 'neutral', children }: BadgeProps) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-[0.01em] ${variants[variant]}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />{children}
    </span>
  )
}
