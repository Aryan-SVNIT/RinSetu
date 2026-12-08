import type { HTMLAttributes } from 'react'

export function Card({ children, className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...props} className={`min-w-0 rounded-panel border border-line/90 bg-surface p-5 shadow-[0_1px_2px_rgba(16,44,40,0.035)] sm:p-6 ${className}`}>
      {children}
    </div>
  )
}
