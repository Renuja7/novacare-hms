import { toAdminDoctor } from './doctorMapper'
import { getDb, nextId, saveDb } from './mockDb'
import { addLeave, removeLeave, replaceSchedule, scheduleOf, upcomingLeaves } from './doctorRules'
import { localIsoDate } from './slotRules'
import {
  checkPaging,
  delay,
  hashPassword,
  isEmail,
  mockError,
  requireRole,
  toLocalDateTime,
  toPage,
  validationError,
} from './utils'

/**
 * Admin management of departments, doctors (schedule, leave days), patients and
 * contact messages in Demo Mode. Same rules and messages as the backend services.
 */
const UPCOMING = ['ASSIGNED', 'CONFIRMED']

const blankToNull = (value) => (typeof value === 'string' && value.trim() ? value.trim() : null)
const throwIfErrors = (path, errors) => {
  if (Object.keys(errors).length) throw validationError(path, errors)
}
const contains = (value, query) => (value ?? '').toLowerCase().includes(query)

async function adminDb(path) {
  await delay()
  const db = await getDb()
  requireRole(db, path, 'ADMIN')
  return db
}

// ======================= Departments =======================

function toDepartment(department) {
  const { id, name, description, icon, active } = department
  return { id, name, description: description ?? null, icon: icon ?? null, active }
}

function validateDepartment(path, { name, description, icon }) {
  const errors = {}
  if (!name?.trim()) errors.name = 'must not be blank'
  else if (name.trim().length > 80) errors.name = 'size must be between 0 and 80'
  if (description && description.length > 2000) errors.description = 'size must be between 0 and 2000'
  if (icon && icon.length > 50) errors.icon = 'size must be between 0 and 50'
  else if (icon && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(icon)) errors.icon = 'must be a lowercase icon name like heart-pulse'
  throwIfErrors(path, errors)
}

function findDepartment(db, id, path) {
  const department = db.departments.find((item) => item.id === Number(id))
  if (!department) throw mockError(404, `Department not found with id ${id}`, path)
  return department
}

const DUPLICATE_DEPARTMENT = 'A department with this name already exists'

export async function getAdminDepartments({ q, active, page = 0, size = 10 } = {}) {
  const path = '/admin/departments'
  const db = await adminDb(path)
  checkPaging(path, page, size)
  const query = q?.trim().toLowerCase()
  const rows = db.departments
    .filter((item) => (!query || contains(item.name, query)) && (active === undefined || active === '' || item.active === (active === true || active === 'true')))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(toDepartment)
  return toPage(rows, page, size)
}

export async function createDepartment(payload) {
  const path = '/admin/departments'
  const db = await adminDb(path)
  validateDepartment(path, payload)
  const name = payload.name.trim()
  if (db.departments.some((item) => item.name.toLowerCase() === name.toLowerCase())) throw mockError(409, DUPLICATE_DEPARTMENT, path)
  const department = { id: nextId('departments'), name, description: blankToNull(payload.description), icon: blankToNull(payload.icon), active: true }
  db.departments.push(department)
  saveDb()
  return toDepartment(department)
}

export async function updateDepartment(id, payload) {
  const path = `/admin/departments/${id}`
  const db = await adminDb(path)
  validateDepartment(path, payload)
  const department = findDepartment(db, id, path)
  const name = payload.name.trim()
  if (db.departments.some((item) => item.id !== department.id && item.name.toLowerCase() === name.toLowerCase())) {
    throw mockError(409, DUPLICATE_DEPARTMENT, path)
  }
  Object.assign(department, { name, description: blankToNull(payload.description), icon: blankToNull(payload.icon) })
  saveDb()
  return toDepartment(department)
}

export async function deactivateDepartment(id) {
  const path = `/admin/departments/${id}`
  const db = await adminDb(path)
  findDepartment(db, id, path).active = false
  saveDb()
}

export async function activateDepartment(id) {
  const path = `/admin/departments/${id}/activate`
  const db = await adminDb(path)
  const department = findDepartment(db, id, path)
  department.active = true
  saveDb()
  return toDepartment(department)
}

// ======================= Doctors =======================

function findDoctor(db, id, path) {
  const doctor = db.doctors.find((item) => item.id === Number(id))
  if (!doctor) throw mockError(404, `Doctor not found with id ${id}`, path)
  return doctor
}

/** Same rules as DoctorCreateRequest / DoctorUpdateRequest. */
function validateDoctor(path, payload, creating) {
  const errors = {}
  const { fullName, email, password, phone, departmentId, specialization, qualifications, experienceYears, consultationFee, bio, photoUrl } = payload
  if (!fullName?.trim()) errors.fullName = 'must not be blank'
  else if (fullName.trim().length > 100) errors.fullName = 'size must be between 0 and 100'
  if (creating) {
    if (!email?.trim()) errors.email = 'must not be blank'
    else if (!isEmail(email.trim())) errors.email = 'must be a well-formed email address'
    if (!password) errors.password = 'must not be blank'
    else if (password.length < 8 || password.length > 72) errors.password = 'must be between 8 and 72 characters'
    else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) errors.password = 'must contain at least one letter and one number'
  }
  if (phone && !/^[0-9+\-\s]*$/.test(phone)) errors.phone = 'may contain only digits, spaces, + and -'
  if (!departmentId) errors.departmentId = 'must not be null'
  if (!specialization?.trim()) errors.specialization = 'must not be blank'
  else if (specialization.trim().length > 100) errors.specialization = 'size must be between 0 and 100'
  if (qualifications && qualifications.length > 255) errors.qualifications = 'size must be between 0 and 255'
  const years = Number(experienceYears)
  if (experienceYears === '' || experienceYears === null || experienceYears === undefined) errors.experienceYears = 'must not be null'
  else if (!Number.isInteger(years) || years < 0 || years > 70) errors.experienceYears = 'must be between 0 and 70'
  const fee = Number(consultationFee)
  if (consultationFee === '' || consultationFee === null || consultationFee === undefined) errors.consultationFee = 'must not be null'
  else if (Number.isNaN(fee) || fee < 0) errors.consultationFee = 'must be greater than or equal to 0.00'
  else if (!/^\d{1,8}(\.\d{1,2})?$/.test(String(consultationFee))) errors.consultationFee = 'numeric value out of bounds (<8 digits>.<2 digits> expected)'
  if (bio && bio.length > 2000) errors.bio = 'size must be between 0 and 2000'
  if (photoUrl && !/^https?:\/\/\S+$/.test(photoUrl)) errors.photoUrl = 'must be an http or https URL'
  throwIfErrors(path, errors)
}

function activeDepartment(db, departmentId, path) {
  const department = findDepartment(db, departmentId, path)
  if (!department.active) throw mockError(400, 'Department is not active', path)
  return department
}

export async function getAdminDoctors({ q, departmentId, available, page = 0, size = 10 } = {}) {
  const path = '/admin/doctors'
  const db = await adminDb(path)
  checkPaging(path, page, size)
  const query = q?.trim().toLowerCase()
  const rows = db.doctors
    .map((doctor) => toAdminDoctor(db, doctor))
    .filter(
      (doctor) =>
        (!departmentId || doctor.department.id === Number(departmentId)) &&
        (available === undefined || available === '' || doctor.available === (available === true || available === 'true')) &&
        (!query || contains(doctor.fullName, query) || contains(doctor.email, query) || contains(doctor.specialization, query)),
    )
    .sort((a, b) => a.fullName.localeCompare(b.fullName))
  return toPage(rows, page, size)
}

/** Creates the DOCTOR user account and the doctor details together. */
export async function createDoctor(payload) {
  const path = '/admin/doctors'
  const db = await adminDb(path)
  validateDoctor(path, payload, true)
  const email = payload.email.trim().toLowerCase()
  if (db.users.some((user) => user.email === email)) throw mockError(409, 'Email is already registered', path)
  const department = activeDepartment(db, payload.departmentId, path)

  const user = {
    id: nextId('users'),
    fullName: payload.fullName.trim(),
    email,
    passwordHash: await hashPassword(payload.password),
    phone: blankToNull(payload.phone),
    role: 'DOCTOR',
    active: true,
    createdAt: toLocalDateTime(),
  }
  const doctor = {
    id: nextId('doctors'),
    userId: user.id,
    departmentId: department.id,
    specialization: payload.specialization.trim(),
    qualifications: blankToNull(payload.qualifications),
    experienceYears: Number(payload.experienceYears),
    consultationFee: Number(payload.consultationFee),
    bio: blankToNull(payload.bio),
    photoUrl: blankToNull(payload.photoUrl),
    available: true,
  }
  db.users.push(user)
  db.doctors.push(doctor)
  saveDb()
  return toAdminDoctor(db, doctor)
}

export async function updateDoctor(id, payload) {
  const path = `/admin/doctors/${id}`
  const db = await adminDb(path)
  validateDoctor(path, payload, false)
  const doctor = findDoctor(db, id, path)
  if (doctor.departmentId !== Number(payload.departmentId)) {
    doctor.departmentId = activeDepartment(db, payload.departmentId, path).id
  }
  const user = db.users.find((item) => item.id === doctor.userId)
  user.fullName = payload.fullName.trim()
  user.phone = blankToNull(payload.phone)
  Object.assign(doctor, {
    specialization: payload.specialization.trim(),
    qualifications: blankToNull(payload.qualifications),
    experienceYears: Number(payload.experienceYears),
    consultationFee: Number(payload.consultationFee),
    bio: blankToNull(payload.bio),
    photoUrl: blankToNull(payload.photoUrl),
  })
  saveDb()
  return toAdminDoctor(db, doctor)
}

/** Soft delete. Blocked while the doctor has upcoming ASSIGNED/CONFIRMED appointments. */
export async function deactivateDoctor(id) {
  const path = `/admin/doctors/${id}`
  const db = await adminDb(path)
  const doctor = findDoctor(db, id, path)
  const today = localIsoDate(new Date())
  const upcoming = db.appointments.filter(
    (item) => item.doctorId === doctor.id && item.date >= today && UPCOMING.includes(item.status),
  ).length
  if (upcoming > 0) {
    throw mockError(409, `Doctor has ${upcoming} upcoming appointment(s). Reassign or cancel them before deactivating the doctor`, path)
  }
  doctor.available = false
  db.users.find((item) => item.id === doctor.userId).active = false
  saveDb()
}

export async function activateDoctor(id) {
  const path = `/admin/doctors/${id}/activate`
  const db = await adminDb(path)
  const doctor = findDoctor(db, id, path)
  doctor.available = true
  db.users.find((item) => item.id === doctor.userId).active = true
  saveDb()
  return toAdminDoctor(db, doctor)
}

// ---------- Schedule and leave days (rules shared with the doctor's own pages) ----------

export async function getDoctorSchedule(id) {
  const path = `/admin/doctors/${id}/schedule`
  const db = await adminDb(path)
  return scheduleOf(db, findDoctor(db, id, path).id)
}

export async function replaceDoctorSchedule(id, days) {
  const path = `/admin/doctors/${id}/schedule`
  const db = await adminDb(path)
  return replaceSchedule(db, findDoctor(db, id, path).id, days, path)
}

export async function getDoctorLeaves(id) {
  const path = `/admin/doctors/${id}/leaves`
  const db = await adminDb(path)
  return upcomingLeaves(db, findDoctor(db, id, path).id)
}

export async function addDoctorLeave(id, payload) {
  const path = `/admin/doctors/${id}/leaves`
  const db = await adminDb(path)
  return addLeave(db, findDoctor(db, id, path).id, payload, path)
}

export async function removeDoctorLeave(id, leaveId) {
  const path = `/admin/doctors/${id}/leaves/${leaveId}`
  const db = await adminDb(path)
  removeLeave(db, Number(id), leaveId, path)
}

// ======================= Patients =======================

/** Patient list for admins: { id, fullName, email, phone, active, createdAt, appointmentCount }. */
export async function getAdminPatients({ q, page = 0, size = 10 } = {}) {
  const path = '/admin/patients'
  const db = await adminDb(path)
  checkPaging(path, page, size)
  const query = q?.trim().toLowerCase()
  const rows = db.users
    .filter((user) => user.role === 'PATIENT')
    .filter((user) => !query || contains(user.fullName, query) || contains(user.email, query) || contains(user.phone, query))
    .sort((a, b) => a.fullName.localeCompare(b.fullName))
    .map((user) => ({
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone ?? null,
      active: user.active,
      createdAt: user.createdAt,
      appointmentCount: db.appointments.filter((item) => item.patientId === user.id).length,
    }))
  return toPage(rows, page, size)
}

// ======================= Contact messages =======================

const toMessage = ({ id, name, email, subject, message, read, createdAt }) => ({ id, name, email, subject, message, read, createdAt })

export async function getContactMessages({ read, page = 0, size = 10 } = {}) {
  const path = '/admin/contact-messages'
  const db = await adminDb(path)
  checkPaging(path, page, size)
  const rows = db.contactMessages
    .filter((item) => read === undefined || read === '' || item.read === (read === true || read === 'true'))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id)
    .map(toMessage)
  return toPage(rows, page, size)
}

export async function markContactMessageRead(id) {
  const path = `/admin/contact-messages/${id}/read`
  const db = await adminDb(path)
  const message = db.contactMessages.find((item) => item.id === Number(id))
  if (!message) throw mockError(404, `Contact message not found with id ${id}`, path)
  message.read = true
  saveDb()
  return toMessage(message)
}
