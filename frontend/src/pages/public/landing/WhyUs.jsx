import { Clock3, FileHeart, ShieldPlus, Timer } from 'lucide-react'
import Reveal from '../../../components/Reveal'
import SectionHeading from '../../../components/SectionHeading'
import { cn } from '../../../utils/cn'
import { CARD, CARD_HOVER, CONTAINER, SECTION_PADDING } from './layout'

const FEATURES = [
  { icon: Clock3, title: 'Online booking 24/7', text: 'Book, check and follow your visits any time, from any device.' },
  { icon: ShieldPlus, title: 'Expert doctors', text: 'Qualified specialists across six departments, with clear fees.' },
  { icon: FileHeart, title: 'Digital prescriptions', text: 'Your diagnosis and medicines saved safely in your history.' },
  { icon: Timer, title: 'No waiting lines', text: 'Arrive for your exact time slot instead of waiting for hours.' },
]

export default function WhyUs() {
  return (
    <section aria-labelledby="why-title" className={cn('bg-brand-50', SECTION_PADDING)}>
      <div className={CONTAINER}>
        <Reveal>
          <SectionHeading
            id="why-title"
            align="center"
            eyebrow="Why NovaCare"
            title="Care designed around you"
            description="Small details that make every visit calmer and simpler."
          />
        </Reveal>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, text }, index) => (
            <Reveal as="li" key={title} delay={index * 90}>
              <div className={cn(CARD, CARD_HOVER, 'h-full p-6')}>
                <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg">{title}</h3>
                <p className="mt-2 text-muted">{text}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
