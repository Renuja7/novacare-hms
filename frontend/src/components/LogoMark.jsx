/**
 * NovaCare brand mark: a leaf with a small medical cross inside a mint circle.
 * Colours come from the design tokens.
 */
export default function LogoMark({ className = 'size-10' }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <circle cx="24" cy="24" r="24" fill="var(--color-brand-100)" />
      {/* Leaf */}
      <path
        d="M14 33c0-11 7.5-19 21-20-0.5 13.5-8.5 21-19.5 21.5"
        fill="var(--color-brand-700)"
      />
      {/* Leaf vein */}
      <path d="M15.5 33.5c4-5.5 8.5-9.5 14-13" fill="none" stroke="var(--color-brand-100)" strokeWidth="1.6" strokeLinecap="round" />
      {/* Medical cross */}
      <path
        d="M29.6 26.5h2.8v2.8h2.8v2.8h-2.8v2.8h-2.8v-2.8h-2.8v-2.8h2.8z"
        fill="var(--color-brand-900)"
      />
    </svg>
  )
}
