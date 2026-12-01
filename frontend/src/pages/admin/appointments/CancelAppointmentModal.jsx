import { CircleAlert } from 'lucide-react'
import { useState } from 'react'
import { cancelAppointmentAsAdmin } from '../../../api'
import Button from '../../../components/Button'
import Modal from '../../../components/Modal'
import Textarea from '../../../components/Textarea'
import AppointmentSummary from './AppointmentSummary'

/** Confirmation dialog for cancelling an appointment. A reason is required. */
export default function CancelAppointmentModal({ appointment, onClose, onDone }) {
  const [reason, setReason] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const handleCancel = async () => {
    if (!reason.trim()) {
      setError({ fieldErrors: { reason: 'Please tell the patient why the appointment is cancelled' } })
      return
    }
    setSaving(true)
    setError(null)
    try {
      const updated = await cancelAppointmentAsAdmin(appointment.id, reason.trim())
      onDone(updated, 'Appointment cancelled')
    } catch (apiError) {
      setError(apiError)
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Cancel appointment?"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Keep appointment
          </Button>
          <Button variant="danger" onClick={handleCancel} loading={saving}>
            Cancel appointment
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <AppointmentSummary appointment={appointment} />
        <p className="text-muted">
          The time slot becomes free again. This cannot be undone; the patient will need to book again.
        </p>
        {error && !error.fieldErrors?.reason && (
          <p role="alert" className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {error.message}
          </p>
        )}
        <Textarea
          label="Reason"
          name="reason"
          required
          rows={3}
          maxLength={255}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          error={error?.fieldErrors?.reason}
          hint={`${reason.length}/255 characters. The patient can see this reason.`}
        />
      </div>
    </Modal>
  )
}
