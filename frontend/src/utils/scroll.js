/** True when the user asked the system for less motion. */
export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

/** Smoothly scrolls to a section by id (instantly when reduced motion is on). */
export function scrollToSection(id) {
  const element = document.getElementById(id)
  if (!element) return false
  element.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  return true
}
