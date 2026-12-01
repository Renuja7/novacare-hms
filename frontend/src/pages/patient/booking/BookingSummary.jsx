import { CalendarDays, Clock, Hospital, Stethoscope, Wallet } from 'lucide-react'
import { formatShortDate, formatTime12h } from '../../../utils/date'
import { formatFee } from '../../../utils/format'

/** What the patient picked so far (sidebar on desktop, confirm step on all screens). */
export default function BookingSummary({ department, doctor, isAny, date, time, title = 'Your booking' }) {
  const rows = [
    { icon: Hospital, label: 'Department', value: department?.name },
    {
      icon: Stethoscope,
      label: 'Doctor',
      value: isAny ? 'Any available doctor' : doctor ? `${doctor.fullName} (${doctor.specialization})` : null,
    },
    { icon: CalendarDays, label: 'Date', value: date ? formatShortDate(date) : null },
    { icon: Clock, label: 'Time', value: time ? formatTime12h(time) : null },
    {
      icon: Wallet,
      label: 'Consultation fee',
      value: isAny ? 'Shown when a doctor is assigned' : doctor ? formatFee(doctor.consultationFee) : null,
    },
  ]

  return (
    <div className="rounded-3xl border border-line bg-white p-6 shadow-soft">
      <h2 className="text-lg">{title}</h2>
      <dl className="mt-4 space-y-4">
        {rows.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className={value ? 'font-semibold text-ink' : 'text-muted'}>{value ?? 'Not chosen yet'}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  )
}
