import type { HTMLAttributes } from 'react'

export function Card({ children, className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...props} className={`min-w-0 rounded-panel border border-line bg-surface p-5 sm:p-7 ${className}`}>
      {children}
    </div>
  )
}
