import type { Key, ReactNode } from 'react'
import { EmptyState, LoadingSpinner, Skeleton } from './Feedback'

export type Column<Row> = {
  id: string
  heading: string
  cell: (row: Row) => ReactNode
  sortable?: boolean
}

type TableProps<Row> = {
  label: string
  rows: readonly Row[]
  columns: readonly Column<Row>[]
  rowKey: (row: Row) => Key
  loading?: boolean
  emptyMessage?: string
  sort?: { id: string; direction: 'ascending' | 'descending' }
  onSort?: (id: string) => void
  onSelect?: (row: Row) => void
}

export function DataTable<Row>({ label, rows, columns, rowKey, loading, emptyMessage,
  sort, onSort, onSelect }: TableProps<Row>) {
  if (loading) return <div><LoadingSpinner label={`Loading ${label}`} /><Skeleton /></div>
  if (!rows.length) return <EmptyState title="No records">{emptyMessage ?? 'Records will appear here when available.'}</EmptyState>
  return (
    <div role="region" aria-label={label} tabIndex={0} className="max-w-full overflow-x-auto rounded-control border border-line focus-visible:outline-2">
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">{label}</caption>
        <thead className="bg-page"><tr>
          {columns.map(column => (
            <th key={column.id} scope="col" className="px-3 py-2" aria-sort={sort?.id === column.id ? sort.direction : undefined}>
              {column.sortable && onSort ? (
                <button type="button" className="min-h-11 whitespace-nowrap underline decoration-line underline-offset-4 focus-visible:outline-2"
                  onClick={() => onSort(column.id)}>{column.heading} <span aria-hidden="true">{sort?.id !== column.id ? '↕' : sort.direction === 'ascending' ? '↑' : '↓'}</span></button>
              ) : column.heading}
            </th>
          ))}
          {onSelect && <th scope="col" className="px-3">Details</th>}
        </tr></thead>
        <tbody>{rows.map(row => (
          <tr key={rowKey(row)} className="border-t border-line">
            {columns.map(column => <td key={column.id} className="px-3 py-2">{column.cell(row)}</td>)}
            {onSelect && <td className="px-3"><button type="button" className="min-h-11 font-semibold text-brand underline" aria-label={`View details for ${rowKey(row)}`} onClick={() => onSelect(row)}>View</button></td>}
          </tr>
        ))}</tbody>
      </table>
    </div>
  )
}
