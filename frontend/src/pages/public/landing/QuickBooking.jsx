import { ArrowRight, CalendarDays, Hospital, Stethoscope } from 'lucide-react'
import { useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getPublicDoctors } from '../../../api'
import Button from '../../../components/Button'
import { ARROW_CLASSES } from '../../../components/buttonClasses'
import { useAsync } from '../../../hooks/useAsync'
import { cn } from '../../../utils/cn'
import { todayIso } from '../../../utils/date'
import { CONTAINER } from './layout'

const FIELD =
  'min-h-12 w-full appearance-none rounded-full border border-line bg-white pl-12 pr-4 text-base text-ink focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:bg-surface disabled:text-muted'

function Field({ id, label, icon: Icon, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="pl-1 text-sm font-semibold text-ink">
        {label}
      </label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-brand-700" aria-hidden="true" />
        {children}
      </div>
    </div>
  )
}

/**
 * White booking bar that overlaps the bottom of the hero.
 * Goes to /patient/book with the choices; the protected route sends guests to login first.
 */
export default function QuickBooking({ departments }) {
  const navigate = useNavigate()
  const ids = { department: useId(), doctor: useId(), date: useId() }
  const [departmentId, setDepartmentId] = useState('')
  const [doctorId, setDoctorId] = useState('')
  const [date, setDate] = useState(todayIso)

  const doctors = useAsync(
    () => (departmentId ? getPublicDoctors({ departmentId, size: 100 }) : Promise.resolve(null)),
    [departmentId],
  )

  const handleSubmit = (event) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (departmentId) params.set('departmentId', departmentId)
    if (doctorId) params.set('doctorId', doctorId)
    if (date) params.set('date', date)
    navigate({ pathname: '/patient/book', search: params.toString() })
  }

  return (
    <div className={cn(CONTAINER, 'relative z-10 -mt-24')}>
      <form
        onSubmit={handleSubmit}
        aria-label="Quick appointment booking"
        className="grid gap-4 rounded-3xl border border-line bg-white p-5 shadow-lift sm:p-6 md:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end"
      >
        <Field id={ids.department} label="Department" icon={Hospital}>
          <select
            id={ids.department}
            value={departmentId}
            onChange={(event) => {
              setDepartmentId(event.target.value)
              setDoctorId('')
            }}
            className={FIELD}
          >
            <option value="">Any department</option>
            {(departments ?? []).map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>
        </Field>

        <Field id={ids.doctor} label="Doctor (optional)" icon={Stethoscope}>
          <select
            id={ids.doctor}
            value={doctorId}
            onChange={(event) => setDoctorId(event.target.value)}
            disabled={!departmentId || doctors.loading}
            className={FIELD}
          >
            <option value="">{departmentId ? 'Any available doctor' : 'Choose a department first'}</option>
            {(doctors.data?.content ?? []).map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.fullName}
              </option>
            ))}
          </select>
        </Field>

        <Field id={ids.date} label="Date" icon={CalendarDays}>
          <input
            id={ids.date}
            type="date"
            min={todayIso()}
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className={FIELD}
          />
        </Field>

        <Button type="submit" size="lg" className="w-full md:col-span-2 lg:col-span-1 lg:w-auto">
          Check availability
          <ArrowRight className={ARROW_CLASSES} aria-hidden="true" />
        </Button>
      </form>
    </div>
  )
}
