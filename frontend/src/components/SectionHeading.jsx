import { cn } from '../utils/cn'

/** Eyebrow (emerald dot + muted text) + big heading + optional text. */
export default function SectionHeading({ eyebrow, title, description, id, align = 'left', className }) {
  const centered = align === 'center'
  return (
    <div className={cn('max-w-2xl', centered && 'mx-auto text-center', className)}>
      {eyebrow && (
        <p className={cn('flex items-center gap-2 text-sm font-semibold text-muted', centered && 'justify-center')}>
          <span className="size-2 rounded-full bg-brand-500" aria-hidden="true" />
          {eyebrow}
        </p>
      )}
      <h2 id={id} className="mt-4 text-3xl font-extrabold sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      {description && <p className="mt-4 text-lg text-muted">{description}</p>}
    </div>
  )
}
