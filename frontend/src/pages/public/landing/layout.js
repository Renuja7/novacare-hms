/** Max width 1280px, centred, comfortable side padding. */
export const CONTAINER = 'mx-auto w-full max-w-7xl px-4 md:px-8'

/** Vertical rhythm for landing sections. */
export const SECTION_PADDING = 'py-16 sm:py-20 lg:py-24'

/** Landing page sections, in page order. Used by the navbar and smooth scroll. */
export const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'departments', label: 'Departments' },
  { id: 'doctors', label: 'Doctors' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'contact', label: 'Contact' },
]

/** Card look shared by the landing sections. */
export const CARD = 'rounded-2xl border border-line/70 bg-white shadow-sm shadow-brand-900/5'

/** Lift on hover (only when motion is allowed). */
export const CARD_HOVER =
  'transition duration-200 hover:border-brand-200 hover:shadow-md hover:shadow-brand-900/10 motion-safe:hover:-translate-y-1'
