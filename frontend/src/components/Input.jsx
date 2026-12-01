import { useId } from 'react'
import { cn } from '../utils/cn'

/**
 * Text input with the label above and the error or hint text below.
 * The error is linked with aria-describedby so screen readers read it.
 */
export default function Input({ label, error, hint, required = false, id, className, ...props }) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const messageId = `${inputId}-message`
  const message = error || hint

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-ink">
          {label}
          {required && <span className="text-red-600"> *</span>}
        </label>
      )}
      <input
        id={inputId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={cn(
          'min-h-11 w-full rounded-xl border bg-white px-4 text-base text-ink placeholder:text-muted',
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
