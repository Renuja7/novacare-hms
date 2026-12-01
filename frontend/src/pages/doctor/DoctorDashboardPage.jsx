import { ArrowRight, CalendarCheck, CheckCheck, ClipboardList, Hourglass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getMyDoctorAppointments } from '../../api'
import AppointmentCard from '../../components/AppointmentCard'
import { ARROW_CLASSES } from '../../components/buttonClasses'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import Skeleton from '../../components/Skeleton'
import StatCard from '../../components/StatCard'
import { useAsync } from '../../hooks/useAsync'
import { useAuth } from '../../hooks/useAuth'
import { formatShortDate, todayIso } from '../../utils/date'
import { firstName } from '../../utils/format'
import DoctorAppointmentActions from './DoctorAppointmentActions'

const UPCOMING_SHOWN = 5

/** Today's agenda with confirm/complete actions, plus the next upcoming visits. */
export default function DoctorDashboardPage() {
  const { user } = useAuth()
  const today = todayIso()
  const appointments = useAsync(() => getMyDoctorAppointments({ size: 100 }), [])
  const all = appointments.data?.content ?? []

  const todayList = all.filter((item) => item.date === today && item.status !== 'CANCELLED')
  const upcoming = all.filter((item) => item.date > today && ['ASSIGNED', 'CONFIRMED'].includes(item.status))
  const toConfirm = all.filter((item) => item.status === 'ASSIGNED' && item.date >= today).length
  const completedToday = todayList.filter((item) => item.status === 'COMPLETED').length

  return (
    <div className="space-y-6">
      <div>
        <p className="text-muted">{formatShortDate(today)}</p>
        <h2 className="text-3xl">Good day, Dr. {firstName(user.fullName)}</h2>
      </div>

      {appointments.error && <ErrorState message={appointments.error.message} onRetry={appointments.reload} />}

      <div className="grid gap-4 sm:grid-cols-3">
        {appointments.loading ? (
          [1, 2, 3].map((item) => <Skeleton key={item} className="h-24 rounded-3xl" />)
        ) : (
          <>
            <StatCard icon={ClipboardList} label="Today" value={todayList.length} />
            <StatCard icon={Hourglass} label="Waiting for your confirmation" value={toConfirm} />
            <StatCard icon={CheckCheck} label="Completed today" value={completedToday} />
          </>
        )}
      </div>

      <section aria-labelledby="today-title" className="space-y-4">
        <h2 id="today-title" className="text-xl">
          Today&apos;s appointments
        </h2>
        {appointments.loading && [1, 2].map((item) => <Skeleton key={item} className="h-40 rounded-3xl" />)}
        {appointments.data && todayList.length === 0 && (
          <EmptyState icon={CalendarCheck} title="No appointments today" description="Enjoy a calm day. New bookings will appear here." />
        )}
        {todayList.map((appointment) => (
          <AppointmentCard
            key={appointment.id}
            appointment={appointment}
            viewer="doctor"
            actions={<DoctorAppointmentActions appointment={appointment} onChanged={appointments.reload} />}
          />
        ))}
      </section>

      {appointments.data && (
        <section aria-labelledby="upcoming-title" className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 id="upcoming-title" className="text-xl">
              Upcoming
            </h2>
            <Link to="/doctor/appointments" className="inline-flex min-h-11 items-center gap-1 font-semibold text-brand-700 hover:underline">
              All appointments
              <ArrowRight className={ARROW_CLASSES} aria-hidden="true" />
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <EmptyState icon={CalendarCheck} title="No upcoming appointments" description="Your future bookings will appear here." />
          ) : (
            upcoming.slice(0, UPCOMING_SHOWN).map((appointment) => (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                viewer="doctor"
                actions={<DoctorAppointmentActions appointment={appointment} onChanged={appointments.reload} />}
              />
            ))
          )}
        </section>
      )}
    </div>
  )
}
