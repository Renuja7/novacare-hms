import { CalendarClock, CircleCheckBig, Search } from 'lucide-react'
import Reveal from '../../../components/Reveal'
import SectionHeading from '../../../components/SectionHeading'
import { cn } from '../../../utils/cn'
import { CONTAINER, SECTION_PADDING } from './layout'

const STEPS = [
  {
    icon: Search,
    title: 'Choose a department or doctor',
    text: 'Browse specialists by department, or pick just a department and we find a free doctor for you.',
  },
  {
    icon: CalendarClock,
    title: 'Pick a time',
    text: 'See real free slots from the doctor’s schedule. Taken times and leave days are never shown.',
  },
  {
    icon: CircleCheckBig,
    title: 'Get confirmed',
    text: 'Your doctor confirms the visit and you follow every step from your dashboard.',
  },
]

/** Desktop: numbered circles connected by a dotted line. Phones: vertical timeline. */
export default function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className={cn('scroll-mt-24', SECTION_PADDING)}>
      <div className={CONTAINER}>
        <Reveal>
          <SectionHeading
            id="how-title"
            align="center"
            eyebrow="How it works"
            title="Book a visit in three simple steps"
            description="As easy as sending a message, and you always know what happens next."
          />
        </Reveal>

        <ol className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {/* Dotted connector: vertical on phones, horizontal on desktop */}
          <span
            className="absolute bottom-8 left-7 top-8 border-l-2 border-dashed border-brand-200 md:hidden"
            aria-hidden="true"
          />
          <span
            className="absolute left-[16.66%] right-[16.66%] top-7 hidden border-t-2 border-dashed border-brand-200 md:block"
            aria-hidden="true"
          />

          {STEPS.map(({ icon: Icon, title, text }, index) => (
            <Reveal
              as="li"
              key={title}
              delay={index * 120}
              className="relative flex gap-5 md:flex-col md:items-center md:text-center"
            >
              <span className="relative z-10 flex size-14 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xl font-extrabold text-white shadow-lg shadow-brand-600/25 ring-8 ring-white">
                {index + 1}
              </span>
              <div>
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 md:mt-5">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-xl">
                  <span className="sr-only">Step {index + 1}: </span>
                  {title}
                </h3>
                <p className="mt-2 max-w-xs text-muted md:mx-auto">{text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
