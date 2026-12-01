import { ArrowRight, CalendarCheck, CalendarPlus, CircleCheckBig, Clock, Hourglass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getMyAppointments } from '../../api'
import AppointmentCard from '../../components/AppointmentCard'
import { ARROW_CLASSES, buttonClasses } from '../../components/buttonClasses'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import Skeleton from '../../components/Skeleton'
import StatCard from '../../components/StatCard'
import { useAsync } from '../../hooks/useAsync'
import { useAuth } from '../../hooks/useAuth'
import { bookingReference, isUpcoming, STATUS_HELP } from '../../utils/appointments'
import { formatShortDate, formatTime12h } from '../../utils/date'
import { firstName } from '../../utils/format'

/** Next appointment highlighted in a deep forest card. */
function NextAppointment({ appointment }) {
  return (
    <section
      aria-labelledby="next-title"
      className="relative overflow-hidden rounded-3xl bg-brand-900 p-6 text-white sm:p-8"
    >
      <div className="absolute -right-16 -top-16 size-56 rounded-full bg-brand-800 blur-2xl" aria-hidden="true" />
      <div className="relative">
        <p id="next-title" className="text-sm font-semibold text-brand-100">
          Your next appointment
        </p>
        <h2 className="mt-2 text-2xl text-white sm:text-3xl">
          {appointment.doctor ? appointment.doctor.fullName : `${appointment.department.name} (doctor pending)`}
        </h2>
        <p className="text-brand-100">{appointment.doctor?.specialization ?? appointment.department.name}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 font-semibold">
            <CalendarCheck className="size-4" aria-hidden="true" />
            {formatShortDate(appointment.date)}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 font-semibold">
            <Clock className="size-4" aria-hidden="true" />
            {formatTime12h(appointment.time)}
          </span>
          <span className="inline-flex items-center rounded-full bg-white/10 px-4 py-2 text-sm">
            {bookingReference(appointment.id)}
          </span>
        </div>
        <p className="mt-4 max-w-xl text-brand-100">{STATUS_HELP[appointment.status]}</p>
      </div>
    </section>
  )
}

export default function PatientDashboardPage() {
  const { user } = useAuth()
  const appointments = useAsync(() => getMyAppointments({ size: 100 }), [])
  const all = appointments.data?.content ?? []

  const upcoming = all.filter((item) => isUpcoming(item)).sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
  const pendingCount = all.filter((item) => item.status === 'PENDING').length
  const completedCount = all.filter((item) => item.status === 'COMPLETED').length

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-muted">Welcome back,</p>
          <h2 className="text-3xl">{firstName(user.fullName)}</h2>
        </div>
        <Link to="/patient/book" className={buttonClasses({ size: 'lg', className: 'self-start sm:self-auto' })}>
          <CalendarPlus className="size-5" aria-hidden="true" />
          Book appointment
        </Link>
      </div>

      {appointments.error && <ErrorState message={appointments.error.message} onRetry={appointments.reload} />}

      {appointments.loading ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-24 rounded-3xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard icon={CalendarCheck} label="Upcoming visits" value={upcoming.length} />
          <StatCard icon={Hourglass} label="Pending requests" value={pendingCount} />
          <StatCard icon={CircleCheckBig} label="Completed visits" value={completedCount} />
        </div>
      )}

      {appointments.loading && <Skeleton className="h-48 rounded-3xl" />}
      {!appointments.loading && upcoming[0] && <NextAppointment appointment={upcoming[0]} />}

      {appointments.data && (
        <section aria-labelledby="upcoming-title" className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 id="upcoming-title" className="text-xl">
              Upcoming
            </h2>
            <Link to="/patient/appointments" className="inline-flex min-h-11 items-center gap-1 font-semibold text-brand-700 hover:underline">
              View all
              <ArrowRight className={ARROW_CLASSES} aria-hidden="true" />
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <EmptyState
              icon={CalendarPlus}
              title="No upcoming appointments"
              description="Book a visit with a specialist in a few clicks."
              action={
                <Link to="/patient/book" className={buttonClasses()}>
                  Book appointment
                </Link>
              }
            />
          ) : (
            upcoming.slice(0, 3).map((appointment) => <AppointmentCard key={appointment.id} appointment={appointment} />)
          )}
        </section>
      )}
    </div>
  )
}
