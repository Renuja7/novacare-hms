import { ArrowRight, CalendarCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buttonClasses } from '../../../components/buttonClasses'
import Reveal from '../../../components/Reveal'
import { cn } from '../../../utils/cn'
import { CONTAINER } from './layout'

export default function CtaBand() {
  return (
    <section aria-labelledby="cta-title" className="py-16 sm:py-20">
      <div className={CONTAINER}>
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[2rem] border border-brand-200 bg-brand-100 px-6 py-12 text-center sm:px-12 sm:py-16">
            <div className="absolute inset-0 -z-10 bg-dot-grid opacity-70" aria-hidden="true" />
            <div className="absolute -right-16 -top-16 -z-10 size-56 rounded-full bg-brand-200/70 blur-2xl" aria-hidden="true" />
            <div className="absolute -bottom-20 -left-10 -z-10 size-56 rounded-full bg-white/70 blur-2xl" aria-hidden="true" />

            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-white text-brand-700 shadow-sm">
              <CalendarCheck className="size-7" aria-hidden="true" />
            </span>
            <h2 id="cta-title" className="mt-6 text-3xl tracking-tight text-brand-900 sm:text-4xl">
              Ready to see a doctor?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-lg text-brand-900">
              Pick a specialist and a free time slot. It only takes a minute.
            </p>
            <Link
              to="/patient/book"
              className={buttonClasses({ className: cn('group mt-8 min-h-12 px-7 shadow-lg shadow-brand-600/25') })}
            >
              Book appointment
              <ArrowRight className="size-4 transition-transform duration-150 motion-safe:group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
