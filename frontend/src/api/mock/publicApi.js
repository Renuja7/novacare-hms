import { getDb, nextId, saveDb } from './mockDb'
import { delay, isEmail, mockError, validationError } from './utils'

/** Same JSON shape as the backend PageResponse. */
function toPage(items, page, size) {
  const totalElements = items.length
  const totalPages = Math.ceil(totalElements / size)
  return {
    content: items.slice(page * size, page * size + size),
    page,
    size,
    totalElements,
    totalPages,
    last: page >= totalPages - 1,
  }
}

/** Same limits as the backend controllers: page >= 0, 1 <= size <= 100. */
function checkPaging(path, page, size) {
  const errors = {}
  if (page < 0) errors.page = 'must be greater than or equal to 0'
  if (size < 1) errors.size = 'must be greater than or equal to 1'
  if (size > 100) errors.size = 'must be less than or equal to 100'
  if (Object.keys(errors).length) throw validationError(path, errors)
}

function departmentSummary(department) {
  return { id: department.id, name: department.name }
}

/** Same rule as the backend: doctor, user account and department must all be active. */
function bookableDoctors(db) {
  return db.doctors.filter((doctor) => {
    const user = db.users.find((candidate) => candidate.id === doctor.userId)
    const department = db.departments.find((candidate) => candidate.id === doctor.departmentId)
    return doctor.available && user?.active && department?.active
  })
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

/** "09:00" -> 540 */
function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

/** 540 -> "09:00" */
function toTime(minutes) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

function localIsoDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const WEEKDAY_CODES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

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
  const today = localIsoDate(now)
  if (date < today) throw mockError(400, 'Date must be today or in the future', path)

  const response = { doctorId: doctor.id, date, slots: [] }
  if (db.leaves.some((leave) => leave.doctorId === doctor.id && leave.leaveDate === date)) return response

  const [year, month, day] = date.split('-').map(Number)
  const weekday = WEEKDAY_CODES[new Date(year, month - 1, day).getDay()]
  const schedule = db.schedules.find((row) => row.doctorId === doctor.id && row.dayOfWeek === weekday)
  if (!schedule) return response

  const booked = new Set(
    db.appointments
      .filter((item) => item.doctorId === doctor.id && item.date === date && item.status !== 'CANCELLED')
      .map((item) => item.time),
  )
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const end = toMinutes(schedule.endTime)
  for (let start = toMinutes(schedule.startTime); start + schedule.slotMinutes <= end; start += schedule.slotMinutes) {
    const time = toTime(start)
    if (booked.has(time)) continue
    if (date === today && start <= nowMinutes) continue
    response.slots.push(time)
  }
  return response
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
    createdAt: new Date().toISOString(),
  }
  db.contactMessages.push(saved)
  saveDb()
  return saved
}
