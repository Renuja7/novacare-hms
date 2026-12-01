import { useInView } from '../hooks/useInView'
import { cn } from '../utils/cn'

/**
 * Fades and slides its content up slightly when it scrolls into view.
 * `delay` (ms) staggers items in a list.
 */
export default function Reveal({ as: Tag = 'div', delay = 0, className, children, ...props }) {
  const [ref, inView] = useInView()

  return (
    <Tag
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={cn(
        'transition duration-700 ease-out',
        inView ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0',
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  )
}
