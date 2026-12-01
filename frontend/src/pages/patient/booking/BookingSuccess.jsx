import { CalendarPlus, CheckCircle2, ClipboardList, Send } from 'lucide-react'
import { Link } from 'react-router-dom'
import AppointmentCard from '../../../components/AppointmentCard'
import Button from '../../../components/Button'
import { buttonClasses } from '../../../components/buttonClasses'
import { bookingReference } from '../../../utils/appointments'

/** Shown after a successful booking, with the booking reference. */
export default function BookingSuccess({ appointment, onBookAnother }) {
  const pending = appointment.status === 'PENDING'
  const Icon = pending ? Send : CheckCircle2

  return (
    <section aria-labelledby="success-title" className="mx-auto max-w-2xl text-center">
      <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-brand-100 text-brand-700">
        <Icon className="size-10" aria-hidden="true" />
      </span>
      <h2 id="success-title" className="mt-6 text-3xl">
        {pending ? 'Request sent' : 'Appointment booked'}
      </h2>
      <p className="mt-2 text-lg text-muted">
        {pending
          ? 'We will assign a free doctor from this department and let you know in My appointments.'
          : 'Your doctor will confirm the visit soon. You can follow it in My appointments.'}
      </p>
      <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-5 py-2 text-brand-900">
        Booking reference
        <span className="text-lg font-extrabold tracking-wide">{bookingReference(appointment.id)}</span>
      </p>

      <div className="mt-8 text-left">
        <AppointmentCard appointment={appointment} showHelp />
      </div>

      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link to="/patient/appointments" className={buttonClasses({ size: 'lg' })}>
          <ClipboardList className="size-5" aria-hidden="true" />
          My appointments
        </Link>
        <Button variant="secondary" size="lg" onClick={onBookAnother}>
          <CalendarPlus className="size-5" aria-hidden="true" />
          Book another
        </Button>
      </div>
    </section>
  )
}
