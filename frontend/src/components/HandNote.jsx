import { cn } from '../utils/cn'

/** Thin sage wavy line used as a decorative accent. */
export function WavyLine({ className }) {
  return (
    <svg viewBox="0 0 120 16" className={cn('h-4 w-28 text-brand-300', className)} aria-hidden="true" focusable="false">
      <path
        d="M2 10c10-8 18 6 28-2s18 6 28-2 18 6 28-2 18 6 28-2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** Small handwritten phrase (Caveat) with a wavy line. Decorative only. */
export default function HandNote({ children, className }) {
  return (
    <p className={cn('flex flex-col gap-1 font-hand text-2xl font-semibold text-brand-700', className)}>
      {children}
      <WavyLine />
    </p>
  )
}
