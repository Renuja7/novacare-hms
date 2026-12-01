import { Check } from 'lucide-react'
import { cn } from '../../../utils/cn'

import { STEPS } from './steps'

/**
 * Phones: "Step 2 of 4" with a progress bar. Tablet and up: a clickable stepper
 * (only finished steps can be clicked).
 */
export default function StepProgress({ step, onStepClick }) {
  const percent = (step / STEPS.length) * 100

  return (
    <nav aria-label="Booking progress">
      <div className="md:hidden">
        <p className="text-sm font-semibold text-muted">
          Step {step} of {STEPS.length}: <span className="text-ink">{STEPS[step - 1]}</span>
        </p>
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-brand-100"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          aria-valuenow={step}
          aria-label="Booking progress"
        >
          <div className="h-full rounded-full bg-brand-700 transition-all duration-300" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <ol className="hidden items-center gap-2 md:flex">
        {STEPS.map((label, index) => {
          const number = index + 1
          const done = number < step
          const current = number === step
          return (
            <li key={label} className="flex flex-1 items-center gap-2">
              <button
                type="button"
                onClick={() => done && onStepClick(number)}
                disabled={!done}
                aria-current={current ? 'step' : undefined}
                className={cn(
                  'flex min-h-11 items-center gap-2 rounded-full pr-3 text-sm font-semibold',
                  done ? 'text-brand-800 hover:bg-brand-50' : current ? 'text-ink' : 'text-muted',
                  !done && 'cursor-default',
                )}
              >
                <span
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-full',
                    done && 'bg-brand-700 text-white',
                    current && 'bg-brand-900 text-white',
                    !done && !current && 'border border-line bg-white text-muted',
                  )}
                >
                  {done ? <Check className="size-4" aria-hidden="true" /> : number}
                </span>
                {label}
              </button>
              {number < STEPS.length && (
                <span className={cn('h-0.5 flex-1 rounded-full', done ? 'bg-brand-700' : 'bg-line')} aria-hidden="true" />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
