import { useEffect, useState } from 'react'

/**
 * Returns the id of the section that is currently in the middle of the screen.
 * Used to highlight the matching navbar link. Does nothing when disabled.
 */
export function useActiveSection(ids, enabled) {
  const [active, setActive] = useState(ids[0])
  const idsKey = ids.join(',')

  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting)
        if (visible) setActive(visible.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    idsKey.split(',').forEach((id) => {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    })
    return () => observer.disconnect()
  }, [idsKey, enabled])

  return active
}
