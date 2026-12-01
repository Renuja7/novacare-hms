/** Max width 1280px, centred, side padding px-5 / md:px-8. */
export const CONTAINER = 'mx-auto w-full max-w-7xl px-5 md:px-8'

/** Vertical rhythm for landing sections. */
export const SECTION_PADDING = 'py-20 lg:py-28'

/** Landing page sections linked from the navbar, in page order. */
export const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'services', label: 'Services' },
  { id: 'doctors', label: 'Doctors' },
  { id: 'facilities', label: 'Facilities' },
  { id: 'contact', label: 'Contact' },
]

/** Big white card. */
export const CARD = 'rounded-3xl border border-line bg-white shadow-soft'

/** Small white card. */
export const CARD_SMALL = 'rounded-2xl border border-line bg-white shadow-soft'

/** Lift 4px on hover (only when motion is allowed). */
export const CARD_HOVER =
  'transition duration-200 hover:border-brand-200 motion-safe:hover:-translate-y-1'

/** Soft mint circle for outline icons. */
export const ICON_CIRCLE = 'flex shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700'
