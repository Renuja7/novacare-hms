import { ArrowLeft, ArrowRight, CalendarCheck, CircleAlert } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { bookAppointment, getDoctorSlots, getPublicDepartments, getPublicDoctor, getPublicDoctors } from '../../api'
import Button from '../../components/Button'
import { ARROW_CLASSES } from '../../components/buttonClasses'
import Textarea from '../../components/Textarea'
import { useAsync } from '../../hooks/useAsync'
import { useToast } from '../../hooks/useToast'
import { todayIso } from '../../utils/date'
import { prefersReducedMotion } from '../../utils/scroll'
import BookingSuccess from './booking/BookingSuccess'
import BookingSummary from './booking/BookingSummary'
import DateTimeStep from './booking/DateTimeStep'
import DepartmentStep from './booking/DepartmentStep'
import DoctorStep from './booking/DoctorStep'
import StepProgress from './booking/StepProgress'
import { STEPS } from './booking/steps'

/** Errors that mean "pick another time": go back to the slots and reload them. */
const SLOT_ERRORS = ['already booked', 'Not a valid time slot', 'must be in the future', 'already have an appointment']

function readInitialChoice(searchParams) {
  const departmentId = Number(searchParams.get('departmentId')) || null
  const doctorId = Number(searchParams.get('doctorId')) || null
  const dateParam = searchParams.get('date')
  const date = /^\d{4}-\d{2}-\d{2}$/.test(dateParam ?? '') && dateParam >= todayIso() ? dateParam : todayIso()
  return { departmentId, doctorId, date, step: doctorId ? 3 : departmentId ? 2 : 1 }
}

/** All times when at least one of the doctors is free (for "any available doctor"). */
async function loadUnionSlots(doctorIds, date) {
  const results = await Promise.all(
    doctorIds.map((id) => getDoctorSlots(id, date).then((result) => result.slots).catch(() => [])),
  )
  return [...new Set(results.flat())].sort()
}

/**
 * Booking wizard: department -> doctor (or any doctor) -> date & time -> confirm.
 * Pre-filled from ?departmentId=&doctorId=&date= (landing page quick booking and doctor cards).
 */
export default function BookAppointmentPage() {
  const [searchParams] = useSearchParams()
  const { showToast } = useToast()
  const [initial] = useState(() => readInitialChoice(searchParams))

  const [step, setStep] = useState(initial.step)
  const [departmentId, setDepartmentId] = useState(initial.departmentId)
  const [doctorChoice, setDoctorChoice] = useState(initial.doctorId) // number | 'any' | null
  const [date, setDate] = useState(initial.date)
  const [time, setTime] = useState(null)
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [booked, setBooked] = useState(null)

  const isAny = doctorChoice === 'any'
  const doctorId = typeof doctorChoice === 'number' ? doctorChoice : null

  const departments = useAsync(() => getPublicDepartments({ size: 100 }), [])
  const doctorDetail = useAsync(() => (doctorId ? getPublicDoctor(doctorId) : Promise.resolve(null)), [doctorId])
  // A doctor from the URL tells us the department even if the URL had none
  const effectiveDepartmentId = departmentId ?? doctorDetail.data?.department.id ?? null
  const doctors = useAsync(
    () => (effectiveDepartmentId ? getPublicDoctors({ departmentId: effectiveDepartmentId, size: 100 }) : Promise.resolve(null)),
    [effectiveDepartmentId],
  )
  const doctorIds = doctors.data?.content.map((doctor) => doctor.id) ?? []
  const slots = useAsync(() => {
    if (step < 3) return Promise.resolve(null)
    if (doctorId) return getDoctorSlots(doctorId, date).then((result) => result.slots)
    if (isAny) return loadUnionSlots(doctorIds, date)
    return Promise.resolve([])
  }, [step >= 3, doctorId, isAny, date, doctorIds])

  const department = departments.data?.content.find((item) => item.id === effectiveDepartmentId)
  const doctor = doctorDetail.data
  const workingDays = doctor?.schedule ? doctor.schedule.map((day) => day.dayOfWeek) : null

  const goTo = (nextStep) => {
    setError(null)
    setStep(nextStep)
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  const chooseDepartment = (id) => {
    setDepartmentId(id)
    setDoctorChoice(null)
    setTime(null)
    goTo(2)
  }

  const chooseDoctor = (choice) => {
    setDoctorChoice(choice)
    setTime(null)
    goTo(3)
  }

  const changeDate = (value) => {
    setDate(value)
    setTime(null)
  }

  const canContinue = (step === 1 && effectiveDepartmentId) || (step === 2 && doctorChoice) || (step === 3 && time)

  const handleConfirm = async () => {
    setSubmitting(true)
    setError(null)
    try {
      const appointment = await bookAppointment({
        doctorId: doctorId ?? undefined,
        departmentId: effectiveDepartmentId,
        date,
        time,
        reason: reason.trim() || undefined,
      })
      setBooked(appointment)
      showToast({ title: appointment.status === 'PENDING' ? 'Request sent' : 'Appointment booked' })
      window.scrollTo({ top: 0 })
    } catch (apiError) {
      if (SLOT_ERRORS.some((text) => apiError.message?.includes(text))) {
        showToast({ type: 'error', title: 'Please choose another time', message: apiError.message })
        setTime(null)
        goTo(3)
        slots.reload()
      } else {
        setError(apiError)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const bookAnother = () => {
    setBooked(null)
    setDepartmentId(null)
    setDoctorChoice(null)
    setTime(null)
    setReason('')
    setDate(todayIso())
    goTo(1)
  }

  if (booked) {
    return <BookingSuccess appointment={booked} onBookAnother={bookAnother} />
  }

  return (
    <div className="space-y-6">
      <StepProgress step={step} onStepClick={goTo} />

      {doctorDetail.error && (
        <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800">
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p>This doctor is not available for booking any more. Please choose another doctor.</p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
        <div className="rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-8">
          {step === 1 && (
            <DepartmentStep departments={departments} selectedId={effectiveDepartmentId} onSelect={chooseDepartment} />
          )}
          {step === 2 && (
            <DoctorStep departmentName={department?.name} doctors={doctors} selected={doctorChoice} onSelect={chooseDoctor} />
          )}
          {step === 3 && (
            <DateTimeStep
              date={date}
              onDateChange={changeDate}
              time={time}
              onTimeChange={setTime}
              slots={slots}
              workingDays={isAny ? null : workingDays}
              isAny={isAny}
            />
          )}
          {step === 4 && (
            <section aria-labelledby="confirm-step-title" className="space-y-6">
              <div>
                <h2 id="confirm-step-title" className="text-2xl">
                  Check and confirm
                </h2>
                <p className="mt-1 text-muted">Make sure everything is right before you book.</p>
              </div>
              <div className="lg:hidden">
                <BookingSummary department={department} doctor={doctor} isAny={isAny} date={date} time={time} title="Summary" />
              </div>
              <Textarea
                label="Reason for the visit (optional)"
                name="reason"
                rows={4}
                maxLength={500}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                hint={`${reason.length}/500 characters. This helps the doctor prepare.`}
                error={error?.fieldErrors?.reason}
              />
              {error && !error.fieldErrors?.reason && (
                <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800">
                  <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                  <p>{error.message}</p>
                </div>
              )}
            </section>
          )}

          {/* Navigation */}
          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:justify-between">
            {step > 1 ? (
              <Button variant="secondary" onClick={() => goTo(step - 1)} disabled={submitting}>
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back
              </Button>
            ) : (
              <span />
            )}
            {step < STEPS.length ? (
              <Button onClick={() => goTo(step + 1)} disabled={!canContinue}>
                Continue
                <ArrowRight className={ARROW_CLASSES} aria-hidden="true" />
              </Button>
            ) : (
              <Button onClick={handleConfirm} loading={submitting} size="lg">
                {!submitting && <CalendarCheck className="size-5" aria-hidden="true" />}
                {submitting ? 'Booking...' : isAny ? 'Send request' : 'Confirm booking'}
              </Button>
            )}
          </div>
        </div>

        <aside className="hidden lg:sticky lg:top-24 lg:block" aria-label="Booking summary">
          <BookingSummary department={department} doctor={doctor} isAny={isAny} date={step >= 3 ? date : null} time={time} />
        </aside>
      </div>
    </div>
  )
}
