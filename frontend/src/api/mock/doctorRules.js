import { nextId, saveDb } from './mockDb'
import { localIsoDate, toMinutes } from './slotRules'
import { mockError, toLocalDateTime, validationError } from './utils'

/**
 * Schedule and leave-day rules shared by the admin pages (/admin/doctors/{id}/...) and
 * the doctor's own pages (/doctor/...). Same rules and messages as the backend
 * DoctorScheduleService and DoctorLeaveService. The caller checks the role first.
 */
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
const UPCOMING = ['ASSIGNED', 'CONFIRMED']

const byDay = (a, b) => DAYS.indexOf(a.dayOfWeek) - DAYS.indexOf(b.dayOfWeek)
const toScheduleDay = ({ dayOfWeek, startTime, endTime, slotMinutes }) => ({ dayOfWeek, startTime, endTime, slotMinutes })
const toLeave = ({ id, leaveDate, reason }) => ({ id, leaveDate, reason: reason ?? null })

export function scheduleOf(db, doctorId) {
  return db.schedules.filter((row) => row.doctorId === doctorId).sort(byDay).map(toScheduleDay)
}

export function replaceSchedule(db, doctorId, days, path) {
  if (!Array.isArray(days)) throw validationError(path, { days: 'must not be null' })
  if (days.length > 7) throw validationError(path, { days: 'size must be between 0 and 7' })
  days.forEach((day, index) => {
    const errors = {}
    if (!DAYS.includes(day.dayOfWeek)) errors[`days[${index}].dayOfWeek`] = 'must not be null'
    if (!day.startTime) errors[`days[${index}].startTime`] = 'must not be null'
    if (!day.endTime) errors[`days[${index}].endTime`] = 'must not be null'
    const slot = Number(day.slotMinutes)
    if (!slot) errors[`days[${index}].slotMinutes`] = 'must not be null'
    else if (slot < 5) errors[`days[${index}].slotMinutes`] = 'must be greater than or equal to 5'
    else if (slot > 240) errors[`days[${index}].slotMinutes`] = 'must be less than or equal to 240'
    if (Object.keys(errors).length) throw validationError(path, errors)
  })

  const seen = new Set()
  for (const day of days) {
    if (seen.has(day.dayOfWeek)) throw mockError(400, `${day.dayOfWeek} appears more than once in the schedule`, path)
    seen.add(day.dayOfWeek)
    if ([day.startTime, day.endTime].some((time) => time.length > 5 && !time.endsWith(':00'))) {
      throw mockError(400, 'Times must be whole minutes, for example 09:00', path)
    }
    const start = toMinutes(day.startTime)
    const end = toMinutes(day.endTime)
    if (end <= start) throw mockError(400, `End time must be after start time on ${day.dayOfWeek}`, path)
    if (end - start < Number(day.slotMinutes)) {
      throw mockError(400, `Working hours on ${day.dayOfWeek} are shorter than one slot of ${day.slotMinutes} minutes`, path)
    }
  }

  db.schedules = db.schedules.filter((row) => row.doctorId !== doctorId)
  db.schedules.push(
    ...days.map((day) => ({
      id: nextId('schedules'),
      doctorId,
      dayOfWeek: day.dayOfWeek,
      startTime: day.startTime.slice(0, 5),
      endTime: day.endTime.slice(0, 5),
      slotMinutes: Number(day.slotMinutes),
    })),
  )
  saveDb()
  return scheduleOf(db, doctorId)
}

/** Leave days from today onwards. */
export function upcomingLeaves(db, doctorId) {
  const today = localIsoDate(new Date())
  return db.leaves
    .filter((leave) => leave.doctorId === doctorId && leave.leaveDate >= today)
    .sort((a, b) => a.leaveDate.localeCompare(b.leaveDate))
    .map(toLeave)
}

export function addLeave(db, doctorId, { leaveDate, reason } = {}, path) {
  const errors = {}
  if (!leaveDate) errors.leaveDate = 'must not be null'
  if (reason && reason.length > 255) errors.reason = 'size must be between 0 and 255'
  if (Object.keys(errors).length) throw validationError(path, errors)

  if (leaveDate < localIsoDate(new Date())) throw mockError(400, 'Leave date cannot be in the past', path)
  if (db.leaves.some((leave) => leave.doctorId === doctorId && leave.leaveDate === leaveDate)) {
    throw mockError(409, 'The doctor already has a leave day on this date', path)
  }
  const active = db.appointments.filter(
    (item) => item.doctorId === doctorId && item.date === leaveDate && UPCOMING.includes(item.status),
  ).length
  if (active > 0) {
    throw mockError(409, `Doctor has ${active} active appointment(s) on this date. Reassign or cancel them first`, path)
  }

  const leave = {
    id: nextId('leaves'),
    doctorId,
    leaveDate,
    reason: typeof reason === 'string' && reason.trim() ? reason.trim() : null,
    createdAt: toLocalDateTime(),
  }
  db.leaves.push(leave)
  saveDb()
  return toLeave(leave)
}

export function removeLeave(db, doctorId, leaveId, path) {
  const index = db.leaves.findIndex((leave) => leave.id === Number(leaveId) && leave.doctorId === doctorId)
  if (index === -1) throw mockError(404, `Leave day not found with id ${leaveId}`, path)
  db.leaves.splice(index, 1)
  saveDb()
}
