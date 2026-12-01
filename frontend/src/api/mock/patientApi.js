import { toAppointmentResponse } from './appointmentMapper'
import { getDb, nextId, saveDb } from './mockDb'
import { isBookable, isDoctorBooked, isWorkingSlot, localIsoDate, toMinutes } from './slotRules'
import { checkPaging, delay, mockError, requireRole, toLocalDateTime, toPage, validationError } from './utils'

const STATUSES = ['PENDING', 'ASSIGNED', 'CONFIRMED', 'COMPLETED', 'CANCELLED']
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const TIME_PATTERN = /^(\d{2}):(\d{2})(?::(\d{2}))?$/

/**
 * Patient booking, following the same rules, order and messages as the backend
 * PatientAppointmentService (docs/PROJECT-SPEC.md, section 4).
 */
export async function bookAppointment(payload) {
  await delay()
  const path = '/patient/appointments'
  const db = await getDb()
  const patient = requireRole(db, path, 'PATIENT')
  const { doctorId, departmentId, date, time, reason } = payload ?? {}

  // Bean Validation on BookAppointmentRequest
  const errors = {}
  if (!date) errors.date = 'must not be null'
  if (!time) errors.time = 'must not be null'
  if (reason && reason.length > 500) errors.reason = 'size must be between 0 and 500'
  if (Object.keys(errors).length) throw validationError(path, errors)
  const timeMatch = TIME_PATTERN.exec(time)
  if (!DATE_PATTERN.test(date) || !timeMatch) {
    throw mockError(400, 'Request body is missing or is not valid JSON', path)
  }

  if (!doctorId && !departmentId) throw mockError(400, 'Choose a doctor or a department', path)
  if (timeMatch[3] && timeMatch[3] !== '00') {
    throw mockError(400, 'Time must be whole minutes, for example 09:20', path)
  }
  const slotTime = `${timeMatch[1]}:${timeMatch[2]}`
  const now = new Date()
  const today = localIsoDate(now)
  const inFuture = date > today || (date === today && toMinutes(slotTime) > now.getHours() * 60 + now.getMinutes())
  if (!inFuture) throw mockError(400, 'Appointment date and time must be in the future', path)

  let appointment
  if (doctorId) {
    // Option A: a specific doctor -> ASSIGNED, fee copied now
    const doctor = db.doctors.find((item) => item.id === Number(doctorId))
    if (!doctor || !isBookable(db, doctor)) throw mockError(404, `Doctor not found with id ${doctorId}`, path)
    if (departmentId && Number(departmentId) !== doctor.departmentId) {
      throw mockError(400, 'The selected doctor does not work in this department', path)
    }
    if (!isWorkingSlot(db, doctor.id, date, slotTime)) {
      throw mockError(400, 'Not a valid time slot for this doctor', path)
    }
    if (isDoctorBooked(db, doctor.id, date, slotTime)) {
      throw mockError(409, 'This time slot is already booked for the doctor', path)
    }
    appointment = { doctorId: doctor.id, departmentId: doctor.departmentId, status: 'ASSIGNED', fee: doctor.consultationFee }
  } else {
    // Option B: department only -> PENDING, no doctor and no fee yet
    const department = db.departments.find((item) => item.id === Number(departmentId))
    if (!department) throw mockError(404, `Department not found with id ${departmentId}`, path)
    if (!department.active) throw mockError(400, 'Department is not active', path)
    appointment = { doctorId: null, departmentId: department.id, status: 'PENDING', fee: null }
  }

  // Patient double booking (PENDING requests count too)
  const patientBusy = db.appointments.some(
    (item) => item.patientId === patient.id && item.date === date && item.time === slotTime && item.status !== 'CANCELLED',
  )
  if (patientBusy) throw mockError(409, 'You already have an appointment at this time', path)

  const createdAt = toLocalDateTime(now)
  const saved = {
    id: nextId('appointments'),
    patientId: patient.id,
    ...appointment,
    date,
    time: slotTime,
    reason: reason?.trim() || null,
    cancelReason: null,
    cancelledBy: null,
    assignedBy: null,
    createdAt,
    updatedAt: createdAt,
  }
  db.appointments.push(saved)
  db.history.push({
    id: nextId('history'),
    appointmentId: saved.id,
    oldStatus: null,
    newStatus: saved.status,
    changedBy: patient.id,
    note: 'Booked by patient',
    changedAt: createdAt,
  })
  saveDb()
  return toAppointmentResponse(db, saved)
}

/** The logged-in patient's appointments, newest first, optional status filter. */
export async function getMyAppointments({ status, page = 0, size = 10 } = {}) {
  await delay()
  const path = '/patient/appointments'
  const db = await getDb()
  const patient = requireRole(db, path, 'PATIENT')
  checkPaging(path, page, size)
  if (status && !STATUSES.includes(status)) throw mockError(400, "Invalid value for parameter 'status'", path)

  const mine = db.appointments
    .filter((item) => item.patientId === patient.id && (!status || item.status === status))
    .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time))
    .map((item) => toAppointmentResponse(db, item))
  return toPage(mine, page, size)
}
