import { useState } from 'react'
import { Link } from 'react-router'
import { DataTable, type Column } from '../ui/DataTable'
import { SearchInput, Select } from '../ui/Fields'
import { Pagination } from '../ui/Pagination'
import { AmountDisplay, RiskIndicator, StatusIndicator } from '../ui/Indicators'
import type { CaseRow } from '../../types/portfolio'

const columns: Column<CaseRow>[] = [
  { id: 'id', heading: 'Case ID', cell: c => <Link className="font-semibold text-brand underline" to={'/cases/' + c.id}>{c.id}</Link> },
  { id: 'borrower', heading: 'Borrower', cell: c => c.borrower },
  { id: 'remaining', heading: 'Outstanding', sortable: true, cell: c => <AmountDisplay rupees={c.remaining} /> },
  { id: 'dpd', heading: 'Days past due', sortable: true, cell: c => c.dpd },
  { id: 'risk', heading: 'Risk', cell: c => <RiskIndicator level={c.risk} /> },
  { id: 'agent', heading: 'Agent', cell: c => c.assignee },
  { id: 'status', heading: 'Status', cell: c => <StatusIndicator value={c.status} mapping={{
    Active: { label: 'Active', variant: 'neutral' }, Resolved: { label: 'Resolved', variant: 'success' },
  }} /> },
]
export function PriorityCases({ rows }: { rows: CaseRow[] }) {
  const [search, setSearch] = useState('')
  const [risk, setRisk] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<{ id: 'remaining' | 'dpd'; direction: 'ascending' | 'descending' }>({ id: 'dpd', direction: 'descending' })
  const filtered = rows.filter(c => (c.id + ' ' + c.borrower).toLowerCase().includes(search.trim().toLowerCase())
    && (!risk || c.risk === risk) && (!status || c.status === status))
  filtered.sort((a, b) => (a[sort.id] - b[sort.id]) * (sort.direction === 'ascending' ? 1 : -1) || a.id.localeCompare(b.id))
  const pageSize = 5
  return (
    <section className="space-y-3">
      <h2>Priority cases</h2>
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
        <SearchInput label="Search cases" placeholder="Case ID or masked name" value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
        <Select label="Risk level" value={risk} onChange={e => { setRisk(e.target.value); setPage(1) }}>
          <option value="">All levels</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option><option value="unassessed">Not assessed</option>
        </Select>
        <Select label="Case status" value={status} onChange={e => { setStatus(e.target.value); setPage(1) }}>
          <option value="">All statuses</option><option>Active</option><option>Resolved</option>
        </Select>
      </div>
      <div className="min-w-0 rounded-control bg-surface">
        <DataTable label="Priority cases" rows={filtered.slice((page-1)*pageSize, page*pageSize)} columns={columns} rowKey={c => c.id}
          emptyMessage="No cases match these filters. Clear the search or choose another risk or status." sort={sort}
          onSort={id => {
            if (id !== 'dpd' && id !== 'remaining') return
            setSort({ id, direction: sort.id === id && sort.direction === 'descending' ? 'ascending' : 'descending' })
            setPage(1)
          }} />
      </div>
      <Pagination page={page} pageCount={Math.ceil(filtered.length / pageSize)} onChange={setPage} />
    </section>
  )
}
