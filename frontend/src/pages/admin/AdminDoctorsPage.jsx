import { CalendarClock, CalendarOff, Pencil, Plus, Power, PowerOff, Search, Stethoscope } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { activateDoctor, deactivateDoctor, getAdminDepartments, getAdminDoctors } from '../../api'
import ActiveBadge from '../../components/ActiveBadge'
import Button from '../../components/Button'
import ConfirmDialog from '../../components/ConfirmDialog'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import Pagination from '../../components/Pagination'
import Select from '../../components/Select'
import Table from '../../components/Table'
import { useAsync } from '../../hooks/useAsync'
import { useToast } from '../../hooks/useToast'
import { formatFee, initialsOf } from '../../utils/format'
import DoctorFormModal from './doctors/DoctorFormModal'
import LeavesModal from './doctors/LeavesModal'
import ScheduleModal from './doctors/ScheduleModal'

const PAGE_SIZE = 10

export default function AdminDoctorsPage() {
  const { showToast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') ?? ''
  const departmentId = searchParams.get('departmentId') ?? ''
  const available = searchParams.get('available') ?? ''
  const page = Math.max(0, Number(searchParams.get('page')) || 0)
  const [dialog, setDialog] = useState(null) // { type: 'form' | 'schedule' | 'leaves' | 'deactivate', doctor }

  const departments = useAsync(() => getAdminDepartments({ size: 100 }), [])
  const doctors = useAsync(
    () => getAdminDoctors({ q, departmentId, available, page, size: PAGE_SIZE }),
    [q, departmentId, available, page],
  )

  const setParams = (changes) => {
    const next = new URLSearchParams(searchParams)
    Object.entries({ page: 0, ...changes }).forEach(([key, value]) => (value ? next.set(key, String(value)) : next.delete(key)))
    setSearchParams(next)
  }

  const done = (message) => {
    setDialog(null)
    showToast({ title: message })
    doctors.reload()
  }

  const handleActivate = async (doctor) => {
    try {
      await activateDoctor(doctor.id)
      done(`${doctor.fullName} is active again`)
    } catch (apiError) {
      showToast({ type: 'error', title: 'Could not activate', message: apiError.message })
    }
  }

  const columns = [
    {
      key: 'doctor',
      header: 'Doctor',
      render: (row) => (
        <span className="flex items-center gap-3 text-left">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-900">
            {initialsOf(row.fullName)}
          </span>
          <span className="min-w-0">
            <span className="block font-semibold">{row.fullName}</span>
            <span className="block truncate text-sm text-muted">{row.email}</span>
          </span>
        </span>
      ),
    },
    { key: 'department', header: 'Department', render: (row) => row.department.name },
    { key: 'specialization', header: 'Specialization' },
    { key: 'fee', header: 'Fee', render: (row) => formatFee(row.consultationFee) },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <ActiveBadge active={row.available && row.active} activeLabel="Available" />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap justify-end gap-1 md:justify-start">
          <Button size="sm" variant="secondary" className="min-h-11" onClick={() => setDialog({ type: 'form', doctor: row })}>
            <Pencil className="size-4" aria-hidden="true" />
            Edit
          </Button>
          <Button size="sm" variant="ghost" className="min-h-11" onClick={() => setDialog({ type: 'schedule', doctor: row })}>
            <CalendarClock className="size-4" aria-hidden="true" />
            Schedule
          </Button>
          <Button size="sm" variant="ghost" className="min-h-11" onClick={() => setDialog({ type: 'leaves', doctor: row })}>
            <CalendarOff className="size-4" aria-hidden="true" />
            Leave days
          </Button>
          {row.available ? (
            <Button size="sm" variant="ghost" className="min-h-11 text-red-800 hover:bg-red-50" onClick={() => setDialog({ type: 'deactivate', doctor: row })}>
              <PowerOff className="size-4" aria-hidden="true" />
              Deactivate
            </Button>
          ) : (
            <Button size="sm" variant="ghost" className="min-h-11" onClick={() => handleActivate(row)}>
              <Power className="size-4" aria-hidden="true" />
              Activate
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted">Doctors, their weekly schedules and leave days.</p>
        <Button onClick={() => setDialog({ type: 'form', doctor: null })} className="self-start sm:self-auto">
          <Plus className="size-5" aria-hidden="true" />
          Add doctor
        </Button>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          setParams({ q: new FormData(event.currentTarget).get('q')?.toString().trim(), departmentId, available })
        }}
        className="grid gap-4 rounded-3xl border border-line bg-white p-4 shadow-soft sm:grid-cols-2 sm:p-5 lg:grid-cols-[1fr_14rem_12rem_auto] lg:items-end"
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="doctor-search" className="text-sm font-medium text-ink">
            Search
          </label>
          <input
            key={q}
            id="doctor-search"
            name="q"
            type="search"
            defaultValue={q}
            maxLength={100}
            placeholder="Name, email or specialization"
            className="min-h-11 w-full rounded-xl border border-line bg-white px-4 text-base focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <Select label="Department" value={departmentId} onChange={(event) => setParams({ q, available, departmentId: event.target.value })}>
          <option value="">All departments</option>
          {departments.data?.content.map((department) => (
            <option key={department.id} value={department.id}>
              {department.name}
            </option>
          ))}
        </Select>
        <Select label="Status" value={available} onChange={(event) => setParams({ q, departmentId, available: event.target.value })}>
          <option value="">All</option>
          <option value="true">Available</option>
          <option value="false">Inactive</option>
        </Select>
        <Button type="submit" variant="secondary">
          <Search className="size-4" aria-hidden="true" />
          Search
        </Button>
      </form>

      {doctors.error ? (
        <ErrorState message={doctors.error.message} onRetry={doctors.reload} />
      ) : (
        <Table
          columns={columns}
          rows={doctors.data?.content}
          loading={doctors.loading}
          caption="Doctors"
          emptyState={<EmptyState icon={Stethoscope} title="No doctors found" description="Try another search or add a doctor." />}
        />
      )}
      <Pagination page={doctors.data} onPageChange={(next) => setParams({ q, departmentId, available, page: next })} label="doctors" />

      {dialog?.type === 'form' && (
        <DoctorFormModal
          key={dialog.doctor?.id ?? 'new'}
          doctor={dialog.doctor}
          onClose={() => setDialog(null)}
          onSaved={(saved, message) => done(`${message}: ${saved.fullName}`)}
        />
      )}
      {dialog?.type === 'schedule' && (
        <ScheduleModal key={dialog.doctor.id} doctor={dialog.doctor} onClose={() => setDialog(null)} onSaved={done} />
      )}
      {dialog?.type === 'leaves' && <LeavesModal key={dialog.doctor.id} doctor={dialog.doctor} onClose={() => setDialog(null)} />}
      {dialog?.type === 'deactivate' && (
        <ConfirmDialog
          title={`Deactivate ${dialog.doctor.fullName}?`}
          message="The doctor disappears from the website and cannot log in. Past appointments stay valid. Doctors with upcoming appointments cannot be deactivated until those are reassigned or cancelled."
          confirmLabel="Deactivate"
          danger
          onClose={() => setDialog(null)}
          onConfirm={async () => {
            await deactivateDoctor(dialog.doctor.id)
            done(`${dialog.doctor.fullName} deactivated`)
          }}
        />
      )}
    </div>
  )
}
