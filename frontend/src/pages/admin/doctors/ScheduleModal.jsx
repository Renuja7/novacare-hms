import { getDoctorSchedule, replaceDoctorSchedule } from '../../../api'
import ErrorState from '../../../components/ErrorState'
import Modal from '../../../components/Modal'
import ScheduleForm from '../../../components/schedule/ScheduleForm'
import Skeleton from '../../../components/Skeleton'
import { useAsync } from '../../../hooks/useAsync'

/** Admin: edit any doctor's weekly schedule. */
export default function ScheduleModal({ doctor, onClose, onSaved }) {
  const schedule = useAsync(() => getDoctorSchedule(doctor.id), [doctor.id])

  return (
    <Modal open onClose={onClose} title={`Weekly schedule: ${doctor.fullName}`}>
      {schedule.error && <ErrorState message={schedule.error.message} onRetry={schedule.reload} />}
      {schedule.loading && <Skeleton className="h-72 rounded-2xl" />}
      {schedule.data && (
        <ScheduleForm
          initial={schedule.data}
          onSave={async (days) => {
            await replaceDoctorSchedule(doctor.id, days)
            onSaved(`Schedule saved for ${doctor.fullName}`)
          }}
        />
      )}
    </Modal>
  )
}
