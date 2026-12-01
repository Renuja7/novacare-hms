import { ArrowRight, CalendarCheck, Clock, HeartPulse, Hospital, Search, ShieldCheck, Smile, Star, UserRoundCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buttonClasses } from '../../../components/buttonClasses'
import Reveal from '../../../components/Reveal'
import { cn } from '../../../utils/cn'
import { formatTime12h } from '../../../utils/date'
import { CONTAINER } from './layout'

const GLASS_CARD =
  'flex items-center gap-3 rounded-2xl border border-white/70 bg-white/70 px-4 py-3 shadow-lg shadow-brand-900/10 backdrop-blur-md'

function TrustStat({ icon: Icon, value, label }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700 shadow-sm ring-1 ring-line/70">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div>
        <dd className="text-xl font-extrabold leading-tight text-ink sm:text-2xl">{value}</dd>
        <dt className="text-sm text-muted">{label}</dt>
      </div>
    </div>
  )
}

/** Soft green image area with an icon composition and two floating glass cards. */
function HeroVisual({ nextSlot }) {
  const nextLabel = nextSlot ? `Today ${formatTime12h(nextSlot)}` : 'Within minutes'

  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      {/* Blurred blobs behind the image */}
      <div className="absolute -left-10 top-10 size-56 rounded-full bg-brand-200/60 blur-3xl" aria-hidden="true" />
      <div className="absolute -right-6 bottom-0 size-64 rounded-full bg-brand-100 blur-3xl" aria-hidden="true" />

      <div
        className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] border border-white bg-brand-100 shadow-xl shadow-brand-900/10 sm:aspect-[5/5] lg:aspect-[4/5]"
        role="img"
        aria-label="Illustration of a friendly NovaCare doctor"
      >
        {/* Decorative rings and shapes */}
        <div className="absolute inset-0 bg-dot-grid opacity-60" aria-hidden="true" />
        <div className="absolute left-1/2 top-1/2 size-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/70" aria-hidden="true" />
        <div className="absolute left-1/2 top-1/2 size-[56%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/50" aria-hidden="true" />
        <div className="absolute left-1/2 top-1/2 flex size-[36%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-lg shadow-brand-900/10" aria-hidden="true">
          <HeartPulse className="size-1/2 text-brand-600" strokeWidth={1.5} />
        </div>
        <span className="absolute right-[12%] top-[16%] flex size-12 items-center justify-center rounded-2xl bg-white/80 text-brand-700 shadow-sm backdrop-blur" aria-hidden="true">
          <ShieldCheck className="size-6" />
        </span>
        <span className="absolute bottom-[22%] left-[10%] flex size-12 items-center justify-center rounded-2xl bg-white/80 text-brand-700 shadow-sm backdrop-blur" aria-hidden="true">
          <CalendarCheck className="size-6" />
        </span>
      </div>

      {/* Floating glass cards */}
      <div className={cn(GLASS_CARD, 'absolute left-3 top-6 motion-safe:animate-float sm:-left-6 sm:top-10')} aria-hidden="true">
        <span className="flex size-10 items-center justify-center rounded-full bg-brand-600 text-white">
          <Clock className="size-5" />
        </span>
        <div>
          <p className="text-sm text-muted">Next available</p>
          <p className="font-bold text-ink">{nextLabel}</p>
        </div>
      </div>
      <div className={cn(GLASS_CARD, 'absolute bottom-6 right-3 motion-safe:animate-float-slow sm:-right-6 sm:bottom-12')} aria-hidden="true">
        <span className="flex size-10 items-center justify-center rounded-full bg-brand-100 text-brand-700">
          <Star className="size-5 fill-current" />
        </span>
        <div>
          <p className="font-bold text-ink">4.9 rating</p>
          <p className="text-sm text-muted">from patients</p>
        </div>
      </div>
    </div>
  )
}

export default function Hero({ doctorCount, departmentCount, nextSlot }) {
  return (
    <section id="home" aria-labelledby="hero-title" className="relative isolate scroll-mt-24 overflow-hidden">
      {/* Background: faint dot grid + soft glows */}
      <div className="absolute inset-0 -z-10 bg-dot-grid opacity-60" aria-hidden="true" />
      <div className="absolute -right-48 -top-48 -z-10 size-[36rem] rounded-full bg-brand-50 blur-3xl" aria-hidden="true" />

      <div className={cn(CONTAINER, 'grid items-center gap-14 pb-28 pt-10 sm:pt-14 lg:grid-cols-2 lg:gap-12 lg:pb-36 lg:pt-16')}>
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-4 py-1.5 text-sm font-semibold text-brand-800 shadow-sm backdrop-blur">
            <ShieldCheck className="size-4" aria-hidden="true" />
            Trusted care, booked in minutes
          </span>

          <h1 id="hero-title" className="mt-6 text-[2rem] font-extrabold leading-[1.15] tracking-tight sm:text-5xl lg:text-[3.5rem]">
            Healthcare that fits{' '}
            <span className="relative inline-block text-brand-600">
              your day
              <svg
                viewBox="0 0 200 12"
                preserveAspectRatio="none"
                className="absolute -bottom-1.5 left-0 h-3 w-full text-brand-200"
                aria-hidden="true"
              >
                <path d="M2 8c50-6 110-7 196-2" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
              </svg>
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg text-muted">
            Choose a trusted specialist, pick a free time slot and get confirmed online. No phone queues, no crowded
            waiting rooms.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/patient/book" className={buttonClasses({ className: 'group shadow-lg shadow-brand-600/25' })}>
              <CalendarCheck className="size-5" aria-hidden="true" />
              Book appointment
              <ArrowRight className="size-4 transition-transform duration-150 motion-safe:group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link to="/doctors" className={buttonClasses({ variant: 'secondary' })}>
              <Search className="size-5" aria-hidden="true" />
              Find a doctor
            </Link>
          </div>

          <dl className="mt-10 grid grid-cols-1 gap-5 min-[420px]:grid-cols-3 sm:max-w-xl">
            <TrustStat icon={UserRoundCheck} value={doctorCount ?? '-'} label="Doctors" />
            <TrustStat icon={Hospital} value={departmentCount ?? '-'} label="Departments" />
            <TrustStat icon={Smile} value="5k+" label="Happy patients" />
          </dl>
        </Reveal>

        <Reveal delay={150}>
          <HeroVisual nextSlot={nextSlot} />
        </Reveal>
      </div>
    </section>
  )
}
