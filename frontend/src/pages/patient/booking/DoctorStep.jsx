import { Award, Users } from 'lucide-react'
import EmptyState from '../../../components/EmptyState'
import ErrorState from '../../../components/ErrorState'
import Skeleton from '../../../components/Skeleton'
import { formatFee, initialsOf } from '../../../utils/format'
import ChoiceCard from './ChoiceCard'

/** Doctors of the chosen department plus an "any available doctor" option (department-only booking). */
export default function DoctorStep({ departmentName, doctors, selected, onSelect }) {
  const list = doctors.data?.content ?? []

  return (
    <section aria-labelledby="doctor-step-title">
      <h2 id="doctor-step-title" className="text-2xl">
        Choose a doctor
      </h2>
      <p className="mt-1 text-muted">
        Pick a specialist in {departmentName ?? 'this department'}, or let us match you with a free doctor.
      </p>

      <div className="mt-6">
        {doctors.error && <ErrorState message={doctors.error.message} onRetry={doctors.reload} />}
        {doctors.loading && (
          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-32 rounded-3xl" />
            ))}
          </div>
        )}

        {doctors.data && (
          <ul className="grid gap-4 sm:grid-cols-2">
            <li className="sm:col-span-2">
              <ChoiceCard selected={selected === 'any'} onClick={() => onSelect('any')} className="bg-brand-50">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white text-brand-700">
                  <Users className="size-6" aria-hidden="true" />
                </span>
                <span className="pr-8">
                  <span className="block text-lg font-bold text-ink">Any available doctor</span>
                  <span className="mt-1 block text-sm text-muted">
                    Send a request with your preferred time. Our team assigns a free doctor and the fee is shown then.
                  </span>
                </span>
              </ChoiceCard>
            </li>
            {list.map((doctor) => (
              <li key={doctor.id}>
                <ChoiceCard selected={selected === doctor.id} onClick={() => onSelect(doctor.id)}>
                  <span
                    className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-lg font-bold text-brand-900"
                    aria-hidden="true"
                  >
                    {initialsOf(doctor.fullName)}
                  </span>
                  <span className="min-w-0 pr-8">
                    <span className="block text-lg font-bold text-ink">{doctor.fullName}</span>
                    <span className="block text-sm text-muted">{doctor.specialization}</span>
                    <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold text-ink">
                      <span className="flex items-center gap-1">
                        <Award className="size-4 text-brand-700" aria-hidden="true" />
                        {doctor.experienceYears} years
                      </span>
                      <span>{formatFee(doctor.consultationFee)}</span>
                    </span>
                  </span>
                </ChoiceCard>
              </li>
            ))}
          </ul>
        )}

        {doctors.data && list.length === 0 && (
          <div className="mt-4">
            <EmptyState
              title="No doctors listed yet"
              description="You can still send a request for this department and we will assign a doctor."
            />
          </div>
        )}
      </div>
    </section>
  )
}
