/** Small number card for the top row of dashboards. */
export default function StatCard({ icon: Icon, label, value, hint }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-sm">
      {Icon && (
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
          <Icon className="size-6" aria-hidden="true" />
        </span>
      )}
      <div className="min-w-0">
        <p className="text-sm text-muted">{label}</p>
        <p className="text-2xl font-bold text-ink">{value}</p>
        {hint && <p className="truncate text-sm text-muted">{hint}</p>}
      </div>
    </div>
  )
}
