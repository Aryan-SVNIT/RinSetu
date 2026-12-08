import type { CollectionPoint } from '../../types/recovery'
import { formatCompactIndianCurrency, formatIndianCurrency } from '../../utils/formatCurrency'
import { Card } from '../ui/Card'

type CollectionTrendChartProps = {
  data: CollectionPoint[]
}

const chart = { width: 640, height: 160, left: 8, right: 632, top: 8, bottom: 152 }

export function CollectionTrendChart({ data }: CollectionTrendChartProps) {
  const highestCollection = Math.max(...data.map(({ collectedInr }) => collectedInr), 1)
  const axisMaximum = Math.ceil(highestCollection / 100_000) * 100_000
  const plotHeight = chart.bottom - chart.top
  const plotWidth = chart.right - chart.left
  const points = data.map((point, index) => ({
    ...point,
    x: chart.left + (data.length > 1 ? (index / (data.length - 1)) * plotWidth : plotWidth / 2),
    y: chart.bottom - (point.collectedInr / axisMaximum) * plotHeight,
  }))
  const linePath = points.map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ')
  const areaPath = `${linePath} L ${chart.right} ${chart.bottom} L ${chart.left} ${chart.bottom} Z`
  const weekTotal = data.reduce((total, point) => total + point.collectedInr, 0)
  const yTicks = [0, axisMaximum / 2, axisMaximum]

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div>
          <h2>Collection performance</h2>
          <p className="caption mt-1">Daily collections · last 7 days · demo data</p>
        </div>
        <p className="text-xs font-medium text-secondary">Amounts in INR</p>
      </div>

      <div className="mt-5 flex min-w-0 gap-2">
        <div aria-hidden="true" className="flex h-40 w-9 shrink-0 flex-col justify-between py-0.5 text-right text-[10px] leading-none text-secondary sm:h-44">
          {[...yTicks].reverse().map((tick) => <span key={tick}>{formatCompactIndianCurrency(tick)}</span>)}
        </div>
        <div className="min-w-0 flex-1">
          <svg
            className="block h-40 w-full sm:h-44"
            viewBox={`0 0 ${chart.width} ${chart.height}`}
            preserveAspectRatio="none"
            role="img"
            aria-labelledby="collection-chart-title collection-chart-description"
          >
            <title id="collection-chart-title">Daily collection performance for the last seven days</title>
            <desc id="collection-chart-description">
              Synthetic collections from {data[0]?.dateLabel} through {data[data.length - 1]?.dateLabel}. The seven-day total is {formatIndianCurrency(weekTotal)}.
            </desc>
            {yTicks.map((tick) => {
              const y = chart.bottom - (tick / axisMaximum) * plotHeight
              return <line key={tick} x1={chart.left} x2={chart.right} y1={y} y2={y} stroke="var(--color-line)" strokeDasharray="3 5" />
            })}
            <path d={areaPath} fill="var(--color-soft-lime)" fillOpacity="0.4" />
            <path d={linePath} fill="none" stroke="var(--color-navy)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            {points.map(({ dateLabel, collectedInr, x, y }) => (
              <g key={dateLabel}>
                <circle cx={x} cy={y} r="4" fill="var(--color-surface)" stroke="var(--color-navy-secondary)" strokeWidth="2" />
                <title>{`${dateLabel}: ${formatIndianCurrency(collectedInr)}`}</title>
              </g>
            ))}
          </svg>
          <div aria-hidden="true" className="mt-2 grid grid-cols-7 gap-0 text-center text-[9px] text-secondary sm:text-[10px]">
            {data.map(({ dateLabel }) => <span key={dateLabel}>{dateLabel}</span>)}
          </div>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between gap-3 border-t border-line pt-4">
        <span className="text-xs text-secondary">Total collected over 7 days</span>
        <span className="text-sm font-semibold text-primary">{formatIndianCurrency(weekTotal)}</span>
      </div>
    </Card>
  )
}
