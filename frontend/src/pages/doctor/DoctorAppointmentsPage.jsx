import { CalendarSearch, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { getMyDoctorAppointments } from '../../api'
import AppointmentCard from '../../components/AppointmentCard'
import Button from '../../components/Button'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import Pagination from '../../components/Pagination'
import Skeleton from '../../components/Skeleton'
import { useAsync } from '../../hooks/useAsync'
import { cn } from '../../utils/cn'
import DoctorAppointmentActions from './DoctorAppointmentActions'

const TABS = [
  { value: '', label: 'All' },
  { value: 'ASSIGNED', label: 'To confirm' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
]
const PAGE_SIZE = 10

/** All of the doctor's appointments in time order, with status tabs and a date filter. */
export default function DoctorAppointmentsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const status = TABS.some((tab) => tab.value === searchParams.get('status')) ? searchParams.get('status') : ''
  const date = searchParams.get('date') ?? ''
  const page = Math.max(0, Number(searchParams.get('page')) || 0)
  const appointments = useAsync(
    () => getMyDoctorAppointments({ status: status || undefined, date: date || undefined, page, size: PAGE_SIZE }),
    [status, date, page],
  )

  const setParams = (changes) => {
    const merged = { status, date, page: 0, ...changes }
    const next = new URLSearchParams()
    Object.entries(merged).forEach(([key, value]) => value && next.set(key, String(value)))
    setSearchParams(next)
  }

  return (
    <div className="space-y-6">
      <div role="tablist" aria-label="Filter by status" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {TABS.map((tab) => (
          <button
            key={tab.label}
            type="button"
            role="tab"
            aria-selected={tab.value === status}
            onClick={() => setParams({ status: tab.value })}
            className={cn(
              'min-h-11 shrink-0 rounded-full border px-5 font-semibold transition-colors duration-200',
              tab.value === status ? 'border-brand-900 bg-brand-900 text-white' : 'border-line bg-white text-ink hover:bg-brand-50',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-3xl border border-line bg-white p-4 shadow-soft sm:p-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="doctor-date-filter" className="text-sm font-medium text-ink">
            Date
          </label>
          <input
            id="doctor-date-filter"
            type="date"
            value={date}
            onChange={(event) => setParams({ date: event.target.value })}
            className="min-h-11 rounded-xl border border-line bg-white px-4 text-base focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <Button variant="secondary" disabled={!date && !status} onClick={() => setSearchParams(new URLSearchParams())}>
          <X className="size-4" aria-hidden="true" />
          Clear filters
        </Button>
      </div>

      <div role="tabpanel" aria-live="polite" className="space-y-4">
        {appointments.error && <ErrorState message={appointments.error.message} onRetry={appointments.reload} />}
        {appointments.loading && [1, 2, 3].map((item) => <Skeleton key={item} className="h-40 rounded-3xl" />)}
        {appointments.data?.content.length === 0 && (
          <EmptyState icon={CalendarSearch} title="No appointments found" description="Try another status or date." />
        )}
        {appointments.data?.content.map((appointment) => (
          <AppointmentCard
            key={appointment.id}
            appointment={appointment}
            viewer="doctor"
            actions={<DoctorAppointmentActions appointment={appointment} onChanged={appointments.reload} />}
          />
        ))}
      </div>
      <Pagination page={appointments.data} onPageChange={(next) => setParams({ page: next })} label="appointments" />
    </div>
  )
}
