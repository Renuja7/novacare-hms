import { Construction } from 'lucide-react'
import EmptyState from './EmptyState'

/** Temporary page for routes that are built in a later step. */
export default function PlaceholderPage({ title, step }) {
  return (
    <EmptyState
      icon={Construction}
      title={title}
      description={step ? `This page is built in step ${step}.` : 'This page is coming soon.'}
    />
  )
}
