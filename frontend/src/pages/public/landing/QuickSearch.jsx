import { CalendarDays, Hospital, Search } from 'lucide-react'
import { useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../../../components/Button'
import { cn } from '../../../utils/cn'
import { todayIso } from '../../../utils/date'
import { CONTAINER } from './layout'

const FIELD =
  'min-h-12 w-full rounded-xl border border-line bg-white pl-11 pr-4 text-base text-ink focus:outline-none focus:ring-2 focus:ring-brand-500'

/** White search card that overlaps the bottom edge of the hero. */
export default function QuickSearch({ departments }) {
  const navigate = useNavigate()
  const departmentFieldId = useId()
  const dateFieldId = useId()
  const [departmentId, setDepartmentId] = useState('')
  const [date, setDate] = useState(todayIso)

  const handleSubmit = (event) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (departmentId) params.set('departmentId', departmentId)
    if (date) params.set('date', date)
    navigate({ pathname: '/doctors', search: params.toString() })
  }

  return (
    <div className={cn(CONTAINER, 'relative z-10 -mt-20 lg:-mt-24')}>
      <form
        onSubmit={handleSubmit}
        aria-label="Quick doctor search"
        className="grid gap-4 rounded-2xl border border-line/70 bg-white p-4 shadow-xl shadow-brand-900/10 sm:p-6 md:grid-cols-[1fr_1fr_auto] md:items-end"
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor={departmentFieldId} className="text-sm font-semibold text-ink">
            Department
          </label>
          <div className="relative">
            <Hospital className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-brand-600" aria-hidden="true" />
            <select
              id={departmentFieldId}
              value={departmentId}
              onChange={(event) => setDepartmentId(event.target.value)}
              className={cn(FIELD, 'appearance-none')}
            >
              <option value="">All departments</option>
              {(departments ?? []).map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={dateFieldId} className="text-sm font-semibold text-ink">
            Preferred date
          </label>
          <div className="relative">
            <CalendarDays className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-brand-600" aria-hidden="true" />
            <input
              id={dateFieldId}
              type="date"
              min={todayIso()}
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className={FIELD}
            />
          </div>
        </div>

        <Button type="submit" className="min-h-12 w-full md:w-auto">
          <Search className="size-5" aria-hidden="true" />
          Search doctors
        </Button>
      </form>
    </div>
  )
}
