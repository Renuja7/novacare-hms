import { ChevronDown } from 'lucide-react'
import { useId } from 'react'
import { cn } from '../utils/cn'

/** Native select (best on phones) with the same look as <Input>. */
export default function Select({ label, error, required = false, id, className, children, ...props }) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const messageId = `${fieldId}-message`

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={fieldId} className="text-sm font-medium text-ink">
          {label}
          {required && <span className="text-red-600"> *</span>}
        </label>
      )}
      <div className="relative">
        <select
          id={fieldId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? messageId : undefined}
          className={cn(
            'min-h-11 w-full appearance-none rounded-xl border bg-white py-2 pl-4 pr-10 text-base text-ink',
            'transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-brand-500',
            error ? 'border-red-500' : 'border-line',
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
      </div>
      {error && (
        <p id={messageId} className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
