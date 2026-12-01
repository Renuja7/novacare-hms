import { Search, Users } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { getAdminPatients } from '../../api'
import ActiveBadge from '../../components/ActiveBadge'
import Button from '../../components/Button'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import Pagination from '../../components/Pagination'
import Table from '../../components/Table'
import { useAsync } from '../../hooks/useAsync'
import { initialsOf } from '../../utils/format'

const PAGE_SIZE = 10

function formatJoined(value) {
  return value ? new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'
}

/** Read-only patient list with search. */
export default function AdminPatientsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') ?? ''
  const page = Math.max(0, Number(searchParams.get('page')) || 0)
  const patients = useAsync(() => getAdminPatients({ q, page, size: PAGE_SIZE }), [q, page])

  const setParams = (changes) => {
    const next = new URLSearchParams()
    Object.entries({ q, page: 0, ...changes }).forEach(([key, value]) => value && next.set(key, String(value)))
    setSearchParams(next)
  }

  const columns = [
    {
      key: 'patient',
      header: 'Patient',
      render: (row) => (
        <span className="flex items-center gap-3 text-left">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-900">
            {initialsOf(row.fullName)}
          </span>
          <span className="font-semibold">{row.fullName}</span>
        </span>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      render: (row) => (
        <a href={`mailto:${row.email}`} className="text-brand-700 hover:underline">
          {row.email}
        </a>
      ),
    },
    { key: 'phone', header: 'Phone', render: (row) => row.phone || '-' },
    { key: 'appointments', header: 'Appointments', render: (row) => row.appointmentCount ?? '-' },
    { key: 'joined', header: 'Joined', render: (row) => formatJoined(row.createdAt) },
    { key: 'status', header: 'Status', render: (row) => <ActiveBadge active={row.active} /> },
  ]

  return (
    <div className="space-y-6">
      <p className="text-muted">Registered patients. Patients create their own accounts on the website.</p>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          setParams({ q: new FormData(event.currentTarget).get('q')?.toString().trim() })
        }}
        className="flex flex-col gap-3 rounded-3xl border border-line bg-white p-4 shadow-soft sm:flex-row sm:items-end sm:p-5"
      >
        <div className="flex flex-1 flex-col gap-1.5">
          <label htmlFor="patient-search" className="text-sm font-medium text-ink">
            Search
          </label>
          <input
            key={q}
            id="patient-search"
            name="q"
            type="search"
            defaultValue={q}
            maxLength={100}
            placeholder="Name, email or phone"
            className="min-h-11 w-full rounded-xl border border-line bg-white px-4 text-base focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <Button type="submit" variant="secondary">
          <Search className="size-4" aria-hidden="true" />
          Search
        </Button>
      </form>

      {patients.error ? (
        <ErrorState message={patients.error.message} onRetry={patients.reload} />
      ) : (
        <Table
          columns={columns}
          rows={patients.data?.content}
          loading={patients.loading}
          caption="Patients"
          emptyState={<EmptyState icon={Users} title="No patients found" description="Try another search." />}
        />
      )}
      <Pagination page={patients.data} onPageChange={(next) => setParams({ page: next })} label="patients" />
    </div>
  )
}
