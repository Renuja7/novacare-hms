import { CheckCheck, CircleCheck, Eye } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { completeAppointment, confirmAppointment } from '../../api'
import Button from '../../components/Button'
import { buttonClasses } from '../../components/buttonClasses'
import ConfirmDialog from '../../components/ConfirmDialog'
import { useToast } from '../../hooks/useToast'
import { todayIso } from '../../utils/date'

/**
 * Confirm (ASSIGNED) and complete (CONFIRMED, from the appointment date) buttons.
 * Completing asks first because it cannot be undone. onChanged(updated) refreshes the page.
 */
export default function DoctorAppointmentActions({ appointment, onChanged, showDetailsLink = true }) {
  const { showToast } = useToast()
  const [confirming, setConfirming] = useState(false)
  const [askComplete, setAskComplete] = useState(false)

  const canConfirm = appointment.status === 'ASSIGNED'
  const canComplete = appointment.status === 'CONFIRMED' && appointment.date <= todayIso()

  const handleConfirm = async () => {
    setConfirming(true)
    try {
      const updated = await confirmAppointment(appointment.id)
      showToast({ title: 'Appointment confirmed', message: updated.patient.fullName })
      onChanged(updated)
    } catch (apiError) {
      showToast({ type: 'error', title: 'Could not confirm', message: apiError.message })
    } finally {
      setConfirming(false)
    }
  }

  return (
    <>
      {canConfirm && (
        <Button size="sm" className="min-h-11" loading={confirming} onClick={handleConfirm}>
          {!confirming && <CircleCheck className="size-4" aria-hidden="true" />}
          Confirm
        </Button>
      )}
      {canComplete && (
        <Button size="sm" className="min-h-11" onClick={() => setAskComplete(true)}>
          <CheckCheck className="size-4" aria-hidden="true" />
          Mark completed
        </Button>
      )}
      {appointment.status === 'CONFIRMED' && !canComplete && (
        <span className="inline-flex min-h-11 items-center text-sm text-muted">Can be completed on the visit day</span>
      )}
      {showDetailsLink && (
        <Link to={`/doctor/appointments/${appointment.id}`} className={buttonClasses({ variant: 'ghost', size: 'sm', className: 'min-h-11' })}>
          <Eye className="size-4" aria-hidden="true" />
          Details
        </Link>
      )}

      {askComplete && (
        <ConfirmDialog
          title="Mark this visit as completed?"
          message={`${appointment.patient.fullName}'s appointment will be marked as completed. This cannot be undone.`}
          confirmLabel="Mark completed"
          onClose={() => setAskComplete(false)}
          onConfirm={async () => {
            const updated = await completeAppointment(appointment.id)
            setAskComplete(false)
            showToast({ title: 'Visit completed', message: updated.patient.fullName })
            onChanged(updated)
          }}
        />
      )}
    </>
  )
}
