import type { RecoveryDashboardData } from '../types/recovery'
import { formatIndianCurrency } from '../utils/formatCurrency'
import { CollectionTrendChart } from '../components/dashboard/CollectionTrendChart'
import { KpiCard } from '../components/dashboard/KpiCard'
import { PriorityFollowUps } from '../components/dashboard/PriorityFollowUps'
import { RecoveryCasesTable } from '../components/dashboard/RecoveryCasesTable'

type RecoveryOverviewProps = {
  data: RecoveryDashboardData
}

export function RecoveryOverview({ data }: RecoveryOverviewProps) {
  const { summary } = data
  const recoveryRate = summary.amountDueThisMonthInr > 0
    ? (summary.recoveredThisMonthInr / summary.amountDueThisMonthInr) * 100
    : 0
  const roundedRecoveryRate = `${recoveryRate.toFixed(1)}%`

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-6 sm:px-7 sm:py-8 lg:px-9 lg:py-9">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="caption mb-1.5 font-semibold tracking-[0.12em] text-navy-secondary uppercase">Recovery workspace</p>
          <h1 className="text-[1.75rem] sm:text-3xl">Recovery Overview</h1>
          <p className="mt-2 text-sm leading-relaxed text-secondary sm:text-[15px]">
            Portfolio position and accounts that may need attention.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 sm:justify-end">
          <span className="inline-flex items-center gap-2 rounded-full bg-soft-lime px-3 py-1.5 text-[11px] font-bold tracking-[0.1em] text-shell-forest uppercase">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-shell-forest" />Demo data
          </span>
          <span className="text-xs text-secondary">Synthetic examples only · no live account activity</span>
        </div>
      </header>

      <section aria-label="Recovery summary" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard label="Total outstanding" value={formatIndianCurrency(summary.totalOutstandingInr)} detail="Demo portfolio balance" />
        <KpiCard label="Recovered this month" value={formatIndianCurrency(summary.recoveredThisMonthInr)} detail="Month-to-date · synthetic" />
        <KpiCard label="Recovery rate" value={roundedRecoveryRate} detail="Recovered ÷ amount due this month" />
        <KpiCard label="Overdue accounts" value={summary.overdueAccounts.toLocaleString('en-IN')} detail="Demo portfolio count" />
      </section>

      <section aria-label="Collection analytics and follow-ups" className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(18rem,0.9fr)]">
        <CollectionTrendChart data={data.collectionTrend} />
        <PriorityFollowUps followUps={data.priorityFollowUps} cases={data.cases} />
      </section>

      <section aria-label="Recovery case list">
        <RecoveryCasesTable cases={data.cases} />
      </section>
    </div>
  )
}
