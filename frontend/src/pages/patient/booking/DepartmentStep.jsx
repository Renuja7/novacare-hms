import DepartmentIcon from '../../../components/DepartmentIcon'
import EmptyState from '../../../components/EmptyState'
import ErrorState from '../../../components/ErrorState'
import Skeleton from '../../../components/Skeleton'
import ChoiceCard from './ChoiceCard'

export default function DepartmentStep({ departments, selectedId, onSelect }) {
  return (
    <section aria-labelledby="department-step-title">
      <h2 id="department-step-title" className="text-2xl">
        Which department do you need?
      </h2>
      <p className="mt-1 text-muted">Pick the area of care that fits your health concern.</p>

      <div className="mt-6">
        {departments.error && <ErrorState message={departments.error.message} onRetry={departments.reload} />}
        {departments.loading && (
          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <Skeleton key={item} className="h-28 rounded-3xl" />
            ))}
          </div>
        )}
        {departments.data?.content.length === 0 && (
          <EmptyState title="No departments available" description="Please try again later." />
        )}
        {departments.data?.content.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2">
            {departments.data.content.map((department) => (
              <li key={department.id}>
                <ChoiceCard selected={selectedId === department.id} onClick={() => onSelect(department.id)}>
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                    <DepartmentIcon name={department.icon} className="size-6" />
                  </span>
                  <span className="min-w-0 pr-8">
                    <span className="block text-lg font-bold text-ink">{department.name}</span>
                    {department.description && (
                      <span className="mt-1 block text-sm text-muted">{department.description}</span>
                    )}
                  </span>
                </ChoiceCard>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
