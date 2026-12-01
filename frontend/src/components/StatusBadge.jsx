import { cn } from '../utils/cn'

/** Soft background + dark text. The status word is always shown (never colour only). */
const STYLES = {
  PENDING: 'bg-amber-100 text-amber-900',
  ASSIGNED: 'bg-blue-100 text-blue-900',
  CONFIRMED: 'bg-indigo-100 text-indigo-900',
  COMPLETED: 'bg-brand-100 text-brand-900',
  CANCELLED: 'bg-red-100 text-red-900',
}

const LABELS = {
  PENDING: 'Pending',
  ASSIGNED: 'Assigned',
  CONFIRMED: 'Confirmed',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
}

export default function StatusBadge({ status, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold',
        STYLES[status] ?? 'bg-surface text-muted',
        className,
      )}
    >
      {LABELS[status] ?? status}
    </span>
  )
}
