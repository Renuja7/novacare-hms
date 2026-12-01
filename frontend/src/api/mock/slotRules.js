/**
 * Slot rules shared by the mock public API and mock booking.
 * Same logic as the backend SlotService:
 * - a slot is inside the weekday schedule, on a boundary (start + n x slotMinutes)
 *   and ends before the end time
 * - no slots on leave days
 * - booked (not cancelled) times are not free
 * - today, times that have passed are not free
 */
const WEEKDAY_CODES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

/** "09:00" -> 540 */
export function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

/** 540 -> "09:00" */
export function toTime(minutes) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

/** Date -> "2026-12-01" (local calendar day). */
export function localIsoDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function weekdayOf(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number)
  return WEEKDAY_CODES[new Date(year, month - 1, day).getDay()]
}

/** Doctor, user account and department must all be active (same as the backend). */
export function isBookable(db, doctor) {
  const user = db.users.find((candidate) => candidate.id === doctor.userId)
  const department = db.departments.find((candidate) => candidate.id === doctor.departmentId)
  return Boolean(doctor.available && user?.active && department?.active)
}

export function bookableDoctors(db) {
  return db.doctors.filter((doctor) => isBookable(db, doctor))
}

/** Every slot start of the doctor's schedule on that date ([] on leave days or days off). */
export function workingSlots(db, doctorId, isoDate) {
  if (db.leaves.some((leave) => leave.doctorId === doctorId && leave.leaveDate === isoDate)) return []
  const schedule = db.schedules.find((row) => row.doctorId === doctorId && row.dayOfWeek === weekdayOf(isoDate))
  if (!schedule) return []
  const slots = []
  const end = toMinutes(schedule.endTime)
  for (let start = toMinutes(schedule.startTime); start + schedule.slotMinutes <= end; start += schedule.slotMinutes) {
    slots.push(toTime(start))
  }
  return slots
}

export function isWorkingSlot(db, doctorId, isoDate, time) {
  return workingSlots(db, doctorId, isoDate).includes(time)
}

/** Active (not cancelled) appointment of the doctor at that date and time? */
export function isDoctorBooked(db, doctorId, isoDate, time) {
  return db.appointments.some(
    (item) => item.doctorId === doctorId && item.date === isoDate && item.time === time && item.status !== 'CANCELLED',
  )
}

/** Free slots: working slots minus bookings minus past times today. */
export function freeSlots(db, doctorId, isoDate, now = new Date()) {
  const today = localIsoDate(now)
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  return workingSlots(db, doctorId, isoDate).filter(
    (time) => !isDoctorBooked(db, doctorId, isoDate, time) && !(isoDate === today && toMinutes(time) <= nowMinutes),
  )
}
