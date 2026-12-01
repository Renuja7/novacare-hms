import { Ear, HandHeart, Pill, Sofa, Stethoscope, UsersRound } from 'lucide-react'
import Reveal from '../../../components/Reveal'
import SectionHeading from '../../../components/SectionHeading'
import SmartImage from '../../../components/SmartImage'
import { cn } from '../../../utils/cn'
import { CONTAINER, SECTION_PADDING } from './layout'

/** Photos: StockSnap (CC0), see public/images/CREDITS.md. */
const FACILITIES = [
  {
    file: 'consultation.jpg',
    name: 'Consultation rooms',
    icon: Stethoscope,
    alt: 'A doctor and a nurse listening to a patient in a bright consultation room',
  },
  {
    file: 'medical-team.jpg',
    name: 'Medical team',
    icon: UsersRound,
    alt: 'Doctor and nurse with a tablet talking to a patient, all wearing masks',
  },
  {
    file: 'nursing.jpg',
    name: 'Nursing care',
    icon: HandHeart,
    alt: 'A nurse kindly holding the hand of a smiling elderly patient',
  },
  { file: 'diagnostics.jpg', name: 'Diagnostics', icon: Ear, alt: 'A doctor examining a patient’s ear with an otoscope' },
  { file: 'pharmacy.jpg', name: 'Pharmacy', icon: Pill, alt: 'Colourful tablets and capsules' },
  { file: 'rooms.jpg', name: 'Waiting lounge', icon: Sofa, alt: 'Bright waiting lounge with a nurse and a patient' },
]

/** Desktop: the first image is large (2x2). Images below the hero are lazy-loaded. */
export default function Facilities() {
  return (
    <section id="facilities" aria-labelledby="facilities-title" className={cn('scroll-mt-24', SECTION_PADDING)}>
      <div className={CONTAINER}>
        <Reveal>
          <SectionHeading
            id="facilities-title"
            eyebrow="Hospital facilities"
            title="Modern spaces, designed for healing"
            description="Calm rooms, caring teams and everything you need for a visit, in one place."
          />
        </Reveal>

        <ul className="mt-14 grid auto-rows-[15rem] gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FACILITIES.map(({ file, name, icon, alt }, index) => (
            <Reveal
              as="li"
              key={file}
              delay={(index % 3) * 80}
              className={cn('group relative overflow-hidden rounded-3xl', index === 0 && 'sm:col-span-2 lg:col-span-2 lg:row-span-2')}
            >
              <SmartImage
                src={`images/facilities/${file}`}
                alt={alt}
                width={index === 0 ? 1200 : 600}
                height={index === 0 ? 900 : 450}
                icon={icon}
                placeholderLabel={`Add images/facilities/${file}`}
                className="size-full transition-transform duration-500 motion-safe:group-hover:scale-105"
              />
              <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/85 px-4 py-2 font-semibold text-brand-900 shadow-soft backdrop-blur">
                <span className="size-2 rounded-full bg-brand-500" aria-hidden="true" />
                {name}
              </span>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
