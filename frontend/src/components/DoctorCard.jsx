import { Award, CalendarPlus, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '../utils/cn'
import { formatTime12h } from '../utils/date'
import { formatFee, initialsOf } from '../utils/format'
import { buttonClasses } from './buttonClasses'

/**
 * availability (optional): { loading } | { firstSlot: "10:20" } | { firstSlot: null }
 * date (optional): ISO date carried into the booking link.
 */
function AvailabilityPill({ availability }) {
  if (!availability) return null
  if (availability.loading) {
    return <span className="inline-flex h-7 w-32 animate-pulse rounded-full bg-line" aria-hidden="true" />
  }
  if (availability.firstSlot) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-sm font-semibold text-brand-900">
        <span className="size-2 rounded-full bg-brand-600" aria-hidden="true" />
        Available today
      </span>
    )
  }
  return (
    <span className="inline-flex items-center rounded-full bg-surface px-3 py-1 text-sm font-medium text-muted">
      No free slots today
    </span>
  )
}

export default function DoctorCard({ doctor, availability, date, className }) {
  const bookUrl = `/patient/book?doctorId=${doctor.id}${date ? `&date=${date}` : ''}`

  return (
    <article
      className={cn(
        'flex h-full flex-col rounded-2xl border border-line/70 bg-white p-5 shadow-sm shadow-brand-900/5',
        'transition duration-200 hover:border-brand-200 hover:shadow-md hover:shadow-brand-900/10 motion-safe:hover:-translate-y-1',
        className,
      )}
    >
      <div className="flex items-start gap-4">
        {doctor.photoUrl ? (
          <img
            src={doctor.photoUrl}
            alt={`Photo of ${doctor.fullName}`}
            className="size-16 shrink-0 rounded-2xl object-cover"
            loading="lazy"
          />
        ) : (
          <span
            className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-lg font-bold text-brand-900"
            aria-hidden="true"
          >
            {initialsOf(doctor.fullName)}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="text-lg leading-snug">{doctor.fullName}</h3>
          <p className="text-sm text-muted">{doctor.specialization}</p>
          <p className="mt-1 text-sm font-semibold text-brand-700">{doctor.department.name}</p>
        </div>
      </div>

      <div className="mt-4 min-h-7">
        <AvailabilityPill availability={availability} />
      </div>

      {doctor.bio && <p className="mt-3 line-clamp-2 text-sm text-muted">{doctor.bio}</p>}

      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line/70 pt-4 text-sm">
        <div>
          <dt className="text-muted">Experience</dt>
          <dd className="mt-0.5 flex items-center gap-1 font-semibold text-ink">
            <Award className="size-4 text-brand-600" aria-hidden="true" />
            {doctor.experienceYears} years
          </dd>
        </div>
        <div>
          <dt className="text-muted">Consultation</dt>
          <dd className="mt-0.5 font-semibold text-ink">{formatFee(doctor.consultationFee)}</dd>
        </div>
      </dl>

      <div className="mt-auto flex items-center gap-3 pt-5">
        {availability?.firstSlot && (
          <span className="flex items-center gap-1 text-sm text-muted">
            <Clock className="size-4" aria-hidden="true" />
            From {formatTime12h(availability.firstSlot)}
          </span>
        )}
        <Link
          to={bookUrl}
          className={buttonClasses({ className: 'ml-auto' })}
          aria-label={`Book an appointment with ${doctor.fullName}`}
        >
          <CalendarPlus className="size-5" aria-hidden="true" />
          Book
        </Link>
      </div>
    </article>
  )
}
