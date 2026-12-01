import { ArrowRight, CalendarCheck, Stethoscope } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ARROW_CLASSES, buttonClasses } from '../../../components/buttonClasses'
import Reveal from '../../../components/Reveal'
import SectionHeading from '../../../components/SectionHeading'
import { cn } from '../../../utils/cn'
import { CARD, CONTAINER, SECTION_PADDING } from './layout'

const STEPS = [
  { title: 'Choose a department or doctor', text: 'Browse specialists, or pick a department and we find a free doctor.' },
  { title: 'Pick a time slot', text: 'Only real free slots are shown, from the doctor’s weekly schedule.' },
  { title: 'Get confirmed', text: 'Your doctor confirms the visit and you follow it in your dashboard.' },
]

// The preview shows the real coming days, calculated once when the page loads
const TODAY = new Date()
const DAYS = Array.from({ length: 5 }, (_, index) => {
  const day = new Date(TODAY)
  day.setDate(TODAY.getDate() + index)
  return {
    key: day.toDateString(),
    weekday: day.toLocaleDateString('en-GB', { weekday: 'short' }),
    date: day.getDate(),
  }
})
const SLOTS = [
  { time: '09:00', state: 'free' },
  { time: '09:20', state: 'taken' },
  { time: '09:40', state: 'selected' },
  { time: '10:00', state: 'free' },
  { time: '10:20', state: 'free' },
  { time: '10:40', state: 'taken' },
]

/** Decorative preview of the booking card (hidden from screen readers). */
function BookingPreview() {
  return (
    <div className={cn(CARD, 'p-6 sm:p-8')} aria-hidden="true">
      <div className="flex items-center gap-4">
        <span className="flex size-12 items-center justify-center rounded-full bg-brand-100 text-brand-700">
          <Stethoscope className="size-6" />
        </span>
        <div>
          <p className="font-bold text-ink">Dr. Kamal Silva</p>
          <p className="text-sm text-muted">Consultant Cardiologist</p>
        </div>
      </div>

      <p className="mt-6 text-sm font-semibold text-muted">Choose a day</p>
      <div className="mt-2 grid grid-cols-5 gap-2">
        {DAYS.map((day, index) => (
          <span
            key={day.key}
            className={cn(
              'flex flex-col items-center rounded-2xl py-2',
              index === 1 ? 'bg-brand-900 text-white' : 'border border-line text-ink',
            )}
          >
            <span className={cn('text-sm', index === 1 ? 'text-brand-100' : 'text-muted')}>{day.weekday}</span>
            <span className="text-lg font-bold">{day.date}</span>
          </span>
        ))}
      </div>

      <p className="mt-6 text-sm font-semibold text-muted">Free time slots</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {SLOTS.map(({ time, state }) => (
          <span
            key={time}
            className={cn(
              'rounded-full py-2 text-center text-sm font-semibold',
              state === 'selected' && 'bg-brand-900 text-white',
              state === 'free' && 'border border-line text-ink',
              state === 'taken' && 'border border-dashed border-line text-muted line-through',
            )}
          >
            {time}
          </span>
        ))}
      </div>

      <span className="mt-6 flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand-900 font-semibold text-white">
        <CalendarCheck className="size-5" />
        Confirm booking
      </span>
    </div>
  )
}

export default function BookingBand() {
  return (
    <section aria-labelledby="booking-title" className={cn('bg-brand-50', SECTION_PADDING)}>
      <div className={cn(CONTAINER, 'grid items-center gap-12 lg:grid-cols-2 lg:gap-16')}>
        <Reveal>
          <SectionHeading
            id="booking-title"
            eyebrow="Online appointment booking"
            title="Your visit, booked in three steps"
            description="No phone queues and no guessing. You always see what is free and what happens next."
          />

          <ol className="relative mt-10 space-y-8">
            <span className="absolute bottom-6 left-6 top-6 border-l-2 border-dashed border-brand-300" aria-hidden="true" />
            {STEPS.map((step, index) => (
              <li key={step.title} className="relative flex gap-5">
                <span className="relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-900 text-lg font-extrabold text-white ring-8 ring-brand-50">
                  {index + 1}
                </span>
                <div className="pt-1">
                  <h3 className="text-lg">
                    <span className="sr-only">Step {index + 1}: </span>
                    {step.title}
                  </h3>
                  <p className="mt-1 text-muted">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <Link to="/patient/book" className={buttonClasses({ size: 'lg', className: 'mt-10' })}>
            Start booking
            <ArrowRight className={ARROW_CLASSES} aria-hidden="true" />
          </Link>
        </Reveal>

        <Reveal delay={150}>
          <BookingPreview />
        </Reveal>
      </div>
    </section>
  )
}
