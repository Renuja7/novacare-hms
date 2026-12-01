import { toAppointmentResponse } from './appointmentMapper'
import { toAdminDoctor } from './doctorMapper'
import { getDb, nextId, saveDb } from './mockDb'
import { bookableDoctors, isBookable, isDoctorBooked, isWorkingSlot, localIsoDate, toMinutes } from './slotRules'
import { checkPaging, delay, mockError, requireRole, toLocalDateTime, toPage, validationError } from './utils'

/**
 * Admin appointment work in Demo Mode, with the same rules, order and messages as the
 * backend AdminAppointmentService and DoctorAvailabilityService.
 */
const STATUSES = ['PENDING', 'ASSIGNED', 'CONFIRMED', 'COMPLETED', 'CANCELLED']
const FINAL = ['COMPLETED', 'CANCELLED']

function isFuture(date, time, now = new Date()) {
  const today = localIsoDate(now)
  return date > today || (date === today && toMinutes(time) > now.getHours() * 60 + now.getMinutes())
}

function findAppointment(db, id, path) {
  const appointment = db.appointments.find((item) => item.id === Number(id))
  if (!appointment) throw mockError(404, `Appointment not found with id ${id}`, path)
  return appointment
}

function doctorName(db, doctorId) {
  const doctor = db.doctors.find((item) => item.id === doctorId)
  return db.users.find((user) => user.id === doctor.userId).fullName
}

function addHistory(db, appointment, oldStatus, newStatus, changedBy, note, at) {
  db.history.push({
    id: nextId('history'),
    appointmentId: appointment.id,
    oldStatus,
    newStatus,
    changedBy,
    note,
    changedAt: at,
  })
}

export async function getAdminAppointments({ status, departmentId, doctorId, date, page = 0, size = 10 } = {}) {
  await delay()
  const path = '/admin/appointments'
  const db = await getDb()
  requireRole(db, path, 'ADMIN')
  checkPaging(path, page, size)
  if (status && !STATUSES.includes(status)) throw mockError(400, "Invalid value for parameter 'status'", path)

  const rows = db.appointments
    .filter(
      (item) =>
        (!status || item.status === status) &&
        (!departmentId || item.departmentId === Number(departmentId)) &&
        (!doctorId || item.doctorId === Number(doctorId)) &&
        (!date || item.date === date),
    )
    .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time))
    .map((item) => toAppointmentResponse(db, item))
  return toPage(rows, page, size)
}

/** Assign (PENDING) or reassign (ASSIGNED) a doctor: booking rule 4. */
export async function assignDoctor(appointmentId, doctorId) {
  await delay()
  const path = `/admin/appointments/${appointmentId}/assign`
  const db = await getDb()
  const admin = requireRole(db, path, 'ADMIN')
  if (!doctorId) throw validationError(path, { doctorId: 'must not be null' })

  const appointment = findAppointment(db, appointmentId, path)
  const oldStatus = appointment.status
  if (oldStatus !== 'PENDING' && oldStatus !== 'ASSIGNED') {
    throw mockError(400, `Only PENDING or ASSIGNED appointments can be assigned. Current status: ${oldStatus}`, path)
  }
  if (!isFuture(appointment.date, appointment.time)) {
    throw mockError(400, 'The appointment time has already passed', path)
  }
  const doctor = db.doctors.find((item) => item.id === Number(doctorId))
  if (!doctor || !isBookable(db, doctor)) throw mockError(404, `Doctor not found with id ${doctorId}`, path)
  if (doctor.departmentId !== appointment.departmentId) {
    throw mockError(400, "The doctor does not work in the appointment's department", path)
  }
  if (appointment.doctorId === doctor.id) {
    throw mockError(400, 'The appointment is already assigned to this doctor', path)
  }
  if (!isWorkingSlot(db, doctor.id, appointment.date, appointment.time)) {
    throw mockError(400, 'The doctor does not work at this time (schedule or leave day)', path)
  }
  if (isDoctorBooked(db, doctor.id, appointment.date, appointment.time)) {
    throw mockError(409, 'This time slot is already booked for the doctor', path)
  }

  const previousDoctorId = appointment.doctorId
  const now = toLocalDateTime()
  appointment.doctorId = doctor.id
  appointment.status = 'ASSIGNED'
  appointment.assignedBy = admin.id
  appointment.fee = doctor.consultationFee
  appointment.updatedAt = now
  const note = previousDoctorId
    ? `Reassigned from ${doctorName(db, previousDoctorId)} to ${doctorName(db, doctor.id)}`
    : `Assigned to ${doctorName(db, doctor.id)}`
  addHistory(db, appointment, oldStatus, 'ASSIGNED', admin.id, note, now)
  saveDb()
  return toAppointmentResponse(db, appointment)
}

/** Admin may cancel any appointment that is not COMPLETED or CANCELLED yet. */
export async function cancelAppointmentAsAdmin(appointmentId, reason) {
  await delay()
  const path = `/admin/appointments/${appointmentId}/cancel`
  const db = await getDb()
  const admin = requireRole(db, path, 'ADMIN')
  const trimmed = (reason ?? '').trim()
  if (!trimmed) throw validationError(path, { reason: 'must not be blank' })
  if (trimmed.length > 255) throw validationError(path, { reason: 'size must be between 0 and 255' })

  const appointment = findAppointment(db, appointmentId, path)
  const oldStatus = appointment.status
  if (FINAL.includes(oldStatus)) {
    throw mockError(400, `Appointment is already ${oldStatus} and cannot be cancelled`, path)
  }

  const now = toLocalDateTime()
  appointment.status = 'CANCELLED'
  appointment.cancelReason = trimmed
  appointment.cancelledBy = admin.id
  appointment.updatedAt = now
  const prefix = 'Cancelled by admin: '
  const note = prefix + (trimmed.length <= 255 - prefix.length ? trimmed : `${trimmed.slice(0, 255 - prefix.length - 3)}...`)
  addHistory(db, appointment, oldStatus, 'CANCELLED', admin.id, note, now)
  saveDb()
  return toAppointmentResponse(db, appointment)
}

export async function getAppointmentHistory(appointmentId) {
  await delay()
  const path = `/admin/appointments/${appointmentId}/history`
  const db = await getDb()
  requireRole(db, path, 'ADMIN')
  findAppointment(db, appointmentId, path)
  return db.history
    .filter((row) => row.appointmentId === Number(appointmentId))
    .sort((a, b) => a.changedAt.localeCompare(b.changedAt) || a.id - b.id)
    .map((row) => {
      const user = db.users.find((item) => item.id === row.changedBy)
      return {
        id: row.id,
        oldStatus: row.oldStatus,
        newStatus: row.newStatus,
        changedBy: { id: user.id, fullName: user.fullName, role: user.role },
        note: row.note,
        changedAt: row.changedAt,
      }
    })
}

/** Doctors of the department who work at that time and have no active appointment then. */
export async function getAvailableDoctors({ departmentId, date, time }) {
  await delay()
  const path = '/admin/doctors/available'
  const db = await getDb()
  requireRole(db, path, 'ADMIN')
  if (!db.departments.some((item) => item.id === Number(departmentId))) {
    throw mockError(404, `Department not found with id ${departmentId}`, path)
  }
  if (!isFuture(date, time)) throw mockError(400, 'Date and time must be in the future', path)

  return bookableDoctors(db)
    .filter((doctor) => doctor.departmentId === Number(departmentId))
    .filter((doctor) => isWorkingSlot(db, doctor.id, date, time) && !isDoctorBooked(db, doctor.id, date, time))
    .map((doctor) => toAdminDoctor(db, doctor))
    .sort((a, b) => a.fullName.localeCompare(b.fullName))
}
