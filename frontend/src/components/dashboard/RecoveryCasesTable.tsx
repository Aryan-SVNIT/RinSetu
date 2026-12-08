import type { RecoveryCase, RecoveryPriority, RecoveryStatus } from '../../types/recovery'
import { formatIndianCurrency } from '../../utils/formatCurrency'
import { Badge } from '../ui/Badge'
import { Card } from '../ui/Card'

type RecoveryCasesTableProps = {
  cases: RecoveryCase[]
}

type BadgeVariant = 'neutral' | 'success' | 'warning' | 'danger'

function priorityVariant(priority: RecoveryPriority): BadgeVariant {
  if (priority === 'High') return 'danger'
  if (priority === 'Medium') return 'warning'
  return 'neutral'
}

function statusVariant(status: RecoveryStatus): BadgeVariant {
  if (status === 'Promise missed') return 'danger'
  if (status === 'Follow-up due' || status === 'Arrangement pending') return 'warning'
  return 'neutral'
}

export function RecoveryCasesTable({ cases }: RecoveryCasesTableProps) {
  return (
    <Card className="overflow-hidden !p-0">
      <div className="flex flex-wrap items-end justify-between gap-2 px-5 pt-5 sm:px-6 sm:pt-6">
        <div>
          <h2>Recovery cases</h2>
          <p className="caption mt-1">A small synthetic sample from the demo portfolio</p>
        </div>
        <Badge>{cases.length} demo records</Badge>
      </div>

      <div className="mt-4 hidden overflow-x-auto xl:block">
        <table className="w-full min-w-[860px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-y border-line bg-page/70 text-[10px] font-semibold tracking-[0.12em] text-secondary uppercase">
              <th scope="col" className="px-6 py-3">Customer / case</th>
              <th scope="col" className="px-4 py-3">Outstanding</th>
              <th scope="col" className="px-4 py-3">Days overdue</th>
              <th scope="col" className="px-4 py-3">Priority</th>
              <th scope="col" className="px-4 py-3">Assigned agent</th>
              <th scope="col" className="px-4 py-3">Recovery status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {cases.map((recoveryCase) => (
              <tr key={recoveryCase.caseId} className="align-middle transition-colors hover:bg-page/50">
                <th scope="row" className="px-6 py-4 font-medium">
                  <span className="block text-sm font-semibold text-primary">{recoveryCase.customerName}</span>
                  <span className="mt-0.5 block text-xs font-normal text-secondary">{recoveryCase.caseId}</span>
                </th>
                <td className="whitespace-nowrap px-4 py-4 font-medium text-primary">{formatIndianCurrency(recoveryCase.outstandingInr)}</td>
                <td className="whitespace-nowrap px-4 py-4 text-secondary">{recoveryCase.daysOverdue} days</td>
                <td className="px-4 py-4"><Badge variant={priorityVariant(recoveryCase.priority)}>{recoveryCase.priority}</Badge></td>
                <td className="whitespace-nowrap px-4 py-4 text-secondary">{recoveryCase.assignedAgent}</td>
                <td className="px-4 py-4"><Badge variant={statusVariant(recoveryCase.status)}>{recoveryCase.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="mt-4 divide-y divide-line xl:hidden">
        {cases.map((recoveryCase) => (
          <li key={recoveryCase.caseId} className="px-5 py-4 first:border-t first:border-line sm:px-6">
            <article aria-label={`${recoveryCase.customerName}, case ${recoveryCase.caseId}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-primary">{recoveryCase.customerName}</h3>
                  <p className="caption mt-0.5">{recoveryCase.caseId}</p>
                </div>
                <p className="shrink-0 text-sm font-semibold text-primary">{formatIndianCurrency(recoveryCase.outstandingInr)}</p>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Badge variant={priorityVariant(recoveryCase.priority)}>{recoveryCase.priority} priority</Badge>
                <Badge variant={statusVariant(recoveryCase.status)}>{recoveryCase.status}</Badge>
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-line pt-3 text-xs">
                <div>
                  <dt className="text-secondary">Days overdue</dt>
                  <dd className="mt-0.5 font-medium text-primary">{recoveryCase.daysOverdue} days</dd>
                </div>
                <div>
                  <dt className="text-secondary">Assigned agent</dt>
                  <dd className="mt-0.5 font-medium text-primary">{recoveryCase.assignedAgent}</dd>
                </div>
              </dl>
            </article>
          </li>
        ))}
      </ul>
    </Card>
  )
}
