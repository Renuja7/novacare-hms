import { ArrowRight, Hospital } from 'lucide-react'
import { Link } from 'react-router-dom'
import DepartmentIcon from '../../../components/DepartmentIcon'
import EmptyState from '../../../components/EmptyState'
import ErrorState from '../../../components/ErrorState'
import Reveal from '../../../components/Reveal'
import SectionHeading from '../../../components/SectionHeading'
import Skeleton from '../../../components/Skeleton'
import { cn } from '../../../utils/cn'
import { CARD, CARD_HOVER, CONTAINER, ICON_CIRCLE, SECTION_PADDING } from './layout'

/** Bento sizes on desktop (4 columns): a big 2x2 first card and a wide card later. */
function tileSize(index) {
  if (index === 0) return 'sm:col-span-2 lg:row-span-2'
  if (index === 5) return 'sm:col-span-2'
  return ''
}

function ServiceCard({ department, index }) {
  const big = index === 0
  return (
    <Link
      to={`/doctors?departmentId=${department.id}`}
      className={cn(
        CARD,
        CARD_HOVER,
        'group flex h-full flex-col p-6 sm:p-7',
        big && 'lg:justify-between lg:bg-brand-50 lg:p-10',
      )}
    >
      <span className={cn(ICON_CIRCLE, big ? 'size-14 lg:size-20' : 'size-14')}>
        <DepartmentIcon name={department.icon} className={big ? 'size-7 lg:size-9' : 'size-7'} strokeWidth={1.6} />
      </span>
      <div className="mt-6">
        <h3 className={big ? 'text-xl lg:text-3xl' : 'text-xl'}>{department.name}</h3>
        {department.description && (
          <p className={cn('mt-2 text-muted', big && 'lg:max-w-sm lg:text-lg')}>{department.description}</p>
        )}
        <span className="mt-5 inline-flex items-center gap-2 font-semibold text-brand-700">
          Learn more
          <ArrowRight className="size-4 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  )
}

export default function Services({ departments, loading, error, onRetry }) {
  return (
    <section id="services" aria-labelledby="services-title" className={cn('scroll-mt-24', SECTION_PADDING)}>
      <div className={CONTAINER}>
        <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="services-title"
            eyebrow="Our medical services"
            title="Specialist care for every stage of life"
          />
          <p className="max-w-md text-lg text-muted">
            Choose a department to meet its doctors, or book a department and we match you with a free doctor.
          </p>
        </Reveal>

        <div className="mt-14">
          {error && <ErrorState message={error.message} onRetry={onRetry} />}

          {loading && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <Skeleton key={index} className={cn('h-56 rounded-3xl', tileSize(index), index === 0 && 'lg:h-auto')} />
              ))}
            </div>
          )}

          {departments?.length === 0 && (
            <EmptyState icon={Hospital} title="No services yet" description="Our departments will appear here soon." />
          )}

          {departments?.length > 0 && (
            <ul className="grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {departments.map((department, index) => (
                <Reveal as="li" key={department.id} delay={(index % 4) * 80} className={tileSize(index)}>
                  <ServiceCard department={department} index={index} />
                </Reveal>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
