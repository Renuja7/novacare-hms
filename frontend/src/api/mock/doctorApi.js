import { toAppointmentResponse } from './appointmentMapper'
import { addLeave, removeLeave, replaceSchedule, scheduleOf, upcomingLeaves } from './doctorRules'
import { getDb, nextId, saveDb } from './mockDb'
import { localIsoDate } from './slotRules'
import { checkPaging, delay, mockError, requireRole, toLocalDateTime, toPage } from './utils'

/**
 * The logged-in doctor's own data in Demo Mode. Same rules as the backend
 * DoctorAppointmentService, DoctorScheduleService and DoctorLeaveService.
 * The doctor always comes from the session, never from the request.
 */
const STATUSES = ['PENDING', 'ASSIGNED', 'CONFIRMED', 'COMPLETED', 'CANCELLED']

async function myDoctor(path) {
  await delay()
  const db = await getDb()
  const user = requireRole(db, path, 'DOCTOR')
  const doctor = db.doctors.find((item) => item.userId === user.id)
  if (!doctor) throw mockError(404, 'Doctor profile not found for this user', path)
  return { db, user, doctor }
}

/** Another doctor's appointment looks like it does not exist (404), like the backend. */
function findOwn(db, doctor, id, path) {
  const appointment = db.appointments.find((item) => item.id === Number(id))
  if (!appointment || appointment.doctorId !== doctor.id) {
    throw mockError(404, `Appointment not found with id ${id}`, path)
  }
  return appointment
}

function changeStatus(db, user, appointment, next, note) {
  const now = toLocalDateTime()
  const old = appointment.status
  appointment.status = next
  appointment.updatedAt = now
  db.history.push({ id: nextId('history'), appointmentId: appointment.id, oldStatus: old, newStatus: next, changedBy: user.id, note, changedAt: now })
  saveDb()
  return toAppointmentResponse(db, appointment)
}

export async function getMyDoctorAppointments({ date, status, page = 0, size = 20 } = {}) {
  const path = '/doctor/appointments'
  const { db, doctor } = await myDoctor(path)
  checkPaging(path, page, size)
  if (status && !STATUSES.includes(status)) throw mockError(400, "Invalid value for parameter 'status'", path)
  const rows = db.appointments
    .filter((item) => item.doctorId === doctor.id && (!date || item.date === date) && (!status || item.status === status))
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
    .map((item) => toAppointmentResponse(db, item))
  return toPage(rows, page, size)
}

export async function getMyDoctorAppointment(id) {
  const path = `/doctor/appointments/${id}`
  const { db, doctor } = await myDoctor(path)
  return toAppointmentResponse(db, findOwn(db, doctor, id, path))
}

/** ASSIGNED -> CONFIRMED. */
export async function confirmAppointment(id) {
  const path = `/doctor/appointments/${id}/confirm`
  const { db, user, doctor } = await myDoctor(path)
  const appointment = findOwn(db, doctor, id, path)
  if (appointment.status !== 'ASSIGNED') {
    throw mockError(400, `Only ASSIGNED appointments can be confirmed. Current status: ${appointment.status}`, path)
  }
  return changeStatus(db, user, appointment, 'CONFIRMED', 'Confirmed by doctor')
}

/** CONFIRMED -> COMPLETED, not before the appointment date. */
export async function completeAppointment(id) {
  const path = `/doctor/appointments/${id}/complete`
  const { db, user, doctor } = await myDoctor(path)
  const appointment = findOwn(db, doctor, id, path)
  if (appointment.status !== 'CONFIRMED') {
    throw mockError(400, `Only CONFIRMED appointments can be completed. Current status: ${appointment.status}`, path)
  }
  if (appointment.date > localIsoDate(new Date())) {
    throw mockError(400, 'An appointment cannot be completed before its date', path)
  }
  return changeStatus(db, user, appointment, 'COMPLETED', 'Completed by doctor')
}

export async function getMySchedule() {
  const path = '/doctor/schedule'
  const { db, doctor } = await myDoctor(path)
  return scheduleOf(db, doctor.id)
}

export async function replaceMySchedule(days) {
  const path = '/doctor/schedule'
  const { db, doctor } = await myDoctor(path)
  return replaceSchedule(db, doctor.id, days, path)
}

export async function getMyLeaves() {
  const path = '/doctor/leaves'
  const { db, doctor } = await myDoctor(path)
  return upcomingLeaves(db, doctor.id)
}

export async function addMyLeave(payload) {
  const path = '/doctor/leaves'
  const { db, doctor } = await myDoctor(path)
  return addLeave(db, doctor.id, payload, path)
}

export async function removeMyLeave(leaveId) {
  const path = `/doctor/leaves/${leaveId}`
  const { db, doctor } = await myDoctor(path)
  removeLeave(db, doctor.id, leaveId, path)
}
