import { ArrowLeft, FileText } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { getMyDoctorAppointment } from '../../api'
import AppointmentCard from '../../components/AppointmentCard'
import { buttonClasses } from '../../components/buttonClasses'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import Skeleton from '../../components/Skeleton'
import { useAsync } from '../../hooks/useAsync'
import DoctorAppointmentActions from './DoctorAppointmentActions'

/** One of the doctor's appointments. Other doctors' appointments answer 404. */
export default function DoctorAppointmentDetailPage() {
  const { id } = useParams()
  const appointment = useAsync(() => getMyDoctorAppointment(id), [id])

  return (
    <div className="space-y-6">
      <Link to="/doctor/appointments" className={buttonClasses({ variant: 'ghost', className: 'pl-3' })}>
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to appointments
      </Link>

      {appointment.loading && <Skeleton className="h-48 rounded-3xl" />}
      {appointment.error && (
        <ErrorState
          message={appointment.error.status === 404 ? 'This appointment was not found.' : appointment.error.message}
          onRetry={appointment.error.status === 404 ? undefined : appointment.reload}
        />
      )}
      {appointment.data && (
        <>
          <AppointmentCard
            appointment={appointment.data}
            viewer="doctor"
            showHelp
            actions={<DoctorAppointmentActions appointment={appointment.data} onChanged={appointment.reload} showDetailsLink={false} />}
          />
          <section aria-labelledby="prescription-title" className="rounded-3xl border border-line bg-white p-6 shadow-soft">
            <h2 id="prescription-title" className="text-xl">
              Prescription
            </h2>
            <div className="mt-4">
              <EmptyState
                icon={FileText}
                title="Prescriptions are coming soon"
                description="Writing a diagnosis, medicines and advice for confirmed visits is planned for Phase 2."
              />
            </div>
          </section>
        </>
      )}
    </div>
  )
}
