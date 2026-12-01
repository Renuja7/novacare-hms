import { cn } from '../utils/cn'

/** Active / Inactive pill (the word is always shown, never colour only). */
export default function ActiveBadge({ active, activeLabel = 'Active', inactiveLabel = 'Inactive' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold',
        active ? 'bg-brand-100 text-brand-900' : 'bg-surface text-muted ring-1 ring-line',
      )}
    >
      <span className={cn('size-2 rounded-full', active ? 'bg-brand-500' : 'bg-muted')} aria-hidden="true" />
      {active ? activeLabel : inactiveLabel}
    </span>
  )
}
