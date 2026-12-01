import { addMyLeave, getMyLeaves, getMySchedule, removeMyLeave, replaceMySchedule } from '../../api'
import ErrorState from '../../components/ErrorState'
import LeaveDaysManager from '../../components/schedule/LeaveDaysManager'
import ScheduleForm from '../../components/schedule/ScheduleForm'
import Skeleton from '../../components/Skeleton'
import { useAsync } from '../../hooks/useAsync'
import { useToast } from '../../hooks/useToast'

const LEAVES_API = { load: getMyLeaves, add: addMyLeave, remove: removeMyLeave }

/** The doctor's own weekly schedule and leave days. */
export default function DoctorSchedulePage() {
  const { showToast } = useToast()
  const schedule = useAsync(() => getMySchedule(), [])

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-start">
      <section aria-labelledby="schedule-title" className="rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-6">
        <h2 id="schedule-title" className="text-xl">
          Weekly schedule
        </h2>
        <div className="mt-4">
          {schedule.error && <ErrorState message={schedule.error.message} onRetry={schedule.reload} />}
          {schedule.loading && <Skeleton className="h-96 rounded-2xl" />}
          {schedule.data && (
            <ScheduleForm
              initial={schedule.data}
              onSave={async (days) => {
                await replaceMySchedule(days)
                showToast({ title: 'Schedule saved', message: 'Patients now see your new free time slots.' })
              }}
            />
          )}
        </div>
      </section>

      <section aria-labelledby="leaves-title" className="rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-6">
        <h2 id="leaves-title" className="text-xl">
          Leave days
        </h2>
        <div className="mt-4">
          <LeaveDaysManager api={LEAVES_API} resourceKey="me" />
        </div>
      </section>
    </div>
  )
}
