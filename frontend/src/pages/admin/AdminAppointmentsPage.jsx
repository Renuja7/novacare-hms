import { CalendarSearch, ChevronLeft, ChevronRight, History, UserRoundCog, UserRoundPlus, X, XCircle } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getAdminAppointments, getPublicDepartments, getPublicDoctors } from '../../api'
import Button from '../../components/Button'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import Select from '../../components/Select'
import StatusBadge from '../../components/StatusBadge'
import Table from '../../components/Table'
import { useAsync } from '../../hooks/useAsync'
import { useToast } from '../../hooks/useToast'
import { bookingReference } from '../../utils/appointments'
import { cn } from '../../utils/cn'
import { formatShortDate, formatTime12h } from '../../utils/date'
import { formatFee } from '../../utils/format'
import AssignDoctorModal from './appointments/AssignDoctorModal'
import CancelAppointmentModal from './appointments/CancelAppointmentModal'
import HistoryModal from './appointments/HistoryModal'

const STATUS_CHIPS = [
  { value: '', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'ASSIGNED', label: 'Assigned' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
]
const FILTER_KEYS = ['status', 'departmentId', 'doctorId', 'date', 'page']
const PAGE_SIZE = 10

/**
 * Admin appointments: filters (kept in the URL), table / cards, pagination and
 * actions: assign or reassign a doctor, cancel, and view the status history.
 */
export default function AdminAppointmentsPage() {
  const { showToast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = Object.fromEntries(FILTER_KEYS.map((key) => [key, searchParams.get(key) ?? '']))
  const page = Math.max(0, Number(filters.page) || 0)
  const [dialog, setDialog] = useState(null) // { type: 'assign' | 'cancel' | 'history', appointment }

  const departments = useAsync(() => getPublicDepartments({ size: 100 }), [])
  const doctors = useAsync(
    () => getPublicDoctors({ departmentId: filters.departmentId || undefined, size: 100 }),
    [filters.departmentId],
  )
  const appointments = useAsync(
    () =>
      getAdminAppointments({
        status: filters.status || undefined,
        departmentId: filters.departmentId || undefined,
        doctorId: filters.doctorId || undefined,
        date: filters.date || undefined,
        page,
        size: PAGE_SIZE,
      }),
    [filters.status, filters.departmentId, filters.doctorId, filters.date, page],
  )

  const updateFilters = (changes) => {
    const next = new URLSearchParams(searchParams)
    Object.entries({ ...changes, page: changes.page ?? 0 }).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined || value === 0) next.delete(key)
      else next.set(key, String(value))
    })
    setSearchParams(next)
  }

  const hasFilters = ['status', 'departmentId', 'doctorId', 'date'].some((key) => filters[key])

  const handleDone = (updated, message) => {
    setDialog(null)
    showToast({ title: message, message: `${bookingReference(updated.id)} · ${updated.patient.fullName}` })
    appointments.reload()
  }

  const columns = [
    {
      key: 'reference',
      header: 'Reference',
      render: (row) => <span className="font-semibold">{bookingReference(row.id)}</span>,
    },
    { key: 'patient', header: 'Patient', render: (row) => row.patient.fullName },
    { key: 'department', header: 'Department', render: (row) => row.department.name },
    {
      key: 'doctor',
      header: 'Doctor',
      render: (row) =>
        row.doctor ? row.doctor.fullName : <span className="font-semibold text-amber-900">Not assigned</span>,
    },
    {
      key: 'when',
      header: 'Date & time',
      render: (row) => (
        <span className="whitespace-nowrap">
          {formatShortDate(row.date)}, {formatTime12h(row.time)}
        </span>
      ),
    },
    { key: 'fee', header: 'Fee', render: (row) => (row.fee !== null ? formatFee(row.fee) : '-') },
    { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap justify-end gap-1 md:justify-start">
          {(row.status === 'PENDING' || row.status === 'ASSIGNED') && (
            <Button size="sm" className="min-h-11" onClick={() => setDialog({ type: 'assign', appointment: row })}>
              {row.status === 'PENDING' ? (
                <UserRoundPlus className="size-4" aria-hidden="true" />
              ) : (
                <UserRoundCog className="size-4" aria-hidden="true" />
              )}
              {row.status === 'PENDING' ? 'Assign' : 'Reassign'}
            </Button>
          )}
          {!['COMPLETED', 'CANCELLED'].includes(row.status) && (
            <Button
              size="sm"
              variant="ghost"
              className="min-h-11 text-red-800 hover:bg-red-50"
              onClick={() => setDialog({ type: 'cancel', appointment: row })}
              aria-label={`Cancel appointment ${bookingReference(row.id)}`}
            >
              <XCircle className="size-4" aria-hidden="true" />
              Cancel
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            className="min-h-11"
            onClick={() => setDialog({ type: 'history', appointment: row })}
            aria-label={`Status history of ${bookingReference(row.id)}`}
          >
            <History className="size-4" aria-hidden="true" />
            History
          </Button>
        </div>
      ),
    },
  ]

  const result = appointments.data

  return (
    <div className="space-y-6">
      <div role="group" aria-label="Filter by status" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {STATUS_CHIPS.map((chip) => {
          const selected = chip.value === filters.status
          return (
            <button
              key={chip.label}
              type="button"
              aria-pressed={selected}
              onClick={() => updateFilters({ status: chip.value })}
              className={cn(
                'min-h-11 shrink-0 rounded-full border px-5 font-semibold transition-colors duration-200',
                selected ? 'border-brand-900 bg-brand-900 text-white' : 'border-line bg-white text-ink hover:bg-brand-50',
              )}
            >
              {chip.label}
            </button>
          )
        })}
      </div>

      <div className="grid gap-4 rounded-3xl border border-line bg-white p-4 shadow-soft sm:grid-cols-2 sm:p-5 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
        <Select
          label="Department"
          value={filters.departmentId}
          onChange={(event) => updateFilters({ departmentId: event.target.value, doctorId: '' })}
        >
          <option value="">All departments</option>
          {departments.data?.content.map((department) => (
            <option key={department.id} value={department.id}>
              {department.name}
            </option>
          ))}
        </Select>
        <Select label="Doctor" value={filters.doctorId} onChange={(event) => updateFilters({ doctorId: event.target.value })}>
          <option value="">All doctors</option>
          {doctors.data?.content.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>
              {doctor.fullName}
            </option>
          ))}
        </Select>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="filter-date" className="text-sm font-medium text-ink">
            Date
          </label>
          <input
            id="filter-date"
            type="date"
            value={filters.date}
            onChange={(event) => updateFilters({ date: event.target.value })}
            className="min-h-11 w-full rounded-xl border border-line bg-white px-4 text-base text-ink focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <Button variant="secondary" disabled={!hasFilters} onClick={() => setSearchParams(new URLSearchParams())}>
          <X className="size-4" aria-hidden="true" />
          Clear filters
        </Button>
      </div>

      <div aria-live="polite">
        {appointments.error ? (
          <ErrorState message={appointments.error.message} onRetry={appointments.reload} />
        ) : (
          <Table
            columns={columns}
            rows={result?.content}
            loading={appointments.loading}
            caption="Appointments"
            emptyState={
              <EmptyState
                icon={CalendarSearch}
                title="No appointments found"
                description={hasFilters ? 'Try other filters or clear them.' : 'New bookings will appear here.'}
              />
            }
          />
        )}
      </div>

      {result && result.totalPages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-between gap-4">
          <Button variant="secondary" disabled={page === 0} onClick={() => updateFilters({ ...filters, page: page - 1 })}>
            <ChevronLeft className="size-5" aria-hidden="true" />
            Previous
          </Button>
          <span className="text-sm text-muted">
            Page {result.page + 1} of {result.totalPages} · {result.totalElements} appointments
          </span>
          <Button variant="secondary" disabled={result.last} onClick={() => updateFilters({ ...filters, page: page + 1 })}>
            Next
            <ChevronRight className="size-5" aria-hidden="true" />
          </Button>
        </nav>
      )}

      {dialog?.type === 'assign' && (
        <AssignDoctorModal key={dialog.appointment.id} appointment={dialog.appointment} onClose={() => setDialog(null)} onDone={handleDone} />
      )}
      {dialog?.type === 'cancel' && (
        <CancelAppointmentModal key={dialog.appointment.id} appointment={dialog.appointment} onClose={() => setDialog(null)} onDone={handleDone} />
      )}
      {dialog?.type === 'history' && (
        <HistoryModal key={dialog.appointment.id} appointment={dialog.appointment} onClose={() => setDialog(null)} />
      )}
    </div>
  )
}
