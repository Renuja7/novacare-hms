import { useState } from 'react'
import { cn } from '../utils/cn'

/**
 * Image from /public with a calm mint placeholder (icon + label) when the file is
 * missing or fails to load. width/height prevent layout shift.
 *
 * src is relative to the public folder, e.g. "images/hero-doctor.jpg".
 */
export default function SmartImage({
  src,
  alt,
  width,
  height,
  icon: Icon,
  placeholderLabel,
  eager = false,
  className,
  imgClassName,
}) {
  const [failed, setFailed] = useState(false)

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn('flex flex-col items-center justify-center gap-3 bg-brand-100 text-brand-700', className)}
      >
        {Icon && (
          <span className="flex size-20 items-center justify-center rounded-full bg-white/80">
            <Icon className="size-10" strokeWidth={1.5} aria-hidden="true" />
          </span>
        )}
        {placeholderLabel && <span className="text-sm font-semibold text-brand-800">{placeholderLabel}</span>}
      </div>
    )
  }

  return (
    <img
      src={`${import.meta.env.BASE_URL}${src}`}
      alt={alt}
      width={width}
      height={height}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={cn('object-cover', className, imgClassName)}
    />
  )
}
