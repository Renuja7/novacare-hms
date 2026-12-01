import { Ambulance, Clock, MapPin, Phone } from 'lucide-react'
import Reveal from '../../../components/Reveal'
import { buttonClasses } from '../../../components/buttonClasses'
import { cn } from '../../../utils/cn'
import { CONTAINER } from './layout'

// Fictional demo hotline
const HOTLINE_DISPLAY = '+94 11 700 1990'
const HOTLINE_TEL = 'tel:+94117001990'

/** The only dark element on the landing page: a deep forest emergency band. */
export default function Emergency() {
  return (
    <section aria-labelledby="emergency-title" className="py-16 sm:py-20">
      <div className={CONTAINER}>
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-3xl bg-brand-900 px-6 py-12 text-white sm:px-12 sm:py-14">
            <div className="absolute -right-24 -top-24 -z-10 size-72 rounded-full bg-brand-800 blur-2xl" aria-hidden="true" />

            <div className="grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
              <div>
                <p className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-1.5 text-sm font-semibold text-brand-100">
                  <span className="relative flex size-2.5">
                    <span className="absolute inline-flex size-full rounded-full bg-brand-300 opacity-75 motion-safe:animate-ping" />
                    <span className="relative inline-flex size-2.5 rounded-full bg-brand-300" />
                  </span>
                  24/7 Emergency
                </p>
                <h2 id="emergency-title" className="mt-5 text-3xl font-extrabold text-white sm:text-5xl">
                  Emergency? We are always here.
                </h2>
                <p className="mt-4 max-w-xl text-lg text-brand-100">
                  Our emergency team and ambulance service are ready day and night. Call us right away.
                </p>
                <a
                  href={HOTLINE_TEL}
                  className="mt-6 inline-flex min-h-11 items-center gap-3 text-3xl font-extrabold tracking-tight text-white hover:underline sm:text-4xl"
                >
                  <Phone className="size-8 text-brand-300" aria-hidden="true" />
                  {HOTLINE_DISPLAY}
                </a>
              </div>

              <div className="space-y-4">
                <ul className="space-y-3 text-brand-100">
                  <li className="flex items-center gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white">
                      <Ambulance className="size-5" aria-hidden="true" />
                    </span>
                    Ambulance arrives in about 15 minutes within Colombo
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white">
                      <Clock className="size-5" aria-hidden="true" />
                    </span>
                    Emergency unit open 24 hours, 7 days a week
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white">
                      <MapPin className="size-5" aria-hidden="true" />
                    </span>
                    No. 25, Galle Road, Colombo 03
                  </li>
                </ul>
                <a
                  href={HOTLINE_TEL}
                  className={cn(
                    buttonClasses({ size: 'lg', fullWidth: true }),
                    'bg-white text-brand-900 hover:bg-brand-100 sm:w-auto',
                  )}
                >
                  <Phone className="size-5" aria-hidden="true" />
                  Call now
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
