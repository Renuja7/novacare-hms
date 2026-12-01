import { Quote, Star } from 'lucide-react'
import Reveal from '../../../components/Reveal'
import SectionHeading from '../../../components/SectionHeading'
import { cn } from '../../../utils/cn'
import { initialsOf } from '../../../utils/format'
import { CARD, CONTAINER, SECTION_PADDING } from './layout'

/** Sample content for this demo project, not real patient reviews. */
const TESTIMONIALS = [
  {
    name: 'Ayesha Fernando',
    detail: 'Cardiology patient',
    quote: 'I booked a cardiologist during my lunch break and the doctor confirmed the same day. So calm and easy.',
  },
  {
    name: 'Ravindu Jayasekara',
    detail: 'Parent, Pediatrics',
    quote: 'Seeing the real free time slots made it simple to plan around school. No more long waiting rooms.',
  },
  {
    name: 'Malini Wijesinghe',
    detail: 'General Medicine patient',
    quote: 'Clear fees, friendly doctors and my visits in one place. It feels like care that respects my time.',
  },
]

export default function Testimonials() {
  return (
    <section aria-labelledby="testimonials-title" className={cn('bg-white', SECTION_PADDING)}>
      <div className={CONTAINER}>
        <Reveal>
          <SectionHeading
            id="testimonials-title"
            align="center"
            eyebrow="Patient testimonials"
            title="Kind words from our patients"
            description="Sample reviews for this demo project."
          />
        </Reveal>

        <ul
          tabIndex={0}
          aria-label="Patient testimonials"
          className="-mx-5 mt-14 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 focus-visible:outline-offset-4 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:pb-0"
        >
          {TESTIMONIALS.map((item, index) => (
            <Reveal as="li" key={item.name} delay={index * 100} className="w-[85%] max-w-sm shrink-0 snap-start md:w-auto md:max-w-none">
              <figure className={cn(CARD, 'flex h-full flex-col p-7')}>
                <Quote className="size-12 fill-current text-brand-300" aria-hidden="true" />
                <blockquote className="mt-4 flex-1 text-lg text-ink">{item.quote}</blockquote>
                <div className="mt-6 flex gap-0.5" role="img" aria-label="5 out of 5 stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="size-5 fill-current text-brand-500" aria-hidden="true" />
                  ))}
                </div>
                <figcaption className="mt-4 flex items-center gap-3">
                  <span
                    className="flex size-12 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-900"
                    aria-hidden="true"
                  >
                    {initialsOf(item.name)}
                  </span>
                  <span>
                    <span className="block font-bold text-ink">{item.name}</span>
                    <span className="block text-sm text-muted">{item.detail}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
