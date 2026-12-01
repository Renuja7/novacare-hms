import { useId } from 'react'

/**
 * NovaCare brand mark: a medical cross with a heartbeat line on a soft green tile.
 * Colours come from the design tokens, so it follows the theme.
 */
export default function LogoMark({ className = 'size-10' }) {
  const gradientId = useId()

  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--color-brand-500)" />
          <stop offset="1" stopColor="var(--color-brand-700)" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill={`url(#${gradientId})`} />
      {/* Soft inner highlight */}
      <rect x="1.5" y="1.5" width="45" height="45" rx="12.5" fill="none" stroke="white" strokeOpacity="0.18" />
      {/* Medical cross */}
      <path
        d="M20.5 11h7a1.5 1.5 0 0 1 1.5 1.5V19h6.5a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5H29v6.5a1.5 1.5 0 0 1-1.5 1.5h-7a1.5 1.5 0 0 1-1.5-1.5V29h-6.5a1.5 1.5 0 0 1-1.5-1.5v-7a1.5 1.5 0 0 1 1.5-1.5H19v-6.5a1.5 1.5 0 0 1 1.5-1.5Z"
        fill="white"
      />
      {/* Heartbeat line across the cross */}
      <path
        d="M12.5 24h7l2-4 3.5 8 2.5-5.5 1.5 1.5h6.5"
        fill="none"
        stroke="var(--color-brand-600)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
