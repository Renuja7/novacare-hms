import { CalendarX2 } from 'lucide-react'
import { useId } from 'react'
import EmptyState from '../../../components/EmptyState'
import ErrorState from '../../../components/ErrorState'
import Skeleton from '../../../components/Skeleton'
import { cn } from '../../../utils/cn'
import { formatShortDate, formatTime12h, parseIsoDate, todayIso, toIsoDate, weekdayCode } from '../../../utils/date'

const CHIP_DAYS = 14

function nextDays() {
  return Array.from({ length: CHIP_DAYS }, (_, index) => {
    const day = new Date()
    day.setDate(day.getDate() + index)
    return toIsoDate(day)
  })
}

const GROUPS = [
  { label: 'Morning', test: (time) => time < '12:00' },
  { label: 'Afternoon', test: (time) => time >= '12:00' && time < '17:00' },
  { label: 'Evening', test: (time) => time >= '17:00' },
]

/**
 * workingDays: weekday codes the chosen doctor works ("MON"...), or null for "any doctor".
 * slots: useAsync result with a list of "HH:mm" strings.
 */
export default function DateTimeStep({ date, onDateChange, time, onTimeChange, slots, workingDays, isAny }) {
  const dateInputId = useId()
  const days = nextDays()

  return (
    <section aria-labelledby="datetime-step-title">
      <h2 id="datetime-step-title" className="text-2xl">
        Pick a date and time
      </h2>
      <p className="mt-1 text-muted">
        {isAny
          ? 'These are times when at least one doctor in this department is free.'
          : 'Only free time slots from the doctor’s schedule are shown.'}
      </p>

      <h3 className="mt-6 text-base font-bold">Date</h3>
      <div role="radiogroup" aria-label="Choose a date" className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-2 md:mx-0 md:flex-wrap md:px-0">
        {days.map((day) => {
          const off = workingDays && !workingDays.includes(weekdayCode(day))
          const selected = day === date
          const label = parseIsoDate(day)
          return (
            <button
              key={day}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${formatShortDate(day)}${off ? ', doctor not working' : ''}`}
              disabled={off}
              onClick={() => onDateChange(day)}
              className={cn(
                'flex w-16 shrink-0 flex-col items-center rounded-2xl border py-2 transition-colors duration-200',
                selected && 'border-brand-900 bg-brand-900 text-white',
                !selected && !off && 'border-line bg-white text-ink hover:border-brand-200 hover:bg-brand-50',
                off && 'cursor-not-allowed border-dashed border-line bg-surface text-muted',
              )}
            >
              <span className={cn('text-sm', selected ? 'text-brand-100' : 'text-muted')}>
                {day === todayIso() ? 'Today' : label.toLocaleDateString('en-GB', { weekday: 'short' })}
              </span>
              <span className="text-lg font-bold">{label.getDate()}</span>
              <span className={cn('text-sm', selected ? 'text-brand-100' : 'text-muted')}>
                {off ? 'Off' : label.toLocaleDateString('en-GB', { month: 'short' })}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label htmlFor={dateInputId} className="text-sm font-medium text-muted">
          Another date:
        </label>
        <input
          id={dateInputId}
          type="date"
          min={todayIso()}
          value={date}
          onChange={(event) => event.target.value && onDateChange(event.target.value)}
          className="min-h-11 rounded-full border border-line bg-white px-4 text-base text-ink focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>

      <h3 className="mt-8 text-base font-bold">Time on {formatShortDate(date)}</h3>
      <div className="mt-3" aria-live="polite">
        {slots.error && <ErrorState message={slots.error.message} onRetry={slots.reload} />}
        {slots.loading && (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
            {Array.from({ length: 10 }, (_, index) => (
              <Skeleton key={index} className="h-11 rounded-full" />
            ))}
          </div>
        )}
        {slots.data?.length === 0 && (
          <EmptyState
            icon={CalendarX2}
            title="No free times on this day"
            description="The doctor may be off or fully booked. Please choose another date."
          />
        )}
        {slots.data?.length > 0 &&
          GROUPS.map((group) => {
            const groupSlots = slots.data.filter(group.test)
            if (!groupSlots.length) return null
            return (
              <div key={group.label} className="mb-5">
                <p className="mb-2 text-sm font-semibold text-muted">{group.label}</p>
                <div role="radiogroup" aria-label={`${group.label} times`} className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
                  {groupSlots.map((slot) => {
                    const selected = slot === time
                    return (
                      <button
                        key={slot}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => onTimeChange(slot)}
                        className={cn(
                          'min-h-11 rounded-full border text-sm font-semibold transition-colors duration-200',
                          selected
                            ? 'border-brand-900 bg-brand-900 text-white'
                            : 'border-line bg-white text-ink hover:border-brand-200 hover:bg-brand-50',
                        )}
                      >
                        {formatTime12h(slot)}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
      </div>
    </section>
  )
}
