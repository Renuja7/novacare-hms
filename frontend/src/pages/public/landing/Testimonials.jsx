import { Quote, Star } from 'lucide-react'
import Reveal from '../../../components/Reveal'
import SectionHeading from '../../../components/SectionHeading'
import { cn } from '../../../utils/cn'
import { initialsOf } from '../../../utils/format'
import { CARD, CARD_HOVER, CONTAINER, SECTION_PADDING } from './layout'

/** Sample content for the demo, not real patient reviews. */
const TESTIMONIALS = [
  {
    name: 'Ayesha Fernando',
    detail: 'Cardiology patient',
    rating: 5,
    quote: 'I booked a cardiologist in two minutes during my lunch break. The doctor confirmed the same day.',
  },
  {
    name: 'Ravindu Jayasekara',
    detail: 'Parent, Pediatrics',
    rating: 5,
    quote: 'Seeing the real free time slots made it so easy to plan around school. No more waiting rooms.',
  },
  {
    name: 'Malini Wijesinghe',
    detail: 'General Medicine patient',
    rating: 4,
    quote: 'Clear fees, friendly doctors and my prescription history in one place. Very calm experience.',
  },
]

function Stars({ rating }) {
  return (
    <div className="flex gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={cn('size-5', value <= rating ? 'fill-current text-brand-500' : 'text-line')}
          aria-hidden="true"
        />
      ))}
    </div>
  )
}

export default function Testimonials() {
  return (
    <section aria-labelledby="testimonials-title" className={SECTION_PADDING}>
      <div className={CONTAINER}>
        <Reveal>
          <SectionHeading
            id="testimonials-title"
            align="center"
            eyebrow="Patient stories"
            title="What patients say"
            description="Sample reviews for this demo project."
          />
        </Reveal>
        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((item, index) => (
            <Reveal as="li" key={item.name} delay={index * 100}>
              <figure className={cn(CARD, CARD_HOVER, 'relative flex h-full flex-col p-6')}>
                <Quote className="absolute right-6 top-6 size-8 text-brand-100" aria-hidden="true" />
                <Stars rating={item.rating} />
                <blockquote className="mt-4 flex-1 text-ink">“{item.quote}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-900" aria-hidden="true">
                    {initialsOf(item.name)}
                  </span>
                  <span>
                    <span className="block font-semibold text-ink">{item.name}</span>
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
