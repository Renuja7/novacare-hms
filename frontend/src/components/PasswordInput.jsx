import { Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'
import { cn } from '../utils/cn'

/** Password field with a show/hide button. Same look as <Input>. */
export default function PasswordInput({ label, error, hint, required = false, id, className, ...props }) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const messageId = `${inputId}-message`
  const [visible, setVisible] = useState(false)
  const message = error || hint

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-ink">
          {label}
          {required && <span className="text-red-600"> *</span>}
        </label>
      )}
      <div className="relative">
        <input
          id={inputId}
          type={visible ? 'text' : 'password'}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            'min-h-12 w-full rounded-xl border bg-white pl-4 pr-12 text-base text-ink placeholder:text-muted',
            'transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-brand-500',
            error ? 'border-red-500' : 'border-line',
          )}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="absolute right-0.5 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-xl text-muted hover:text-ink"
        >
          {visible ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
        </button>
      </div>
      {message && (
        <p id={messageId} className={cn('text-sm', error ? 'text-red-700' : 'text-muted')}>
          {message}
        </p>
      )}
    </div>
  )
}
