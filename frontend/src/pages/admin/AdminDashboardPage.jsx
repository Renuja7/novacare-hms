import { CalendarDays, Clock, Stethoscope, Users } from 'lucide-react'
import StatCard from '../../components/StatCard'
import StatusBadge from '../../components/StatusBadge'
import Table from '../../components/Table'

const SAMPLE_ROWS = [
  { id: 1, patient: 'Nimal Perera', department: 'Cardiology', time: '09:20', status: 'PENDING' },
  { id: 2, patient: 'Saman Kumara', department: 'Neurology', time: '10:00', status: 'ASSIGNED' },
  { id: 3, patient: 'Tharushi Silva', department: 'Pediatrics', time: '11:15', status: 'CONFIRMED' },
]

const COLUMNS = [
  { key: 'patient', header: 'Patient' },
  { key: 'department', header: 'Department' },
  { key: 'time', header: 'Time' },
  { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
]

/** Temporary admin dashboard showing the shared components. Real data and charts come later. */
export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Patients" value="-" />
        <StatCard icon={Stethoscope} label="Doctors" value="-" />
        <StatCard icon={CalendarDays} label="Today" value="-" />
        <StatCard icon={Clock} label="Pending" value="-" />
      </div>
      <section className="space-y-3">
        <h2 className="text-lg">Sample table (components preview)</h2>
        <Table columns={COLUMNS} rows={SAMPLE_ROWS} caption="Sample appointments" />
      </section>
    </div>
  )
}
