import { CheckCircle2, CircleAlert, X } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { cn } from '../utils/cn'
import { ToastContext } from './ToastContext'

const AUTO_CLOSE_MS = 4500

/** Small notifications at the bottom of the screen (centre on phones, right on desktop). */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback(
    ({ title, message, type = 'success' }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      setToasts((current) => [...current.slice(-2), { id, title, message, type }])
      setTimeout(() => dismiss(id), AUTO_CLOSE_MS)
    },
    [dismiss],
  )

  const value = useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-6 sm:items-end"
      >
        {toasts.map((toast) => {
          const Icon = toast.type === 'error' ? CircleAlert : CheckCircle2
          return (
            <div
              key={toast.id}
              role={toast.type === 'error' ? 'alert' : 'status'}
              className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-line/70 bg-white/90 p-4 shadow-lg shadow-brand-900/10 backdrop-blur motion-safe:animate-toast-in"
            >
              <span
                className={cn(
                  'flex size-9 shrink-0 items-center justify-center rounded-full',
                  toast.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-brand-100 text-brand-700',
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{toast.title}</p>
                {toast.message && <p className="text-sm text-muted">{toast.message}</p>}
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className="-m-1 inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-surface hover:text-ink"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
