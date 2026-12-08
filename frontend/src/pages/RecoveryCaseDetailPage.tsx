import { ArrowLeft } from 'lucide-react'
import type { RecoveryCase, RecoveryCaseDetails, RecoveryPriority, RecoveryStatus } from '../types/recovery'
import { formatIndianCurrency } from '../utils/formatCurrency'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { CaseActivityTimeline } from '../components/cases/CaseActivityTimeline'
import { CaseFinancialSummary } from '../components/cases/CaseFinancialSummary'

type RecoveryCaseDetailPageProps = {
  recoveryCase: RecoveryCase
  details: RecoveryCaseDetails
  onBack: () => void
}

function priorityVariant(priority: RecoveryPriority): 'neutral' | 'warning' | 'danger' {
  if (priority === 'High') return 'danger'
  if (priority === 'Medium') return 'warning'
  return 'neutral'
}

function statusVariant(status: RecoveryStatus): 'neutral' | 'success' | 'warning' | 'danger' {
  if (status === 'Promise missed') return 'danger'
  if (status === 'Follow-up due' || status === 'Arrangement pending') return 'warning'
  if (status === 'Resolved') return 'success'
  return 'neutral'
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${date}T00:00:00Z`))
}

function formatRecordedAt(date: string) {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata',
  }).format(new Date(date))
}

export function RecoveryCaseDetailPage({ recoveryCase, details, onBack }: RecoveryCaseDetailPageProps) {
  const promise = details.promiseToPay

  return (
    <div data-case-detail-id={recoveryCase.caseId} className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-6 sm:space-y-6 sm:px-7 sm:py-8 lg:px-9 lg:py-9">
      <button type="button" onClick={onBack}
        className="inline-flex min-h-10 items-center gap-2 rounded-control pr-3 text-sm font-semibold text-navy-secondary transition hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-secondary">
        <ArrowLeft size={17} aria-hidden="true" /> Back to Recovery Cases
      </button>

      <header className="flex flex-col justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:pb-6">
        <div className="min-w-0">
          <p className="caption mb-1.5 font-semibold tracking-[0.12em] text-navy-secondary uppercase">Recovery case details</p>
          <h1 className="break-words text-[1.75rem] sm:text-3xl">{recoveryCase.customerName}</h1>
          <p className="mt-2 break-all text-sm text-secondary">{recoveryCase.accountReference} <span aria-hidden="true" className="px-1.5 text-line">/</span> {recoveryCase.caseId}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <span className="inline-flex items-center gap-2 rounded-full bg-soft-lime px-3 py-1.5 text-[11px] font-bold tracking-[0.1em] text-shell-forest uppercase">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-shell-forest" />Demo data
          </span>
          <Badge variant={statusVariant(recoveryCase.status)}>{recoveryCase.status}</Badge>
          <Badge variant={priorityVariant(recoveryCase.priority)}>{recoveryCase.priority} priority</Badge>
          <Badge>{recoveryCase.daysOverdue === 0 ? 'Not overdue' : `${recoveryCase.daysOverdue} days overdue`}</Badge>
        </div>
      </header>

      <CaseFinancialSummary recoveryCase={recoveryCase} details={details} />

      <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(19rem,0.75fr)]">
        <Card>
          <h2>Customer and loan information</h2>
          <p className="caption mt-1">Fictional identity and loan terms</p>
          <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-line pt-4 sm:grid-cols-2">
            <div><dt className="text-xs text-secondary">Customer</dt><dd className="mt-1 text-sm font-semibold text-primary">{recoveryCase.customerName}</dd></div>
            <div><dt className="text-xs text-secondary">Account reference</dt><dd className="mt-1 break-all text-sm font-semibold text-primary">{recoveryCase.accountReference}</dd></div>
            <div><dt className="text-xs text-secondary">Loan type</dt><dd className="mt-1 text-sm font-semibold text-primary">{details.loanType}</dd></div>
            <div><dt className="text-xs text-secondary">Loan start date</dt><dd className="mt-1 text-sm font-semibold text-primary">{formatDate(details.loanStartedOn)}</dd></div>
            <div><dt className="text-xs text-secondary">Loan tenure</dt><dd className="mt-1 text-sm font-semibold text-primary">{details.loanTenureMonths} months</dd></div>
            <div><dt className="text-xs text-secondary">Assigned recovery agent</dt><dd className="mt-1 text-sm font-semibold text-primary">{recoveryCase.assignedAgent}</dd></div>
          </dl>
        </Card>

        <Card>
          <h2>Recovery information</h2>
          <p className="caption mt-1">Current case position in the demo fixture</p>
          <dl className="mt-4 divide-y divide-line border-y border-line">
            <div className="flex items-center justify-between gap-4 py-3"><dt className="text-sm text-secondary">Status</dt><dd><Badge variant={statusVariant(recoveryCase.status)}>{recoveryCase.status}</Badge></dd></div>
            <div className="flex items-center justify-between gap-4 py-3"><dt className="text-sm text-secondary">Priority</dt><dd><Badge variant={priorityVariant(recoveryCase.priority)}>{recoveryCase.priority}</Badge></dd></div>
            <div className="flex items-center justify-between gap-4 py-3"><dt className="text-sm text-secondary">Days overdue</dt><dd className="text-sm font-semibold tabular-nums text-primary">{recoveryCase.daysOverdue === 0 ? 'Not overdue' : `${recoveryCase.daysOverdue} days`}</dd></div>
            <div className="flex items-center justify-between gap-4 py-3"><dt className="text-sm text-secondary">Next follow-up</dt><dd className="text-right text-sm font-semibold text-primary">{recoveryCase.nextFollowUpDate ? formatDate(recoveryCase.nextFollowUpDate) : 'None scheduled'}</dd></div>
          </dl>

          {promise && (
            <section aria-label="Promise to pay" className="mt-4 rounded-control border border-line bg-page/65 p-4">
              <p className="text-xs font-semibold tracking-wide text-navy-secondary uppercase">Promise to pay · demo record</p>
              <dl className="mt-3 grid grid-cols-2 gap-3">
                <div><dt className="text-xs text-secondary">Promised amount</dt><dd className="mt-1 text-sm font-semibold text-primary">{formatIndianCurrency(promise.amountInr)}</dd></div>
                <div><dt className="text-xs text-secondary">Promised for</dt><dd className="mt-1 text-sm font-semibold text-primary">{formatDate(promise.promisedForDate)}</dd></div>
              </dl>
              <p className="mt-3 text-xs text-secondary">Recorded {formatRecordedAt(promise.recordedAt)}. This is illustrative information only.</p>
            </section>
          )}
        </Card>
      </div>

      <CaseActivityTimeline events={details.activity} />
      <p className="text-xs leading-relaxed text-secondary">All case information and activity shown here are fictional demo data. This page is read-only and does not perform calls, messages, payments, or account updates.</p>
    </div>
  )
}
