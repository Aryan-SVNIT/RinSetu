import type { ComponentProps } from 'react'
import { Badge } from './Badge'
import { formatINR } from '../../utils/format'

type Style = { label: string; variant: NonNullable<ComponentProps<typeof Badge>['variant']> }
const riskStyles = {
  low: { label: 'Low risk', variant: 'success' },
  medium: { label: 'Medium risk', variant: 'warning' },
  high: { label: 'High risk', variant: 'danger' },
  unassessed: { label: 'Not assessed', variant: 'neutral' },
} satisfies Record<string, Style>
export type RiskLevel = keyof typeof riskStyles

export function StatusIndicator<Key extends string>({ value, mapping }: { value: Key; mapping: Record<Key, Style> }) {
  const { label, variant } = mapping[value]
  return <Badge variant={variant}>{label}</Badge>
}

export function RiskIndicator({ level }: { level: RiskLevel }) {
  return <StatusIndicator value={level} mapping={riskStyles} />
}

export function AmountDisplay({ rupees }: { rupees?: number | null }) {
  return <span className="whitespace-nowrap tabular-nums">{formatINR(rupees)}</span>
}

export function Avatar({ name }: { name: string }) {
  const words = name.trim().split(/\s+/)
  const initials = [words[0], ...(words.length > 1 ? words.slice(-1) : [])].map(word => Array.from(word)[0]).join('')
  return <span role="img" aria-label={name.trim() || 'Unknown person'} className="inline-grid size-9 shrink-0 place-items-center rounded-full bg-accent text-xs font-semibold text-brand">{initials.toLocaleUpperCase() || '?'}</span>
}
