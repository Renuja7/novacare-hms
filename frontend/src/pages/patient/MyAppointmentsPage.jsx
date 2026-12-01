import { CalendarPlus, ChevronLeft, ChevronRight, ClipboardList } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { getMyAppointments } from '../../api'
import AppointmentCard from '../../components/AppointmentCard'
import Button from '../../components/Button'
import { buttonClasses } from '../../components/buttonClasses'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import Skeleton from '../../components/Skeleton'
import { useAsync } from '../../hooks/useAsync'
import { cn } from '../../utils/cn'

const TABS = [
  { value: '', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'ASSIGNED', label: 'Assigned' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

const PAGE_SIZE = 10

/** The patient's appointments with status tabs and pagination (filters live in the URL). */
export default function MyAppointmentsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const status = TABS.some((tab) => tab.value === searchParams.get('status')) ? searchParams.get('status') : ''
  const page = Math.max(0, Number(searchParams.get('page')) || 0)

  const appointments = useAsync(
    () => getMyAppointments({ status: status || undefined, page, size: PAGE_SIZE }),
    [status, page],
  )
  const result = appointments.data

  const setParams = (next) => {
    const params = new URLSearchParams()
    if (next.status) params.set('status', next.status)
    if (next.page) params.set('page', String(next.page))
    setSearchParams(params)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted">All your visits and requests in one place.</p>
        <Link to="/patient/book" className={buttonClasses({ className: 'self-start sm:self-auto' })}>
          <CalendarPlus className="size-5" aria-hidden="true" />
          Book appointment
        </Link>
      </div>

      <div role="tablist" aria-label="Filter by status" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {TABS.map((tab) => {
          const selected = tab.value === status
          return (
            <button
              key={tab.label}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setParams({ status: tab.value, page: 0 })}
              className={cn(
                'min-h-11 shrink-0 rounded-full border px-5 font-semibold transition-colors duration-200',
                selected ? 'border-brand-900 bg-brand-900 text-white' : 'border-line bg-white text-ink hover:bg-brand-50',
              )}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      <div role="tabpanel" aria-live="polite" className="space-y-4">
        {appointments.error && <ErrorState message={appointments.error.message} onRetry={appointments.reload} />}
        {appointments.loading &&
          [1, 2, 3].map((item) => <Skeleton key={item} className="h-36 rounded-3xl" />)}
        {result?.content.length === 0 && (
          <EmptyState
            icon={ClipboardList}
            title={status ? 'Nothing here yet' : 'No appointments yet'}
            description={status ? 'You have no appointments with this status.' : 'Book your first visit in a few clicks.'}
            action={
              <Link to="/patient/book" className={buttonClasses()}>
                Book appointment
              </Link>
            }
          />
        )}
        {result?.content.map((appointment) => (
          <AppointmentCard key={appointment.id} appointment={appointment} />
        ))}
      </div>

      {result && result.totalPages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-between gap-4">
          <Button variant="secondary" disabled={page === 0} onClick={() => setParams({ status, page: page - 1 })}>
            <ChevronLeft className="size-5" aria-hidden="true" />
            Previous
          </Button>
          <span className="text-sm text-muted">
            Page {result.page + 1} of {result.totalPages}
          </span>
          <Button variant="secondary" disabled={result.last} onClick={() => setParams({ status, page: page + 1 })}>
            Next
            <ChevronRight className="size-5" aria-hidden="true" />
          </Button>
        </nav>
      )}
    </div>
  )
}
