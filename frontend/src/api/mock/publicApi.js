import { getDb, nextId, saveDb } from './mockDb'
import { bookableDoctors, freeSlots, localIsoDate } from './slotRules'
import { checkPaging, delay, isEmail, mockError, toLocalDateTime, toPage, validationError } from './utils'

function departmentSummary(department) {
  return { id: department.id, name: department.name }
}

/** Public doctor card: no email or phone (privacy), like the backend. */
function toPublicDoctor(db, doctor) {
  const user = db.users.find((candidate) => candidate.id === doctor.userId)
  const department = db.departments.find((candidate) => candidate.id === doctor.departmentId)
  return {
    id: doctor.id,
    fullName: user.fullName,
    department: departmentSummary(department),
    specialization: doctor.specialization,
    qualifications: doctor.qualifications,
    experienceYears: doctor.experienceYears,
    consultationFee: doctor.consultationFee,
    bio: doctor.bio,
    photoUrl: doctor.photoUrl,
  }
}

const DAY_ORDER = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']

export async function getPublicDepartments({ page = 0, size = 20 } = {}) {
  await delay()
  checkPaging('/public/departments', page, size)
  const db = await getDb()
  const active = db.departments
    .filter((department) => department.active)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(({ id, name, description, icon, active: isActive }) => ({ id, name, description, icon, active: isActive }))
  return toPage(active, page, size)
}

export async function getPublicDoctors({ departmentId, q, page = 0, size = 12 } = {}) {
  await delay()
  checkPaging('/public/doctors', page, size)
  const db = await getDb()
  const query = q?.trim().toLowerCase()
  const doctors = bookableDoctors(db)
    .filter((doctor) => !departmentId || doctor.departmentId === Number(departmentId))
    .map((doctor) => toPublicDoctor(db, doctor))
    .filter(
      (doctor) =>
        !query ||
        doctor.fullName.toLowerCase().includes(query) ||
        doctor.specialization.toLowerCase().includes(query),
    )
    .sort((a, b) => a.fullName.localeCompare(b.fullName))
  return toPage(doctors, page, size)
}

export async function getPublicDoctor(id) {
  await delay()
  const db = await getDb()
  const doctor = bookableDoctors(db).find((candidate) => candidate.id === Number(id))
  if (!doctor) throw mockError(404, `Doctor not found with id ${id}`, `/public/doctors/${id}`)
  const schedule = db.schedules
    .filter((day) => day.doctorId === doctor.id)
    .sort((a, b) => DAY_ORDER.indexOf(a.dayOfWeek) - DAY_ORDER.indexOf(b.dayOfWeek))
    .map(({ dayOfWeek, startTime, endTime, slotMinutes }) => ({ dayOfWeek, startTime, endTime, slotMinutes }))
  return { ...toPublicDoctor(db, doctor), schedule }
}

/**
 * Same rules as the backend SlotService:
 * past date -> 400, leave day -> [], no schedule -> [], slots on boundaries that end
 * before the end time, booked (not cancelled) times removed, past times removed today.
 */
export async function getDoctorSlots(id, date) {
  await delay()
  const path = `/public/doctors/${id}/slots`
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) {
    throw mockError(400, "Invalid value for parameter 'date'", path)
  }
  const db = await getDb()
  const doctor = bookableDoctors(db).find((candidate) => candidate.id === Number(id))
  if (!doctor) throw mockError(404, `Doctor not found with id ${id}`, path)

  const now = new Date()
  if (date < localIsoDate(now)) throw mockError(400, 'Date must be today or in the future', path)
  return { doctorId: doctor.id, date, slots: freeSlots(db, doctor.id, date, now) }
}

/** Same validation as the backend ContactMessageRequest. */
export async function submitContactMessage(payload) {
  await delay()
  const path = '/public/contact'
  const { name, email, subject, message } = payload ?? {}
  const errors = {}
  if (!name?.trim()) errors.name = 'must not be blank'
  else if (name.trim().length > 100) errors.name = 'size must be between 0 and 100'
  if (!email?.trim()) errors.email = 'must not be blank'
  else if (!isEmail(email.trim())) errors.email = 'must be a well-formed email address'
  if (!subject?.trim()) errors.subject = 'must not be blank'
  else if (subject.trim().length > 150) errors.subject = 'size must be between 0 and 150'
  if (!message?.trim()) errors.message = 'must not be blank'
  else if (message.trim().length > 2000) errors.message = 'size must be between 0 and 2000'
  if (Object.keys(errors).length) throw validationError(path, errors)

  const db = await getDb()
  const saved = {
    id: nextId('contactMessages'),
    name: name.trim(),
    email: email.trim(),
    subject: subject.trim(),
    message: message.trim(),
    read: false,
    createdAt: toLocalDateTime(),
  }
  db.contactMessages.push(saved)
  saveDb()
  return saved
}
