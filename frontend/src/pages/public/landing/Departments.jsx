import { ArrowRight, Hospital, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buttonClasses } from '../../../components/buttonClasses'
import EmptyState from '../../../components/EmptyState'
import ErrorState from '../../../components/ErrorState'
import Reveal from '../../../components/Reveal'
import SectionHeading from '../../../components/SectionHeading'
import Skeleton from '../../../components/Skeleton'
import { cn } from '../../../utils/cn'
import DepartmentIcon from '../../../components/DepartmentIcon'
import { CARD, CARD_HOVER, CONTAINER, SECTION_PADDING } from './layout'

/**
 * Bento layout (desktop, 4 columns):
 * first card 2x2, next four 1x1, the sixth 2x1, then a "not sure?" card 2x1.
 */
function tileSize(index) {
  if (index === 0) return 'sm:col-span-2 lg:row-span-2'
  if (index === 5) return 'sm:col-span-2'
  return ''
}

function DepartmentTile({ department, index }) {
  const featured = index === 0
  const wide = index === 5

  return (
    <Link
      to={`/doctors?departmentId=${department.id}`}
      className={cn(
        CARD,
        CARD_HOVER,
        'group flex h-full flex-col p-6',
        featured && 'lg:justify-between lg:bg-brand-50 lg:p-8',
        wide && 'sm:flex-row sm:items-center sm:gap-6',
      )}
    >
      <span
        className={cn(
          'flex shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700 transition-colors duration-200 group-hover:bg-brand-600 group-hover:text-white',
          featured ? 'size-14 lg:size-20' : 'size-14',
        )}
      >
        <DepartmentIcon name={department.icon} className={featured ? 'size-7 lg:size-10' : 'size-7'} />
      </span>
      <div className={cn('mt-5', wide && 'sm:mt-0')}>
        <h3 className={featured ? 'text-xl lg:text-3xl' : 'text-xl'}>{department.name}</h3>
        {department.description && (
          <p className={cn('mt-2 text-muted', featured && 'lg:max-w-sm lg:text-lg')}>{department.description}</p>
        )}
        <span className="mt-4 inline-flex items-center gap-1 font-semibold text-brand-700">
          View doctors
          <ArrowRight
            className="size-4 transition-transform duration-150 motion-safe:group-hover:translate-x-1"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  )
}

export default function Departments({ departments, loading, error, onRetry }) {
  return (
    <section id="departments" aria-labelledby="departments-title" className={cn('scroll-mt-24', SECTION_PADDING)}>
      <div className={CONTAINER}>
        <Reveal>
          <SectionHeading
            id="departments-title"
            eyebrow="Our departments"
            title="Specialist care under one roof"
            description="Pick a department to meet its doctors, or book a department and we will match you with a free doctor."
          />
        </Reveal>

        <div className="mt-12">
          {error && <ErrorState message={error.message} onRetry={onRetry} />}

          {loading && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <Skeleton key={index} className={cn('h-48', tileSize(index), index === 0 && 'lg:h-auto')} />
              ))}
            </div>
          )}

          {departments?.length === 0 && (
            <EmptyState icon={Hospital} title="No departments yet" description="Departments will appear here soon." />
          )}

          {departments?.length > 0 && (
            <ul className="grid auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {departments.map((department, index) => (
                <Reveal as="li" key={department.id} delay={(index % 4) * 80} className={tileSize(index)}>
                  <DepartmentTile department={department} index={index} />
                </Reveal>
              ))}
              <Reveal as="li" delay={160} className="sm:col-span-2">
                <div className={cn(CARD, 'flex h-full flex-col justify-center gap-4 border-dashed border-brand-200 bg-brand-50/60 p-6 sm:flex-row sm:items-center sm:justify-between')}>
                  <div className="flex items-start gap-4">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white text-brand-700">
                      <Sparkles className="size-6" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-lg">Not sure where to go?</h3>
                      <p className="text-muted">Book a department and we will match you with a free doctor.</p>
                    </div>
                  </div>
                  <Link to="/patient/book" className={buttonClasses({ className: 'shrink-0' })}>
                    Book now
                  </Link>
                </div>
              </Reveal>
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
