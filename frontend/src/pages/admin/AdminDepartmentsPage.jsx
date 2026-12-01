import { Hospital, Pencil, Plus, Power, PowerOff, Search } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { activateDepartment, deactivateDepartment, getAdminDepartments } from '../../api'
import ActiveBadge from '../../components/ActiveBadge'
import Button from '../../components/Button'
import ConfirmDialog from '../../components/ConfirmDialog'
import DepartmentIcon from '../../components/DepartmentIcon'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import Pagination from '../../components/Pagination'
import Select from '../../components/Select'
import Table from '../../components/Table'
import { useAsync } from '../../hooks/useAsync'
import { useToast } from '../../hooks/useToast'
import DepartmentFormModal from './departments/DepartmentFormModal'

const PAGE_SIZE = 10

export default function AdminDepartmentsPage() {
  const { showToast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') ?? ''
  const active = searchParams.get('active') ?? ''
  const page = Math.max(0, Number(searchParams.get('page')) || 0)
  const [dialog, setDialog] = useState(null) // { type: 'form' | 'deactivate', department }

  const departments = useAsync(() => getAdminDepartments({ q, active, page, size: PAGE_SIZE }), [q, active, page])

  const setParams = (changes) => {
    const next = new URLSearchParams(searchParams)
    Object.entries({ page: 0, ...changes }).forEach(([key, value]) => (value ? next.set(key, String(value)) : next.delete(key)))
    setSearchParams(next)
  }

  const done = (message) => {
    setDialog(null)
    showToast({ title: message })
    departments.reload()
  }

  const handleActivate = async (department) => {
    try {
      await activateDepartment(department.id)
      done(`${department.name} is active again`)
    } catch (apiError) {
      showToast({ type: 'error', title: 'Could not activate', message: apiError.message })
    }
  }

  const columns = [
    {
      key: 'name',
      header: 'Department',
      render: (row) => (
        <span className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
            <DepartmentIcon name={row.icon} className="size-5" />
          </span>
          <span className="font-semibold">{row.name}</span>
        </span>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      className: 'max-w-sm',
      render: (row) => <span className="line-clamp-2 text-muted">{row.description || '-'}</span>,
    },
    { key: 'status', header: 'Status', render: (row) => <ActiveBadge active={row.active} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap justify-end gap-1 md:justify-start">
          <Button size="sm" variant="secondary" className="min-h-11" onClick={() => setDialog({ type: 'form', department: row })}>
            <Pencil className="size-4" aria-hidden="true" />
            Edit
          </Button>
          {row.active ? (
            <Button size="sm" variant="ghost" className="min-h-11 text-red-800 hover:bg-red-50" onClick={() => setDialog({ type: 'deactivate', department: row })}>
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
        <p className="text-muted">Departments shown on the website and used for booking.</p>
        <Button onClick={() => setDialog({ type: 'form', department: null })} className="self-start sm:self-auto">
          <Plus className="size-5" aria-hidden="true" />
          Add department
        </Button>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          setParams({ q: new FormData(event.currentTarget).get('q')?.toString().trim() })
        }}
        className="grid gap-4 rounded-3xl border border-line bg-white p-4 shadow-soft sm:grid-cols-[1fr_12rem_auto] sm:items-end sm:p-5"
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="department-search" className="text-sm font-medium text-ink">
            Search
          </label>
          <input
            key={q}
            id="department-search"
            name="q"
            type="search"
            defaultValue={q}
            maxLength={80}
            placeholder="Department name"
            className="min-h-11 w-full rounded-xl border border-line bg-white px-4 text-base focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <Select label="Status" value={active} onChange={(event) => setParams({ q, active: event.target.value })}>
          <option value="">All</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </Select>
        <Button type="submit" variant="secondary">
          <Search className="size-4" aria-hidden="true" />
          Search
        </Button>
      </form>

      {departments.error ? (
        <ErrorState message={departments.error.message} onRetry={departments.reload} />
      ) : (
        <Table
          columns={columns}
          rows={departments.data?.content}
          loading={departments.loading}
          caption="Departments"
          emptyState={<EmptyState icon={Hospital} title="No departments found" description="Try another search or add a department." />}
        />
      )}
      <Pagination page={departments.data} onPageChange={(next) => setParams({ q, active, page: next })} label="departments" />

      {dialog?.type === 'form' && (
        <DepartmentFormModal
          key={dialog.department?.id ?? 'new'}
          department={dialog.department}
          onClose={() => setDialog(null)}
          onSaved={(saved, message) => done(`${message}: ${saved.name}`)}
        />
      )}
      {dialog?.type === 'deactivate' && (
        <ConfirmDialog
          title={`Deactivate ${dialog.department.name}?`}
          message="It will be hidden from the website and from new bookings. Existing appointments stay valid. You can activate it again later."
          confirmLabel="Deactivate"
          danger
          onClose={() => setDialog(null)}
          onConfirm={async () => {
            await deactivateDepartment(dialog.department.id)
            done(`${dialog.department.name} deactivated`)
          }}
        />
      )}
    </div>
  )
}
