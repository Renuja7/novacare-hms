import { cn } from '../utils/cn'

/** Eyebrow pill + heading + optional text. align="center" for centred sections. */
export default function SectionHeading({ eyebrow, title, description, id, align = 'left', className }) {
  const centered = align === 'center'
  return (
    <div className={cn('max-w-2xl', centered && 'mx-auto text-center', className)}>
      {eyebrow && (
        <span className="inline-flex items-center rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-800">
          {eyebrow}
        </span>
      )}
      <h2 id={id} className="mt-4 text-3xl tracking-tight sm:text-4xl">
        {title}
      </h2>
      {description && <p className="mt-4 text-lg text-muted">{description}</p>}
    </div>
  )
}
