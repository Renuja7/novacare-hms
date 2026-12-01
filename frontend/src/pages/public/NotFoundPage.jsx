import { SearchX } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buttonClasses } from '../../components/buttonClasses'
import EmptyState from '../../components/EmptyState'

export default function NotFoundPage() {
  return (
    <section className="mx-auto max-w-xl px-4 py-16">
      <EmptyState
        icon={SearchX}
        title="Page not found"
        description="The page you are looking for does not exist or was moved."
        action={
          <Link to="/" className={buttonClasses()}>
            Go to home page
          </Link>
        }
      />
    </section>
  )
}
