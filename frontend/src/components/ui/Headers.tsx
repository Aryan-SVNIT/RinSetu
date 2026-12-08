import type { ReactNode } from 'react'
import { Card } from './Card'

type HeaderProps = { title: string; description?: string }

export function PageHeader({ title, description }: HeaderProps) {
  return <header><h1>{title}</h1>{description && <p className="mt-2 text-muted">{description}</p>}</header>
}

export function SectionHeader({ title, description }: HeaderProps) {
  return <header><h2>{title}</h2>{description && <p className="mt-1 text-sm text-muted">{description}</p>}</header>
}

export function StatCard({ label, value }: { label: string; value: ReactNode }) {
  return <Card><dl><dt className="text-sm text-muted">{label}</dt><dd className="mt-1 text-2xl font-semibold tabular-nums">{value}</dd></dl></Card>
}
