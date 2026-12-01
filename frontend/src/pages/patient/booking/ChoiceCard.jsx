import { Check } from 'lucide-react'
import { cn } from '../../../utils/cn'

/** Big selectable card used for departments and doctors (a radio-like button). */
export default function ChoiceCard({ selected, onClick, children, className }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        'relative flex h-full w-full items-start gap-4 rounded-3xl border bg-white p-5 text-left shadow-soft transition duration-200',
        selected
          ? 'border-brand-700 ring-2 ring-brand-700'
          : 'border-line hover:border-brand-200 motion-safe:hover:-translate-y-0.5',
        className,
      )}
    >
      {children}
      {selected && (
        <span className="absolute right-4 top-4 flex size-7 items-center justify-center rounded-full bg-brand-700 text-white">
          <Check className="size-4" aria-hidden="true" />
        </span>
      )}
    </button>
  )
}
