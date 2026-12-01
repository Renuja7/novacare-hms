import { ArrowRight, UserRoundSearch } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buttonClasses } from '../../../components/buttonClasses'
import DoctorCard from '../../../components/DoctorCard'
import EmptyState from '../../../components/EmptyState'
import ErrorState from '../../../components/ErrorState'
import Reveal from '../../../components/Reveal'
import SectionHeading from '../../../components/SectionHeading'
import Skeleton from '../../../components/Skeleton'
import { cn } from '../../../utils/cn'
import { CONTAINER, SECTION_PADDING } from './layout'

/**
 * availability: { [doctorId]: firstFreeSlotToday | null } or undefined while loading.
 * Phones: horizontal snap scroll. Tablet: 2 columns. Desktop: 3 columns.
 */
export default function FeaturedDoctors({ doctors, availability, loading, error, onRetry }) {
  const availabilityOf = (doctorId) => {
    if (!availability) return { loading: true }
    return { firstSlot: availability[doctorId] ?? null }
  }

  return (
    <section
      id="doctors"
      aria-labelledby="doctors-title"
      className={cn('scroll-mt-24 bg-surface', SECTION_PADDING)}
    >
      <div className={CONTAINER}>
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            id="doctors-title"
            eyebrow="Featured doctors"
            title="Meet our specialists"
            description="Experienced, caring doctors with clear fees and real free time slots."
          />
          <Link to="/doctors" className={buttonClasses({ variant: 'secondary', className: 'self-start md:self-auto' })}>
            View all doctors
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Reveal>

        <div className="mt-12">
          {error && <ErrorState message={error.message} onRetry={onRetry} />}

          {loading && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <Skeleton key={item} className="h-80" />
              ))}
            </div>
          )}

          {doctors?.length === 0 && (
            <EmptyState
              icon={UserRoundSearch}
              title="No doctors yet"
              description="Our specialists will appear here once they are added."
            />
          )}

          {doctors?.length > 0 && (
            <ul
              aria-label="Featured doctors"
              className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3"
            >
              {doctors.map((doctor, index) => (
                <Reveal
                  as="li"
                  key={doctor.id}
                  delay={(index % 3) * 100}
                  className="w-[85%] max-w-sm shrink-0 snap-start sm:w-auto sm:max-w-none"
                >
                  <DoctorCard doctor={doctor} availability={availabilityOf(doctor.id)} />
                </Reveal>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
