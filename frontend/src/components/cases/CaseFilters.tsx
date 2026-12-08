import { RotateCcw, Search } from 'lucide-react'
import type { RecoveryCaseFilters, RecoveryPriority, RecoveryStatus } from '../../types/recovery'

type CaseFiltersProps = {
  filters: RecoveryCaseFilters
  onChange: (filters: RecoveryCaseFilters) => void
  onReset: () => void
}

const statuses: RecoveryStatus[] = [
  'Promise missed', 'Follow-up due', 'Arrangement pending', 'In progress',
  'Payment date agreed', 'Resolved', 'Closed',
]
const priorities: RecoveryPriority[] = ['High', 'Medium', 'Low']

export function CaseFilters({ filters, onChange, onReset }: CaseFiltersProps) {
  return (
    <section aria-label="Search and filter recovery cases" className="rounded-panel border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(16,44,40,0.035)] sm:p-5">
      <label htmlFor="case-search" className="sr-only">Search customer name or account reference</label>
      <div className="relative">
        <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary" />
        <input
          id="case-search"
          type="search"
          value={filters.search}
          onChange={(event) => onChange({ ...filters, search: event.target.value })}
          placeholder="Search customer or account ID"
          className="min-h-11 w-full rounded-control border border-line bg-white pl-10 pr-3 text-sm text-primary outline-none transition placeholder:text-secondary/75 focus:border-navy-secondary focus:ring-2 focus:ring-navy-secondary/15"
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-[minmax(10rem,1fr)_minmax(9rem,0.8fr)_minmax(10rem,0.9fr)_auto]">
        <label className="min-w-0">
          <span className="mb-1 block text-[11px] font-semibold tracking-wide text-secondary">Status</span>
          <select value={filters.status} onChange={(event) => onChange({ ...filters, status: event.target.value as RecoveryStatus | '' })}
            className="min-h-10 w-full rounded-control border border-line bg-white px-2.5 text-xs text-primary outline-none focus:border-navy-secondary focus:ring-2 focus:ring-navy-secondary/15 sm:text-sm">
            <option value="">All statuses</option>
            {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </label>
        <label className="min-w-0">
          <span className="mb-1 block text-[11px] font-semibold tracking-wide text-secondary">Priority</span>
          <select value={filters.priority} onChange={(event) => onChange({ ...filters, priority: event.target.value as RecoveryPriority | '' })}
            className="min-h-10 w-full rounded-control border border-line bg-white px-2.5 text-xs text-primary outline-none focus:border-navy-secondary focus:ring-2 focus:ring-navy-secondary/15 sm:text-sm">
            <option value="">All priorities</option>
            {priorities.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
          </select>
        </label>
        <label className="col-span-2 min-w-0 sm:col-span-1">
          <span className="mb-1 block text-[11px] font-semibold tracking-wide text-secondary">Days overdue</span>
          <select value={filters.daysOverdue} onChange={(event) => onChange({ ...filters, daysOverdue: event.target.value as RecoveryCaseFilters['daysOverdue'] })}
            className="min-h-10 w-full rounded-control border border-line bg-white px-2.5 text-xs text-primary outline-none focus:border-navy-secondary focus:ring-2 focus:ring-navy-secondary/15 sm:text-sm">
            <option value="">All days overdue</option>
            <option value="not-overdue">Not overdue</option>
            <option value="1-7">1–7 days</option>
            <option value="8-30">8–30 days</option>
            <option value="31+">31+ days</option>
          </select>
        </label>
        <button type="button" onClick={onReset}
          className="col-span-2 inline-flex min-h-10 items-center justify-center gap-2 self-end rounded-control px-3 text-sm font-semibold text-navy-secondary transition hover:bg-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-secondary sm:col-span-1">
          <RotateCcw size={15} aria-hidden="true" /> Reset
        </button>
      </div>
    </section>
  )
}
