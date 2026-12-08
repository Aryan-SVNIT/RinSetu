import { Card } from '../ui/Card'

type KpiCardProps = {
  label: string
  value: string
  detail: string
}

export function KpiCard({ label, value, detail }: KpiCardProps) {
  return (
    <Card className="h-full !p-3 sm:!p-5">
      <dl className="space-y-2">
        <dt className="caption">{label}</dt>
        <dd className="break-words text-base font-semibold leading-tight tracking-[-0.035em] text-primary sm:text-2xl">{value}</dd>
        <dd className="text-xs leading-relaxed text-secondary">{detail}</dd>
      </dl>
    </Card>
  )
}
