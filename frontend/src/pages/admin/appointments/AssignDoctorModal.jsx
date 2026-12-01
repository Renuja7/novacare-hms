import { CircleAlert, UserRoundX } from 'lucide-react'
import { useState } from 'react'
import { assignDoctor, getAvailableDoctors } from '../../../api'
import Button from '../../../components/Button'
import EmptyState from '../../../components/EmptyState'
import ErrorState from '../../../components/ErrorState'
import Modal from '../../../components/Modal'
import Skeleton from '../../../components/Skeleton'
import { useAsync } from '../../../hooks/useAsync'
import { cn } from '../../../utils/cn'
import { formatFee, initialsOf } from '../../../utils/format'
import AppointmentSummary from './AppointmentSummary'

/**
 * Assign (PENDING) or reassign (ASSIGNED) a doctor. Only doctors of the same department
 * who are free at the appointment time are listed (the API checks again).
 * Render with key={appointment.id} so the choice resets for each appointment.
 */
export default function AssignDoctorModal({ appointment, onClose, onDone }) {
  const [selectedId, setSelectedId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const reassign = Boolean(appointment.doctor)

  const available = useAsync(
    () =>
      getAvailableDoctors({
        departmentId: appointment.department.id,
        date: appointment.date,
        time: appointment.time,
      }),
    [appointment.id],
  )

  const handleAssign = async () => {
    setSaving(true)
    setError(null)
    try {
      const updated = await assignDoctor(appointment.id, selectedId)
      onDone(updated, `${reassign ? 'Reassigned' : 'Assigned'} to ${updated.doctor.fullName}`)
    } catch (apiError) {
      setError(apiError.message)
      if (apiError.status === 409) available.reload()
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={reassign ? 'Reassign doctor' : 'Assign a doctor'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Close
          </Button>
          <Button onClick={handleAssign} disabled={!selectedId} loading={saving}>
            {reassign ? 'Reassign doctor' : 'Assign doctor'}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <AppointmentSummary appointment={appointment} />

        {error && (
          <p role="alert" className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}

        <div>
          <h3 className="text-base font-bold">Free doctors at this time</h3>
          <p className="text-sm text-muted">Same department, working at this time and not booked.</p>
        </div>

        {available.error && <ErrorState message={available.error.message} onRetry={available.reload} />}
        {available.loading && (
          <div className="space-y-2">
            {[1, 2].map((item) => (
              <Skeleton key={item} className="h-16 rounded-2xl" />
            ))}
          </div>
        )}
        {available.data?.length === 0 && (
          <EmptyState
            icon={UserRoundX}
            title="No doctor is free at this time"
            description="Ask the patient to choose another time, or cancel the request."
          />
        )}
        {available.data?.length > 0 && (
          <ul role="radiogroup" aria-label="Free doctors" className="space-y-2">
            {available.data.map((doctor) => {
              const selected = selectedId === doctor.id
              return (
                <li key={doctor.id}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setSelectedId(doctor.id)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-colors duration-200',
                      selected ? 'border-brand-700 bg-brand-50 ring-2 ring-brand-700' : 'border-line bg-white hover:bg-brand-50',
                    )}
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-900">
                      {initialsOf(doctor.fullName)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-ink">{doctor.fullName}</span>
                      <span className="block text-sm text-muted">{doctor.specialization}</span>
                    </span>
                    <span className="text-sm font-semibold text-ink">{formatFee(doctor.consultationFee)}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </Modal>
  )
}
