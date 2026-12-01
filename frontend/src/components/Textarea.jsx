import { useId } from 'react'
import { cn } from '../utils/cn'

/** Multi-line text field with the same look and error handling as <Input>. */
export default function Textarea({ label, error, hint, required = false, id, rows = 5, className, ...props }) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const messageId = `${fieldId}-message`
  const message = error || hint

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={fieldId} className="text-sm font-medium text-ink">
          {label}
          {required && <span className="text-red-600"> *</span>}
        </label>
      )}
      <textarea
        id={fieldId}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={cn(
          'w-full rounded-xl border bg-white px-4 py-3 text-base text-ink placeholder:text-muted',
          'transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-brand-500',
          error ? 'border-red-500' : 'border-line',
        )}
        {...props}
      />
      {message && (
        <p id={messageId} className={cn('text-sm', error ? 'text-red-700' : 'text-muted')}>
          {message}
        </p>
      )}
    </div>
  )
}
