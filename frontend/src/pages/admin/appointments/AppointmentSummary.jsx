import StatusBadge from '../../../components/StatusBadge'
import { bookingReference } from '../../../utils/appointments'
import { formatShortDate, formatTime12h } from '../../../utils/date'

/** Short appointment header used inside the admin modals. */
export default function AppointmentSummary({ appointment }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-bold text-ink">{appointment.patient.fullName}</p>
        <StatusBadge status={appointment.status} />
      </div>
      <p className="mt-1 text-sm text-muted">
        {appointment.department.name} · {formatShortDate(appointment.date)} at {formatTime12h(appointment.time)}
      </p>
      <p className="mt-1 text-sm text-muted">
        {appointment.doctor ? `Doctor: ${appointment.doctor.fullName}` : 'No doctor assigned yet'} ·{' '}
        {bookingReference(appointment.id)}
      </p>
    </div>
  )
}
