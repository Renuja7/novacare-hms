import { AlertTriangle, RotateCcw } from 'lucide-react'
import Button from './Button'

/** Shown when data could not be loaded, with a retry button. */
export default function ErrorState({ message = 'Something went wrong while loading.', onRetry }) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center">
      <AlertTriangle className="size-8 text-red-700" aria-hidden="true" />
      <p className="mt-3 text-red-800">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
          <RotateCcw className="size-4" aria-hidden="true" />
          Try again
        </Button>
      )}
    </div>
  )
}
