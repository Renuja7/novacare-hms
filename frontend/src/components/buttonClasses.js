import { cn } from '../utils/cn'

const VARIANTS = {
  primary: 'bg-brand-900 text-white hover:bg-brand-800 disabled:bg-brand-900/60',
  secondary: 'border border-line bg-white text-ink hover:border-brand-200 hover:bg-brand-50',
  ghost: 'text-brand-700 hover:bg-brand-50',
  danger: 'bg-red-700 text-white hover:bg-red-800 disabled:bg-red-700/60',
}

const SIZES = {
  sm: 'min-h-10 px-4 text-sm',
  md: 'min-h-11 px-6',
  lg: 'min-h-12 px-7',
}

/** Pill button look, shared by <Button> and links that should look like buttons. */
export function buttonClasses({ variant = 'primary', size = 'md', fullWidth = false, className } = {}) {
  return cn(
    'group inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors duration-200',
    'disabled:cursor-not-allowed disabled:opacity-70',
    VARIANTS[variant],
    SIZES[size],
    fullWidth && 'w-full',
    className,
  )
}

/** Arrow icon classes: slides 2px to the right when the parent button is hovered. */
export const ARROW_CLASSES = 'size-4 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5'
