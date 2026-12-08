import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatDate, formatINR } from '../../utils/format'
import type { Report } from '../../services/portfolioReport'

export default function CollectionsChart({ report }: { report: Report }) {
  const peak = report.daily.reduce((best, d) => d.amount > best.amount ? d : best, report.daily[0])
  return (
    <figure className="min-w-0 rounded-panel border border-line bg-surface p-4 sm:p-6">
      <figcaption><h2>Collection performance</h2>
        <p className="mb-4 text-sm text-muted">Daily confirmed receipts · {report.period.label}</p></figcaption>
      <div className="h-52 min-w-0">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart data={report.daily} margin={{ left: 0, right: 8, top: 8, bottom: 0 }} accessibilityLayer>
            <CartesianGrid vertical={false} stroke="var(--color-line)" />
            <XAxis dataKey="date" tickFormatter={d => String(Number(String(d).slice(-2)))} minTickGap={10} tickLine={false} fontSize={12} />
            <YAxis width={70} tickFormatter={n => formatINR(n)} tickLine={false} axisLine={false} fontSize={11} />
            <Tooltip labelFormatter={d => formatDate(String(d))} formatter={v => [formatINR(Number(v)), 'Confirmed']} />
            <Bar dataKey="amount" name="Confirmed receipts" fill="var(--color-brand-secondary)" maxBarSize={42} radius={[4,4,0,0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="caption mt-2">{peak.amount ? `Highest daily receipts: ${formatINR(peak.amount)} on ${formatDate(peak.date)}.` : 'No confirmed receipts in this period.'}</p>
    </figure>
  )
}
