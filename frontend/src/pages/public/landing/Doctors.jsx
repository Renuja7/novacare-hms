import { ArrowRight, Award, CalendarPlus, Star, UserRoundSearch } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getDoctorSlots, getPublicDoctors } from '../../../api'
import { ARROW_CLASSES, buttonClasses } from '../../../components/buttonClasses'
import EmptyState from '../../../components/EmptyState'
import ErrorState from '../../../components/ErrorState'
import Reveal from '../../../components/Reveal'
import SectionHeading from '../../../components/SectionHeading'
import Skeleton from '../../../components/Skeleton'
import { useAsync } from '../../../hooks/useAsync'
import { cn } from '../../../utils/cn'
import { todayIso } from '../../../utils/date'
import { formatFee, initialsOf } from '../../../utils/format'
import { CARD, CARD_HOVER, CONTAINER, SECTION_PADDING } from './layout'

const SHOWN_DOCTORS = 8

/** First free slot today per doctor: { [id]: "10:20" | null }. */
async function loadAvailability(doctors) {
  const today = todayIso()
  const entries = await Promise.all(
    doctors.map((doctor) =>
      getDoctorSlots(doctor.id, today)
        .then((result) => [doctor.id, result.slots[0] ?? null])
        .catch(() => [doctor.id, null]),
    ),
  )
  return Object.fromEntries(entries)
}

function DoctorProfileCard({ doctor, availability }) {
  return (
    <article className={cn(CARD, CARD_HOVER, 'flex h-full flex-col overflow-hidden')}>
      <div className="relative">
        {doctor.photoUrl ? (
          <img
            src={doctor.photoUrl}
            alt={`Photo of ${doctor.fullName}`}
            width={400}
            height={320}
            loading="lazy"
            className="aspect-[5/4] w-full object-cover"
          />
        ) : (
          <div className="flex aspect-[5/4] w-full items-center justify-center bg-brand-100" aria-hidden="true">
            <span className="flex size-24 items-center justify-center rounded-full bg-white/80 text-3xl font-extrabold text-brand-900">
              {initialsOf(doctor.fullName)}
            </span>
          </div>
        )}
        {availability === undefined ? (
          <span className="absolute left-4 top-4 h-8 w-32 animate-pulse rounded-full bg-white/80" aria-hidden="true" />
        ) : availability ? (
          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-sm font-semibold text-brand-900 backdrop-blur">
            <span className="size-2 rounded-full bg-brand-500" aria-hidden="true" />
            Available today
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg">{doctor.fullName}</h3>
        <p className="text-sm text-muted">{doctor.specialization}</p>

        <div className="mb-5 mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold text-ink">
          <span className="flex items-center gap-1.5">
            <Award className="size-4 text-brand-700" aria-hidden="true" />
            {doctor.experienceYears} years
          </span>
          {typeof doctor.rating === 'number' && (
            <span className="flex items-center gap-1.5">
              <Star className="size-4 fill-current text-brand-500" aria-hidden="true" />
              {doctor.rating.toFixed(1)}
            </span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
          <p>
            <span className="block text-sm text-muted">Consultation</span>
            <span className="font-bold text-ink">{formatFee(doctor.consultationFee)}</span>
          </p>
          <Link
            to={`/patient/book?doctorId=${doctor.id}`}
            aria-label={`Book an appointment with ${doctor.fullName}`}
            className={buttonClasses({ size: 'sm', className: 'min-h-11' })}
          >
            <CalendarPlus className="size-4" aria-hidden="true" />
            Book
          </Link>
        </div>
      </div>
    </article>
  )
}

/** Department filter chips + doctor cards (snap carousel on phones, 4-column grid on desktop). */
export default function Doctors({ departments }) {
  const [departmentId, setDepartmentId] = useState(null)

  const doctors = useAsync(
    () => getPublicDoctors({ departmentId: departmentId ?? undefined, size: SHOWN_DOCTORS }),
    [departmentId],
  )
  const list = doctors.data?.content
  const availability = useAsync(
    () => (list?.length ? loadAvailability(list) : Promise.resolve({})),
    [list?.map((doctor) => doctor.id) ?? null],
  )

  const chips = [{ id: null, name: 'All' }, ...(departments ?? [])]

  return (
    <section id="doctors" aria-labelledby="doctors-title" className={cn('scroll-mt-24 bg-white', SECTION_PADDING)}>
      <div className={CONTAINER}>
        <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="doctors-title"
            eyebrow="Specialist doctors"
            title="Meet the people who care for you"
          />
          <Link to="/doctors" className={buttonClasses({ variant: 'secondary', className: 'self-start lg:self-auto' })}>
            View all doctors
            <ArrowRight className={ARROW_CLASSES} aria-hidden="true" />
          </Link>
        </Reveal>

        <div
          role="group"
          aria-label="Filter doctors by department"
          className="-mx-5 mt-10 flex gap-2 overflow-x-auto px-5 pb-2 md:mx-0 md:flex-wrap md:px-0"
        >
          {chips.map((chip) => {
            const selected = chip.id === departmentId
            return (
              <button
                key={chip.id ?? 'all'}
                type="button"
                onClick={() => setDepartmentId(chip.id)}
                aria-pressed={selected}
                className={cn(
                  'min-h-11 shrink-0 rounded-full border px-5 font-semibold transition-colors duration-200',
                  selected
                    ? 'border-brand-900 bg-brand-900 text-white'
                    : 'border-line bg-white text-ink hover:border-brand-200 hover:bg-brand-50',
                )}
              >
                {chip.name}
              </button>
            )
          })}
        </div>

        <div className="mt-8" aria-live="polite">
          {doctors.error && <ErrorState message={doctors.error.message} onRetry={doctors.reload} />}

          {doctors.loading && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <Skeleton key={item} className="h-96 rounded-3xl" />
              ))}
            </div>
          )}

          {list?.length === 0 && (
            <EmptyState
              icon={UserRoundSearch}
              title="No doctors in this department yet"
              description="Try another department or view all doctors."
            />
          )}

          {list?.length > 0 && (
            <ul
              tabIndex={0}
              aria-label="Doctors"
              className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 focus-visible:outline-offset-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4"
            >
              {list.map((doctor, index) => (
                <Reveal
                  as="li"
                  key={doctor.id}
                  delay={(index % 4) * 80}
                  className="w-[78%] max-w-xs shrink-0 snap-start sm:w-auto sm:max-w-none"
                >
                  <DoctorProfileCard
                    doctor={doctor}
                    availability={availability.data ? availability.data[doctor.id] ?? null : undefined}
                  />
                </Reveal>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
