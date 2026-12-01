import { CalendarOff, CircleAlert, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useAsync } from '../../hooks/useAsync'
import { useToast } from '../../hooks/useToast'
import { formatShortDate, todayIso } from '../../utils/date'
import Button from '../Button'
import EmptyState from '../EmptyState'
import ErrorState from '../ErrorState'
import Input from '../Input'
import Skeleton from '../Skeleton'

/**
 * Add, list and remove upcoming leave days. Used by admins (any doctor) and doctors (their own).
 * api: { load(), add({ leaveDate, reason }), remove(leaveId) }; resourceKey reloads the list when it changes.
 */
export default function LeaveDaysManager({ api, resourceKey }) {
  const { showToast } = useToast()
  const leaves = useAsync(() => api.load(), [resourceKey])
  const [form, setForm] = useState({ leaveDate: '', reason: '' })
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [removingId, setRemovingId] = useState(null)

  const handleAdd = async (event) => {
    event.preventDefault()
    if (!form.leaveDate) {
      setError({ fieldErrors: { leaveDate: 'Please choose a date' } })
      return
    }
    setSaving(true)
    setError(null)
    try {
      await api.add({ leaveDate: form.leaveDate, reason: form.reason.trim() || null })
      showToast({ title: 'Leave day added', message: formatShortDate(form.leaveDate) })
      setForm({ leaveDate: '', reason: '' })
      leaves.reload()
    } catch (apiError) {
      setError(apiError)
    } finally {
      setSaving(false)
    }
  }

  const handleRemove = async (leave) => {
    setRemovingId(leave.id)
    try {
      await api.remove(leave.id)
      showToast({ title: 'Leave day removed', message: formatShortDate(leave.leaveDate) })
      leaves.reload()
    } catch (apiError) {
      showToast({ type: 'error', title: 'Could not remove leave day', message: apiError.message })
    } finally {
      setRemovingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} noValidate className="space-y-4 rounded-2xl border border-line bg-surface p-4">
        <h3 className="text-base font-bold">Add a leave day</h3>
        <p className="text-sm text-muted">No free slots are offered on leave days. Days with booked appointments cannot be added.</p>
        {error && !error.fieldErrors?.leaveDate && (
          <p role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {error.message}
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Date"
            type="date"
            required
            min={todayIso()}
            value={form.leaveDate}
            onChange={(event) => setForm((current) => ({ ...current, leaveDate: event.target.value }))}
            error={error?.fieldErrors?.leaveDate}
          />
          <Input
            label="Reason (optional)"
            maxLength={255}
            value={form.reason}
            onChange={(event) => setForm((current) => ({ ...current, reason: event.target.value }))}
          />
        </div>
        <Button type="submit" loading={saving}>
          {!saving && <Plus className="size-4" aria-hidden="true" />}
          Add leave day
        </Button>
      </form>

      <div>
        <h3 className="text-base font-bold">Upcoming leave days</h3>
        <div className="mt-3">
          {leaves.error && <ErrorState message={leaves.error.message} onRetry={leaves.reload} />}
          {leaves.loading && <Skeleton className="h-20 rounded-2xl" />}
          {leaves.data?.length === 0 && (
            <EmptyState icon={CalendarOff} title="No upcoming leave days" description="Every scheduled day is a working day." />
          )}
          {leaves.data?.length > 0 && (
            <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
              {leaves.data.map((leave) => (
                <li key={leave.id} className="flex items-center gap-3 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ink">{formatShortDate(leave.leaveDate)}</p>
                    {leave.reason && <p className="text-sm text-muted">{leave.reason}</p>}
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="min-h-11 text-red-800 hover:bg-red-50"
                    loading={removingId === leave.id}
                    onClick={() => handleRemove(leave)}
                    aria-label={`Remove leave day ${formatShortDate(leave.leaveDate)}`}
                  >
                    {removingId !== leave.id && <Trash2 className="size-4" aria-hidden="true" />}
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
