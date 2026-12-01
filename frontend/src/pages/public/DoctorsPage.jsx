import { CalendarDays, ChevronLeft, ChevronRight, Search, UserRoundSearch, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { getPublicDepartments, getPublicDoctors } from '../../api'
import Button from '../../components/Button'
import DoctorCard from '../../components/DoctorCard'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import Input from '../../components/Input'
import SectionHeading from '../../components/SectionHeading'
import Select from '../../components/Select'
import Skeleton from '../../components/Skeleton'
import { useAsync } from '../../hooks/useAsync'
import { formatShortDate, todayIso } from '../../utils/date'

const PAGE_SIZE = 9

/**
 * Public doctor directory. Filters live in the URL (?q=&departmentId=&page=)
 * so results can be shared and the back button works.
 */
export default function DoctorsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') ?? ''
  const departmentId = searchParams.get('departmentId') ?? ''
  const page = Math.max(0, Number(searchParams.get('page') ?? 0) || 0)
  // Preferred date from the quick search; carried into the booking links
  const rawDate = searchParams.get('date') ?? ''
  const date = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) && rawDate >= todayIso() ? rawDate : ''

  const departments = useAsync(() => getPublicDepartments({ size: 100 }), [])
  const doctors = useAsync(
    () => getPublicDoctors({ q, departmentId: departmentId || undefined, page, size: PAGE_SIZE }),
    [q, departmentId, page],
  )

  const updateParams = (changes) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(changes).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined || value === 0) next.delete(key)
      else next.set(key, String(value))
    })
    setSearchParams(next)
  }

  const handleSearch = (event) => {
    event.preventDefault()
    const value = new FormData(event.currentTarget).get('q')?.toString().trim() ?? ''
    updateParams({ q: value, page: 0 })
  }

  const result = doctors.data

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:py-16 md:px-8">
      <SectionHeading
        eyebrow="Find a doctor"
        title="Our specialists"
        description="Search by name or specialization, or filter by department."
      />

      {date && (
        <p className="mt-6 inline-flex flex-wrap items-center gap-2 rounded-full border border-brand-200 bg-brand-50 py-1 pl-4 pr-1 text-brand-900">
          <CalendarDays className="size-4" aria-hidden="true" />
          Booking for <span className="font-semibold">{formatShortDate(date)}</span>
          <button
            type="button"
            onClick={() => updateParams({ date: '' })}
            aria-label="Clear preferred date"
            className="inline-flex size-11 items-center justify-center rounded-full hover:bg-brand-100"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </p>
      )}

      <form onSubmit={handleSearch} className="mt-8 grid gap-3 sm:grid-cols-[1fr_16rem_auto] sm:items-end">
        <Input
          key={q}
          label="Search"
          name="q"
          type="search"
          placeholder="e.g. Silva or cardiologist"
          defaultValue={q}
          maxLength={100}
        />
        <Select
          label="Department"
          value={departmentId}
          onChange={(event) => updateParams({ departmentId: event.target.value, page: 0 })}
        >
          <option value="">All departments</option>
          {departments.data?.content.map((department) => (
            <option key={department.id} value={department.id}>
              {department.name}
            </option>
          ))}
        </Select>
        <Button type="submit">
          <Search className="size-5" aria-hidden="true" />
          Search
        </Button>
      </form>

      <div className="mt-8" aria-live="polite">
        {doctors.error && <ErrorState message={doctors.error.message} onRetry={doctors.reload} />}

        {doctors.loading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <Skeleton key={item} className="h-72" />
            ))}
          </div>
        )}

        {result && result.content.length === 0 && (
          <EmptyState
            icon={UserRoundSearch}
            title="No doctors found"
            description="Try another name or choose a different department."
            action={
              <Button variant="secondary" onClick={() => setSearchParams(new URLSearchParams())}>
                Clear filters
              </Button>
            }
          />
        )}

        {result && result.content.length > 0 && (
          <>
            <p className="mb-4 text-sm text-muted">
              {result.totalElements} doctor{result.totalElements === 1 ? '' : 's'} found
            </p>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {result.content.map((doctor) => (
                <li key={doctor.id}>
                  <DoctorCard doctor={doctor} date={date || undefined} />
                </li>
              ))}
            </ul>

            {result.totalPages > 1 && (
              <nav aria-label="Pagination" className="mt-8 flex items-center justify-between gap-4">
                <Button
                  variant="secondary"
                  disabled={page === 0}
                  onClick={() => updateParams({ page: page - 1 })}
                >
                  <ChevronLeft className="size-5" aria-hidden="true" />
                  Previous
                </Button>
                <span className="text-sm text-muted">
                  Page {result.page + 1} of {result.totalPages}
                </span>
                <Button variant="secondary" disabled={result.last} onClick={() => updateParams({ page: page + 1 })}>
                  Next
                  <ChevronRight className="size-5" aria-hidden="true" />
                </Button>
              </nav>
            )}
          </>
        )}
      </div>
    </section>
  )
}
