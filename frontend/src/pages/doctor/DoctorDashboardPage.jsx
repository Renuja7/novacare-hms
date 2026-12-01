import { CalendarCheck, CheckCircle2, ClipboardList } from 'lucide-react'
import EmptyState from '../../components/EmptyState'
import StatCard from '../../components/StatCard'
import { useAuth } from '../../hooks/useAuth'

/** Temporary doctor dashboard. Real data comes in step 1.16. */
export default function DoctorDashboardPage() {
  const { user } = useAuth()

  return (
    <div className="space-y-6">
      <p className="text-muted">
        Good day, <span className="font-semibold text-ink">{user.fullName}</span>
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard icon={ClipboardList} label="Today" value="0" />
        <StatCard icon={CalendarCheck} label="To confirm" value="0" />
        <StatCard icon={CheckCircle2} label="Completed today" value="0" />
      </div>
      <EmptyState icon={CalendarCheck} title="No appointments today" description="Your schedule is clear." />
    </div>
  )
}
