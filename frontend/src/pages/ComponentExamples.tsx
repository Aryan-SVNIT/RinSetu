import { useState, type FormEvent } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Checkbox, Input, SearchInput, Select, Textarea } from '../components/ui/Fields'
import { EmptyState, ErrorState, InlineAlert, LoadingSpinner, Skeleton } from '../components/ui/Feedback'
import { SectionHeader, StatCard } from '../components/ui/Headers'
import { AmountDisplay, Avatar, RiskIndicator, StatusIndicator, type RiskLevel } from '../components/ui/Indicators'
import { DataTable, type Column } from '../components/ui/DataTable'
import { Modal } from '../components/ui/Modal'
import { Pagination } from '../components/ui/Pagination'
import { Tabs } from '../components/ui/Tabs'
import { formatDate } from '../utils/format'

type Sample = { id: string; amount: number; risk: RiskLevel; status: 'draft' | 'reviewed' }
const samples: Sample[] = [
  { id: 'SAMPLE-01', amount: 125000, risk: 'low', status: 'reviewed' },
  { id: 'SAMPLE-02', amount: 45000, risk: 'unassessed', status: 'draft' },
  { id: 'SAMPLE-03', amount: 82000, risk: 'medium', status: 'draft' },
  { id: 'SAMPLE-04', amount: 150000, risk: 'high', status: 'reviewed' },
]
const mapping = {
  draft: { label: 'Draft', variant: 'neutral' },
  reviewed: { label: 'Reviewed', variant: 'success' },
} as const
const columns: Column<Sample>[] = [
  { id: 'id', heading: 'Reference', cell: row => row.id },
  { id: 'amount', heading: 'Amount', sortable: true, cell: row => <AmountDisplay rupees={row.amount} /> },
  { id: 'risk', heading: 'Risk', cell: row => <RiskIndicator level={row.risk} /> },
  { id: 'status', heading: 'Status', cell: row => <StatusIndicator value={row.status} mapping={mapping} /> },
]

function ExampleForm() {
  const [reference, setReference] = useState('')
  const [error, setError] = useState('')
  const [confirmed, setConfirmed] = useState(false)

  function validate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const valid = Boolean(reference.trim())
    setError(valid ? '' : 'Enter a sample reference.')
    setConfirmed(valid)
    if (!valid) event.currentTarget.querySelector('input')?.focus()
  }

  return (
    <Card>
      <SectionHeader title="Form controls" description="Validate a sample reference locally." />
      <form noValidate onSubmit={validate} onChange={() => setConfirmed(false)} className="mt-4 grid gap-4 sm:grid-cols-2">
        <Input label="Sample reference" required value={reference} error={error}
          onChange={event => { setReference(event.target.value); setError('') }} />
        <Select label="Channel" defaultValue="desk"><option value="desk">Desk</option><option value="field">Field</option></Select>
        <Textarea label="Sample note" />
        <Input label="Source" disabled value="Design preview" />
        <Checkbox label="Include note in sample" />
        <div><Button type="submit">Validate sample</Button></div>
        {confirmed && <InlineAlert>Sample reference is valid.</InlineAlert>}
      </form>
    </Card>
  )
}

export function ComponentExamples() {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<'ascending' | 'descending'>()
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Sample | null>(null)
  const [tab, setTab] = useState('records')
  const [state, setState] = useState('ready')

  const filtered = samples.filter(row => row.id.toLowerCase().includes(query.trim().toLowerCase()))
  if (sort) filtered.sort((a, b) => sort === 'ascending' ? a.amount - b.amount : b.amount - a.amount)
  const pageSize = 2
  const pageCount = Math.ceil(filtered.length / pageSize)
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize)

  const records = (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <SearchInput label="Search sample references" value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} />
        <Select label="Table state" value={state} onChange={event => setState(event.target.value)}>
          <option value="ready">Ready</option><option value="loading">Loading</option>
          <option value="empty">Empty</option><option value="error">Error</option>
        </Select>
      </div>
      {state === 'error' ? <ErrorState message="Simulated error loading sample records." onRetry={() => setState('ready')} /> : (
        <DataTable label="Synthetic records" columns={columns} rows={state === 'empty' ? [] : rows}
          rowKey={row => row.id} loading={state === 'loading'} onSelect={setSelected}
          emptyMessage={state === 'empty' ? 'The empty preview contains no samples. Choose Ready to restore them.' : 'Try another sample reference or clear your search.'}
          sort={sort && { id: 'amount', direction: sort }}
          onSort={() => { setSort(sort === 'ascending' ? 'descending' : 'ascending'); setPage(1) }} />
      )}
      {state === 'ready' && <Pagination page={page} pageCount={pageCount} onChange={setPage} />}
    </div>
  )

  return (
    <>
      <ExampleForm />
      <Card>
        <SectionHeader title="Table and feedback" description="Synthetic records for testing component behavior." />
        <Tabs label="Component samples" selected={tab} onChange={setTab} tabs={[
          { id: 'records', label: 'Records', content: records },
          { id: 'feedback', label: 'Feedback', content: (
            <div className="space-y-4">
              <LoadingSpinner label="Loading sample" /><Skeleton />
              <EmptyState title="No sample selected">Use View in the Records tab to inspect a sample.</EmptyState>
              <StatCard label="Synthetic records" value={samples.length} />
            </div>
          ) },
        ]} />
      </Card>
      <Modal open={selected !== null} title="Sample details" onClose={() => setSelected(null)}>
        {selected && <div className="space-y-3">
          <p className="font-semibold">{selected.id}</p><AmountDisplay rupees={selected.amount} />
          <div className="flex items-center gap-2"><Avatar name="Demo Reviewer" />Demo Reviewer</div>
          <p className="text-sm text-muted">Sample date: {formatDate('2026-12-08')}</p>
        </div>}
      </Modal>
    </>
  )
}
