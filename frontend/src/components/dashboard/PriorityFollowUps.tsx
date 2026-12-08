import type { PriorityFollowUp, RecoveryCase } from '../../types/recovery'
import { Badge } from '../ui/Badge'
import { Card } from '../ui/Card'

type PriorityFollowUpsProps = {
  followUps: PriorityFollowUp[]
  cases: RecoveryCase[]
}

export function PriorityFollowUps({ followUps, cases }: PriorityFollowUpsProps) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2>Priority follow-ups</h2>
          <p className="caption mt-1">Demo review cues · no actions are sent</p>
        </div>
        <Badge>DEMO</Badge>
      </div>

      <ul className="mt-4 divide-y divide-line">
        {followUps.map((followUp) => {
          const recoveryCase = cases.find(({ caseId }) => caseId === followUp.caseId)
          if (!recoveryCase) return null

          return (
            <li key={followUp.caseId} className="py-4 first:pt-1 last:pb-0">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-primary">{recoveryCase.customerName}</p>
                  <p className="caption mt-0.5">{recoveryCase.caseId}</p>
                </div>
                <Badge variant={recoveryCase.priority === 'High' ? 'danger' : 'warning'}>{recoveryCase.priority}</Badge>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-secondary">{followUp.reason}</p>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
