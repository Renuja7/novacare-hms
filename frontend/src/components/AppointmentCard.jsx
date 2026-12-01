import { Clock, Hospital, Stethoscope, Wallet } from 'lucide-react'
import { bookingReference, STATUS_HELP } from '../utils/appointments'
import { cn } from '../utils/cn'
import { formatTime12h, parseIsoDate } from '../utils/date'
import { formatFee } from '../utils/format'
import StatusBadge from './StatusBadge'

/**
 * One appointment: date block, doctor or department, time, fee, status and reason.
 * viewer="doctor" shows the patient as the title. actions: optional buttons at the bottom.
 */
export default function AppointmentCard({ appointment, showHelp = false, viewer = 'patient', actions, className }) {
  const forDoctor = viewer === 'doctor'
  const title = forDoctor ? appointment.patient.fullName : appointment.doctor ? appointment.doctor.fullName : 'Any available doctor'
  const subtitle = forDoctor
    ? 'Patient'
    : appointment.doctor
      ? appointment.doctor.specialization
      : 'A doctor will be assigned by our team'
  const date = parseIsoDate(appointment.date)
  const muted = appointment.status === 'CANCELLED' || appointment.status === 'COMPLETED'

  return (
    <article
      className={cn(
        'flex flex-col gap-4 rounded-3xl border border-line bg-white p-5 shadow-soft sm:flex-row sm:items-start sm:p-6',
        className,
      )}
    >
      <div
        className={cn(
          'flex w-16 shrink-0 flex-col items-center rounded-2xl py-2',
          muted ? 'bg-surface text-muted' : 'bg-brand-100 text-brand-900',
        )}
      >
        <span className="text-sm font-semibold uppercase">{date.toLocaleDateString('en-GB', { month: 'short' })}</span>
        <span className="text-2xl font-extrabold leading-none">{date.getDate()}</span>
        <span className="text-sm">{date.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-lg">{title}</h3>
            <p className="text-sm text-muted">{subtitle}</p>
          </div>
          <StatusBadge status={appointment.status} />
        </div>

        <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
          <div className="flex items-center gap-2">
            <dt className="sr-only">Time</dt>
            <Clock className="size-4 text-brand-700" aria-hidden="true" />
            <dd className="font-semibold text-ink">{formatTime12h(appointment.time)}</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt className="sr-only">Department</dt>
            <Hospital className="size-4 text-brand-700" aria-hidden="true" />
            <dd className="text-ink">{appointment.department.name}</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt className="sr-only">Fee</dt>
            <Wallet className="size-4 text-brand-700" aria-hidden="true" />
            <dd className="text-ink">{appointment.fee !== null ? formatFee(appointment.fee) : 'Set when assigned'}</dd>
          </div>
        </dl>

        {appointment.reason && (
          <p className="mt-3 flex items-start gap-2 text-sm text-muted">
            <Stethoscope className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {appointment.reason}
          </p>
        )}
        {appointment.cancelReason && (
          <p className="mt-2 text-sm text-red-800">Cancelled: {appointment.cancelReason}</p>
        )}
        {showHelp && <p className="mt-3 rounded-xl bg-surface px-3 py-2 text-sm text-muted">{STATUS_HELP[appointment.status]}</p>}

        <p className="mt-3 text-sm text-muted">
          Reference <span className="font-semibold text-ink">{bookingReference(appointment.id)}</span>
        </p>
        {actions && <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">{actions}</div>}
      </div>
    </article>
  )
}
