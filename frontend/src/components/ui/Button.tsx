import { LoaderCircle } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'

const variants = {
  primary: 'bg-navy text-surface shadow-sm hover:bg-navy-secondary',
  secondary: 'border border-line bg-surface text-navy hover:bg-page',
  danger: 'bg-danger text-surface hover:brightness-90',
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants
  loading?: boolean
}

export function Button({
  variant = 'primary', loading = false, disabled, type = 'button', children, className = '', ...props
}: ButtonProps) {
  return (
    <button {...props} type={type} disabled={disabled || loading} aria-busy={loading}
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-control px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-secondary disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}>
      {loading && <LoaderCircle size={16} aria-hidden="true" className="motion-safe:animate-spin" />}
      {children}
    </button>
  )
}
