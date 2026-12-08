import type { RecoveryActivityEvent } from '../../types/recovery'
import { formatIndianCurrency } from '../../utils/formatCurrency'
import { Card } from '../ui/Card'

type CaseActivityTimelineProps = { events: RecoveryActivityEvent[] }

function formatEventDate(date: string) {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(date))
}

export function CaseActivityTimeline({ events }: CaseActivityTimelineProps) {
  const chronologicalEvents = events.slice().sort((first, second) => first.occurredAt.localeCompare(second.occurredAt))

  return (
    <Card aria-label="Recovery activity timeline">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2>Recovery activity</h2>
          <p className="caption mt-1">Illustrative synthetic history, oldest first</p>
        </div>
        <span className="text-xs text-secondary">{chronologicalEvents.length} demo events</span>
      </div>

      <ol className="mt-5" aria-label="Chronological recovery activity">
        {chronologicalEvents.map((event, index) => (
          <li key={event.eventId} data-event-id={event.eventId} data-event-date={event.occurredAt} data-event-type={event.type} data-amount-inr={event.amountInr}
            className={`relative grid grid-cols-[1rem_minmax(0,1fr)] gap-x-3 pb-5 last:pb-0 sm:grid-cols-[1.25rem_minmax(0,1fr)] sm:gap-x-4 ${index < chronologicalEvents.length - 1 ? 'before:absolute before:bottom-0 before:left-[0.45rem] before:top-2 before:w-px before:bg-line sm:before:left-[0.56rem]' : ''}`}>
            <span aria-hidden="true" className="relative z-10 mt-1.5 size-2.5 rounded-full border-2 border-navy-secondary bg-surface sm:size-3" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="text-sm font-semibold text-primary">{event.title}</h3>
                <time dateTime={event.occurredAt} className="text-xs tabular-nums text-secondary">{formatEventDate(event.occurredAt)}</time>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-secondary">{event.description}</p>
              {event.amountInr !== undefined && (
                <p className="mt-1 text-sm font-semibold tabular-nums text-primary">{formatIndianCurrency(event.amountInr)}</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </Card>
  )
}
