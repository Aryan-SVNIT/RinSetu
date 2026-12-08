import { Button } from './Button'

type PaginationProps = { page: number; pageCount: number; onChange: (page: number) => void }

export function Pagination({ page, pageCount, onChange }: PaginationProps) {
  if (pageCount < 1) return null
  return (
    <nav aria-label="Table pagination" className="mt-4 flex flex-wrap items-center justify-between gap-2">
      <Button variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</Button>
      <span aria-live="polite" className="text-sm tabular-nums">Page {page} of {pageCount}</span>
      <Button variant="secondary" disabled={page >= pageCount} onClick={() => onChange(page + 1)}>Next</Button>
    </nav>
  )
}
