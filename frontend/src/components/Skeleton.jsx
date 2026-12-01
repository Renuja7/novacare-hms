import { cn } from '../utils/cn'

/** Grey placeholder block shown while data loads. */
export default function Skeleton({ className }) {
  return <div className={cn('animate-pulse rounded-xl bg-line', className)} aria-hidden="true" />
}
