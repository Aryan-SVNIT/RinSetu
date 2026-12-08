import type { RecoveryCase, RecoveryPriority, RecoveryStatus } from '../../types/recovery'
import { formatIndianCurrency } from '../../utils/formatCurrency'
import { Badge } from '../ui/Badge'

type RecoveryCasesListProps = {
  cases: RecoveryCase[]
  onOpenCase: (caseId: string) => void
}

function badgeVariant(value: RecoveryPriority | RecoveryStatus): 'neutral' | 'success' | 'warning' | 'danger' {
  if (value === 'High' || value === 'Promise missed') return 'danger'
  if (value === 'Medium' || value === 'Follow-up due' || value === 'Arrangement pending') return 'warning'
  if (value === 'Resolved') return 'success'
  return 'neutral'
}

function formatDate(date: string | null) {
  if (!date) return '—'
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${date}T00:00:00Z`))
}

export function RecoveryCasesList({ cases, onOpenCase }: RecoveryCasesListProps) {
  return (
    <>
      <section aria-label="Recovery cases list" className="overflow-hidden rounded-panel border border-line bg-surface shadow-[0_1px_2px_rgba(16,44,40,0.035)]">
        <div className="flex flex-wrap items-end justify-between gap-2 px-4 py-4 sm:px-5 sm:py-5">
          <div>
            <h2>Recovery case records</h2>
            <p className="caption mt-1">Fictional records for interface review</p>
          </div>
          <span className="text-xs font-medium text-secondary">{cases.length} {cases.length === 1 ? 'case' : 'cases'}</span>
        </div>

        {cases.length === 0 ? (
          <div className="border-t border-line px-5 py-14 text-center">
            <p className="text-sm font-semibold text-primary">No cases match these filters</p>
            <p className="caption mt-1">Try a different search or reset the filters.</p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto min-[1400px]:block">
              <table className="w-full min-w-[1080px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-y border-line bg-page/70 text-[10px] font-semibold tracking-[0.1em] text-secondary uppercase">
                    <th scope="col" className="px-5 py-3">Customer</th>
                    <th scope="col" className="px-3 py-3">Account ref.</th>
                    <th scope="col" className="px-3 py-3 text-right">Outstanding</th>
                    <th scope="col" className="px-3 py-3 text-right">Overdue</th>
                    <th scope="col" className="px-3 py-3">Priority</th>
                    <th scope="col" className="px-3 py-3">Assigned agent</th>
                    <th scope="col" className="px-3 py-3">Status</th>
                    <th scope="col" className="px-3 py-3">Next follow-up</th>
                    <th scope="col" className="px-4 py-3"><span className="sr-only">Case details</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {cases.map((recoveryCase) => (
                    <tr key={recoveryCase.caseId} className="transition-colors hover:bg-page/45">
                      <th scope="row" className="px-5 py-3.5 font-medium">
                        <span className="block font-semibold text-primary">{recoveryCase.customerName}</span>
                        <span className="mt-0.5 block text-xs font-normal text-secondary">{recoveryCase.caseId}</span>
                      </th>
                      <td className="whitespace-nowrap px-3 py-3.5 text-secondary">{recoveryCase.accountReference}</td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-right font-semibold tabular-nums text-primary">{formatIndianCurrency(recoveryCase.outstandingInr)}</td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-right tabular-nums text-secondary">{recoveryCase.daysOverdue === 0 ? '—' : `${recoveryCase.daysOverdue} days`}</td>
                      <td className="px-3 py-3.5"><Badge variant={badgeVariant(recoveryCase.priority)}>{recoveryCase.priority}</Badge></td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-secondary">{recoveryCase.assignedAgent}</td>
                      <td className="px-3 py-3.5"><Badge variant={badgeVariant(recoveryCase.status)}>{recoveryCase.status}</Badge></td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-secondary">{formatDate(recoveryCase.nextFollowUpDate)}</td>
                      <td className="px-4 py-3.5">
                        <button type="button" data-case-view-trigger={recoveryCase.caseId} onClick={() => onOpenCase(recoveryCase.caseId)}
                          aria-label={`View demo case for ${recoveryCase.customerName}`}
                          className="rounded-control px-2.5 py-1.5 text-xs font-semibold text-navy-secondary transition hover:bg-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-secondary">View</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-line min-[1400px]:hidden">
              {cases.map((recoveryCase) => (
                <li key={recoveryCase.caseId} className="px-4 py-4 sm:px-5">
                  <article aria-label={`${recoveryCase.customerName}, case ${recoveryCase.caseId}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-primary">{recoveryCase.customerName}</h3>
                        <p className="mt-0.5 text-xs text-secondary">{recoveryCase.caseId} <span aria-hidden="true">·</span> {recoveryCase.accountReference}</p>
                      </div>
                      <p className="shrink-0 text-sm font-semibold tabular-nums text-primary">{formatIndianCurrency(recoveryCase.outstandingInr)}</p>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Badge variant={badgeVariant(recoveryCase.priority)}>{recoveryCase.priority} priority</Badge>
                      <Badge variant={badgeVariant(recoveryCase.status)}>{recoveryCase.status}</Badge>
                    </div>
                    <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-3 text-xs">
                      <div><dt className="text-secondary">Days overdue</dt><dd className="mt-0.5 font-medium text-primary">{recoveryCase.daysOverdue === 0 ? 'Not overdue' : `${recoveryCase.daysOverdue} days`}</dd></div>
                      <div><dt className="text-secondary">Next follow-up</dt><dd className="mt-0.5 font-medium text-primary">{formatDate(recoveryCase.nextFollowUpDate)}</dd></div>
                      <div className="col-span-2"><dt className="text-secondary">Assigned recovery agent</dt><dd className="mt-0.5 font-medium text-primary">{recoveryCase.assignedAgent}</dd></div>
                    </dl>
                    <button type="button" data-case-view-trigger={recoveryCase.caseId} onClick={() => onOpenCase(recoveryCase.caseId)}
                      aria-label={`View demo case for ${recoveryCase.customerName}`}
                      className="mt-3 min-h-10 w-full rounded-control border border-line text-sm font-semibold text-navy-secondary transition hover:bg-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-secondary">View case details</button>
                  </article>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

    </>
  )
}
