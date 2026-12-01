import { ArrowRight, CalendarDays, Clock, Headset, Heart, Lock, Play, ShieldCheck, Star, Stethoscope, CalendarCheck2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ARROW_CLASSES, buttonClasses } from '../../../components/buttonClasses'
import HandNote from '../../../components/HandNote'
import Modal from '../../../components/Modal'
import Reveal from '../../../components/Reveal'
import SmartImage from '../../../components/SmartImage'
import { cn } from '../../../utils/cn'
import { formatShortDate, formatTime12h } from '../../../utils/date'
import { initialsOf } from '../../../utils/format'
import { CONTAINER, ICON_CIRCLE } from './layout'

const TRUST_ITEMS = [
  { icon: ShieldCheck, label: 'Trusted professionals' },
  { icon: Headset, label: '24/7 support' },
  { icon: Lock, label: 'Secure & private' },
  { icon: CalendarCheck2, label: 'Easy scheduling' },
]

// Sample avatars for the "happy patients" row (initials only, no real people)
const PATIENT_AVATARS = ['AF', 'RJ', 'MW']
// Decorative bar chart heights (percent)
const BARS = [38, 52, 46, 64, 72, 88]

const GLASS = 'rounded-2xl border border-white/80 bg-white/80 shadow-soft backdrop-blur-md'

/** "Your next appointment" card, filled from the demo/real API (first free slot). */
function NextAppointmentCard({ next, className }) {
  return (
    <div className={cn(GLASS, 'w-64 p-4', className)}>
      <p className="text-sm font-semibold text-muted">Your next appointment</p>
      {next ? (
        <>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-900">
              {initialsOf(next.doctor.fullName)}
            </span>
            <div className="min-w-0">
              <p className="truncate font-bold text-ink">{next.doctor.fullName}</p>
              <p className="truncate text-sm text-muted">{next.doctor.specialization}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-xl bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-900">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="size-4" aria-hidden="true" />
              {formatShortDate(next.date)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="size-4" aria-hidden="true" />
              {formatTime12h(next.time)}
            </span>
          </div>
          <Link
            to={`/patient/book?doctorId=${next.doctor.id}&date=${next.date}`}
            className={buttonClasses({ size: 'sm', fullWidth: true, className: 'mt-3 min-h-11' })}
          >
            Confirm appointment
          </Link>
        </>
      ) : (
        <div className="mt-3 space-y-2" aria-hidden="true">
          <div className="h-11 animate-pulse rounded-xl bg-brand-100" />
          <div className="h-9 animate-pulse rounded-xl bg-brand-50" />
        </div>
      )}
    </div>
  )
}

function StatsCard({ className }) {
  return (
    <div className={cn('rounded-2xl border border-brand-200 bg-brand-100 p-4 shadow-soft', className)}>
      <p className="text-2xl font-extrabold text-brand-900">20k+</p>
      <p className="text-sm font-medium text-brand-900">patients trust NovaCare</p>
      <div className="mt-3 flex h-14 items-end gap-1.5" aria-hidden="true">
        {BARS.map((height, index) => (
          <span
            key={height}
            style={{ height: `${height}%` }}
            className={cn('flex-1 rounded-t-md', index === BARS.length - 1 ? 'bg-brand-700' : 'bg-brand-200')}
          />
        ))}
      </div>
    </div>
  )
}

function ReviewCard({ className }) {
  return (
    <figure className={cn(GLASS, 'w-60 p-4', className)}>
      <div className="flex gap-0.5" role="img" aria-label="5 out of 5 stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star key={star} className="size-4 fill-current text-brand-500" aria-hidden="true" />
        ))}
      </div>
      <blockquote className="mt-2 text-sm text-ink">“Booked in two minutes and confirmed the same day.”</blockquote>
      <figcaption className="mt-2 text-sm font-semibold text-muted">Ayesha F. · sample review</figcaption>
    </figure>
  )
}

function CompassionCard({ className }) {
  return (
    <div className={cn(GLASS, 'flex w-64 items-center gap-3 p-4', className)}>
      <span className={cn(ICON_CIRCLE, 'size-11')}>
        <Heart className="size-5" aria-hidden="true" />
      </span>
      <p className="flex-1 text-sm font-semibold text-ink">Compassionate care every step of the way</p>
      <Link
        to="/doctors"
        aria-label="Meet our doctors"
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-900 text-white hover:bg-brand-800"
      >
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  )
}

function VideoDialog({ open, onClose }) {
  const [failed, setFailed] = useState(false)
  return (
    <Modal open={open} onClose={onClose} title="Our story">
      {failed ? (
        <div className="flex aspect-video flex-col items-center justify-center gap-3 rounded-2xl bg-brand-100 text-center text-brand-900">
          <Play className="size-10" aria-hidden="true" />
          <p className="px-6">Our story video is coming soon.</p>
        </div>
      ) : (
        <video
          className="aspect-video w-full rounded-2xl bg-brand-100"
          src={`${import.meta.env.BASE_URL}videos/novacare-story.mp4`}
          controls
          preload="none"
          onError={() => setFailed(true)}
        >
          <track kind="captions" />
        </video>
      )}
    </Modal>
  )
}

export default function Hero({ nextAppointment }) {
  const [videoOpen, setVideoOpen] = useState(false)

  return (
    <section id="home" aria-labelledby="hero-title" className="relative isolate scroll-mt-24 overflow-hidden">
      <div className="absolute -left-40 top-20 -z-10 size-[30rem] rounded-full bg-brand-100/70 blur-3xl" aria-hidden="true" />

      <div className={cn(CONTAINER, 'grid items-center gap-12 pb-32 pt-8 sm:pt-12 lg:grid-cols-[1fr_1.05fr] lg:gap-10 lg:pb-40')}>
        <Reveal>
          <p className="flex items-center gap-2 text-sm font-semibold text-muted">
            <span className="size-2 rounded-full bg-brand-500" aria-hidden="true" />
            Better care. Brighter tomorrows.
          </p>

          <h1
            id="hero-title"
            className="mt-5 text-[2.75rem] font-extrabold leading-[0.98] sm:text-7xl lg:text-[5.5rem]"
          >
            Healthcare
            <br />
            <span className="text-brand-500">Made</span> Human
          </h1>

          <p className="mt-6 max-w-lg text-lg text-muted">
            Trusted specialists, real free time slots and a calm booking experience, so you can focus on feeling
            better.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/patient/book" className={buttonClasses({ size: 'lg' })}>
              Book an Appointment
              <ArrowRight className={ARROW_CLASSES} aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setVideoOpen(true)}
              className={buttonClasses({ variant: 'secondary', size: 'lg', className: 'pl-2' })}
            >
              <span className={cn(ICON_CIRCLE, 'size-9')}>
                <Play className="size-4 fill-current" aria-hidden="true" />
              </span>
              Watch our video
            </button>
          </div>

          <div className="mt-8 flex items-center gap-4">
            <div className="flex -space-x-3" aria-hidden="true">
              {PATIENT_AVATARS.map((initials) => (
                <span
                  key={initials}
                  className="flex size-11 items-center justify-center rounded-full border-2 border-white bg-brand-200 text-sm font-bold text-brand-900"
                >
                  {initials}
                </span>
              ))}
            </div>
            <p className="text-muted">
              <span className="block text-xl font-extrabold text-ink">20k+</span>
              Happy patients
            </p>
          </div>

          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-4 sm:max-w-lg">
            {TRUST_ITEMS.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3">
                <span className={cn(ICON_CIRCLE, 'size-10')}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold text-ink">{label}</span>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={150} className="relative">
          <div className="relative mx-auto max-w-xl lg:max-w-none">
            <SmartImage
              src="images/hero-doctor.jpg"
              alt="Smiling NovaCare medical team in a bright hospital corridor"
              width={1200}
              height={1400}
              eager
              icon={Stethoscope}
              placeholderLabel="Add images/hero-doctor.jpg"
              className="aspect-[5/6] w-full overflow-hidden rounded-[48px] rounded-tr-[140px] border border-white shadow-soft sm:aspect-[6/5] lg:aspect-[5/6]"
            />

            {/* Desktop: floating cards over the image */}
            <div className="hidden lg:block">
              <CompassionCard className="absolute -left-10 top-12 motion-safe:animate-float" />
              <NextAppointmentCard next={nextAppointment} className="absolute -right-6 top-1/3 motion-safe:animate-float-slow" />
              <ReviewCard className="absolute -left-12 bottom-24 motion-safe:animate-float-slow" />
              <StatsCard className="absolute -bottom-8 right-10 w-56 motion-safe:animate-float" />
            </div>

            <div className="absolute -bottom-24 left-6 hidden lg:block" aria-hidden="true">
              <HandNote>A healthier tomorrow, together</HandNote>
            </div>
          </div>

          {/* Phones and tablets: two cards below the image, nothing overlaps */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:hidden">
            <NextAppointmentCard next={nextAppointment} className="w-full" />
            <StatsCard />
          </div>
        </Reveal>
      </div>

      <VideoDialog open={videoOpen} onClose={() => setVideoOpen(false)} />
    </section>
  )
}
