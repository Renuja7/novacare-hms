import { ArrowRight } from 'lucide-react'
import { getAppointmentHistory } from '../../../api'
import Button from '../../../components/Button'
import ErrorState from '../../../components/ErrorState'
import Modal from '../../../components/Modal'
import Skeleton from '../../../components/Skeleton'
import StatusBadge from '../../../components/StatusBadge'
import { useAsync } from '../../../hooks/useAsync'
import { ROLE_LABELS } from '../../../utils/roles'
import AppointmentSummary from './AppointmentSummary'

function formatDateTime(value) {
  return new Date(value).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
}

/** Timeline of every status change: who, when, from -> to, and a note. */
export default function HistoryModal({ appointment, onClose }) {
  const history = useAsync(() => getAppointmentHistory(appointment.id), [appointment.id])

  return (
    <Modal open onClose={onClose} title="Status history" footer={<Button variant="secondary" onClick={onClose}>Close</Button>}>
      <div className="space-y-5">
        <AppointmentSummary appointment={appointment} />
        {history.error && <ErrorState message={history.error.message} onRetry={history.reload} />}
        {history.loading && <Skeleton className="h-40 rounded-2xl" />}
        {history.data && (
          <ol className="relative space-y-5 border-l-2 border-brand-200 pl-6">
            {history.data.map((row) => (
              <li key={row.id} className="relative">
                <span className="absolute -left-[1.95rem] top-1 size-3.5 rounded-full border-2 border-white bg-brand-700" aria-hidden="true" />
                <div className="flex flex-wrap items-center gap-2">
                  {row.oldStatus ? (
                    <>
                      <StatusBadge status={row.oldStatus} />
                      <ArrowRight className="size-4 text-muted" aria-label="to" />
                    </>
                  ) : (
                    <span className="text-sm font-semibold text-muted">Created as</span>
                  )}
                  <StatusBadge status={row.newStatus} />
                </div>
                {row.note && <p className="mt-2 text-ink">{row.note}</p>}
                <p className="mt-1 text-sm text-muted">
                  {row.changedBy.fullName} ({ROLE_LABELS[row.changedBy.role]}) · {formatDateTime(row.changedAt)}
                </p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </Modal>
  )
}
