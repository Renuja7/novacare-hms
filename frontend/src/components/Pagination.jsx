import { ChevronLeft, ChevronRight } from 'lucide-react'
import Button from './Button'

/** Previous / Next pagination for a backend PageResponse. Hidden when there is one page. */
export default function Pagination({ page, onPageChange, label = 'items' }) {
  if (!page || page.totalPages <= 1) return null
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-4">
      <Button variant="secondary" disabled={page.page === 0} onClick={() => onPageChange(page.page - 1)}>
        <ChevronLeft className="size-5" aria-hidden="true" />
        Previous
      </Button>
      <span className="text-center text-sm text-muted">
        Page {page.page + 1} of {page.totalPages} · {page.totalElements} {label}
      </span>
      <Button variant="secondary" disabled={page.last} onClick={() => onPageChange(page.page + 1)}>
        Next
        <ChevronRight className="size-5" aria-hidden="true" />
      </Button>
    </nav>
  )
}
