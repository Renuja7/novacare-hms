import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../utils/scroll'

/**
 * Returns [ref, inView]. inView becomes true once the element scrolls into view
 * (and stays true). With reduced motion or without IntersectionObserver it is
 * true immediately, so content is never hidden.
 */
export function useInView({ rootMargin = '0px 0px -10% 0px' } = {}) {
  const ref = useRef(null)
  const [inView, setInView] = useState(
    () => prefersReducedMotion() || typeof IntersectionObserver === 'undefined',
  )

  useEffect(() => {
    if (inView || !ref.current) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { rootMargin },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [inView, rootMargin])

  return [ref, inView]
}
