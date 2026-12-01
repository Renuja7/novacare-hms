import { CircleAlert, Save } from 'lucide-react'
import { useState } from 'react'
import { cn } from '../../utils/cn'
import Button from '../Button'

const DAYS = [
  { code: 'MON', label: 'Monday' },
  { code: 'TUE', label: 'Tuesday' },
  { code: 'WED', label: 'Wednesday' },
  { code: 'THU', label: 'Thursday' },
  { code: 'FRI', label: 'Friday' },
  { code: 'SAT', label: 'Saturday' },
  { code: 'SUN', label: 'Sunday' },
]
const SLOT_OPTIONS = [10, 15, 20, 30, 45, 60]
const FIELD =
  'mt-1 min-h-11 w-full rounded-xl border border-line bg-white px-3 text-base text-ink focus:outline-none focus:ring-2 focus:ring-brand-500'

function slotCount(row) {
  const [sh, sm] = row.startTime.split(':').map(Number)
  const [eh, em] = row.endTime.split(':').map(Number)
  const minutes = eh * 60 + em - (sh * 60 + sm)
  return minutes > 0 ? Math.floor(minutes / row.slotMinutes) : 0
}

/**
 * Weekly working hours editor used by admins (any doctor) and doctors (their own).
 * initial: [{ dayOfWeek, startTime, endTime, slotMinutes }]
 * onSave(days): async; throw an ApiError to show it in the form.
 */
export default function ScheduleForm({ initial, onSave }) {
  const [rows, setRows] = useState(() =>
    DAYS.map(({ code }) => {
      const existing = initial.find((day) => day.dayOfWeek === code)
      return {
        dayOfWeek: code,
        enabled: Boolean(existing),
        startTime: existing?.startTime.slice(0, 5) ?? '09:00',
        endTime: existing?.endTime.slice(0, 5) ?? '13:00',
        slotMinutes: existing?.slotMinutes ?? 20,
      }
    }),
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const update = (code, changes) =>
    setRows((current) => current.map((row) => (row.dayOfWeek === code ? { ...row, ...changes } : row)))

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      await onSave(
        rows
          .filter((row) => row.enabled)
          .map(({ dayOfWeek, startTime, endTime, slotMinutes }) => ({ dayOfWeek, startTime, endTime, slotMinutes: Number(slotMinutes) })),
      )
    } catch (apiError) {
      setError(apiError.message)
    } finally {
      setSaving(false)
    }
  }

  const workingDays = rows.filter((row) => row.enabled).length

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <p className="text-sm text-muted">
        Turn on the working days. A new schedule does not change appointments that are already booked.
      </p>
      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
      {rows.map((row) => {
        const label = DAYS.find((day) => day.code === row.dayOfWeek).label
        return (
          <fieldset
            key={row.dayOfWeek}
            className={cn('rounded-2xl border p-3', row.enabled ? 'border-brand-200 bg-brand-50' : 'border-line bg-white')}
          >
            <legend className="sr-only">{label}</legend>
            <label className="flex min-h-11 cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={row.enabled}
                onChange={(event) => update(row.dayOfWeek, { enabled: event.target.checked })}
                className="size-5 accent-brand-700"
              />
              <span className="font-semibold text-ink">{label}</span>
              <span className="ml-auto text-sm text-muted">{row.enabled ? `${slotCount(row)} slots` : 'Day off'}</span>
            </label>
            {row.enabled && (
              <div className="mt-2 grid grid-cols-3 gap-2">
                <label className="text-sm text-muted">
                  Start
                  <input type="time" step={300} value={row.startTime} onChange={(event) => update(row.dayOfWeek, { startTime: event.target.value })} className={FIELD} />
                </label>
                <label className="text-sm text-muted">
                  End
                  <input type="time" step={300} value={row.endTime} onChange={(event) => update(row.dayOfWeek, { endTime: event.target.value })} className={FIELD} />
                </label>
                <label className="text-sm text-muted">
                  Slot
                  <select value={row.slotMinutes} onChange={(event) => update(row.dayOfWeek, { slotMinutes: Number(event.target.value) })} className={FIELD}>
                    {SLOT_OPTIONS.map((minutes) => (
                      <option key={minutes} value={minutes}>
                        {minutes} min
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </fieldset>
        )
      })}
      <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          {workingDays} working day{workingDays === 1 ? '' : 's'} per week
        </p>
        <Button type="submit" loading={saving}>
          {!saving && <Save className="size-4" aria-hidden="true" />}
          Save schedule
        </Button>
      </div>
    </form>
  )
}
