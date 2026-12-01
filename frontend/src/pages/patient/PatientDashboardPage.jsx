import { CalendarCheck, CalendarPlus, Clock, FileText } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buttonClasses } from '../../components/buttonClasses'
import EmptyState from '../../components/EmptyState'
import StatCard from '../../components/StatCard'
import { useAuth } from '../../hooks/useAuth'

/** Temporary patient dashboard. Real data comes in step 1.13. */
export default function PatientDashboardPage() {
  const { user } = useAuth()

  return (
    <div className="space-y-6">
      <p className="text-muted">
        Hello, <span className="font-semibold text-ink">{user.fullName}</span>
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard icon={CalendarCheck} label="Upcoming" value="0" />
        <StatCard icon={Clock} label="Pending requests" value="0" />
        <StatCard icon={FileText} label="Completed visits" value="0" />
      </div>
      <EmptyState
        icon={CalendarPlus}
        title="No appointments yet"
        description="Book your first appointment in a few clicks."
        action={
          <Link to="/patient/book" className={buttonClasses()}>
            Book appointment
          </Link>
        }
      />
    </div>
  )
}
