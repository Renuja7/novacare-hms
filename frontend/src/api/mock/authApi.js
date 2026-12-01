import { getDb, nextId, saveDb } from './mockDb'
import {
  createDemoToken,
  delay,
  hashPassword,
  isEmail,
  mockError,
  requireUser,
  toUserResponse,
  validationError,
} from './utils'

/** Same lifetime as the backend default (24 hours). */
const EXPIRES_IN_SECONDS = 86400
const INVALID_CREDENTIALS = 'Invalid email or password'

function authResponse(user) {
  return {
    accessToken: createDemoToken(user.id),
    tokenType: 'Bearer',
    expiresIn: EXPIRES_IN_SECONDS,
    user: toUserResponse(user),
  }
}

function normalizeEmail(email) {
  return (email ?? '').trim().toLowerCase()
}

/** Same rules and messages as LoginRequest on the backend. */
function validateLogin(email, password) {
  const errors = {}
  if (!email?.trim()) errors.email = 'must not be blank'
  else if (!isEmail(email.trim())) errors.email = 'must be a well-formed email address'
  if (!password) errors.password = 'must not be blank'
  return errors
}

/** Same rules and messages as RegisterRequest on the backend. */
function validateRegister({ fullName, email, password, phone }) {
  const errors = {}
  if (!fullName?.trim()) errors.fullName = 'must not be blank'
  else if (fullName.trim().length > 100) errors.fullName = 'size must be between 0 and 100'

  if (!email?.trim()) errors.email = 'must not be blank'
  else if (!isEmail(email.trim())) errors.email = 'must be a well-formed email address'

  if (!password) errors.password = 'must not be blank'
  else if (password.length < 8 || password.length > 72) errors.password = 'must be between 8 and 72 characters'
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'must contain at least one letter and one number'
  }

  if (phone && !/^[0-9+\-\s]*$/.test(phone)) errors.phone = 'may contain only digits, spaces, + and -'
  else if (phone && phone.length > 20) errors.phone = 'size must be between 0 and 20'
  return errors
}

export async function login(email, password) {
  await delay()
  const path = '/auth/login'
  const errors = validateLogin(email, password)
  if (Object.keys(errors).length) throw validationError(path, errors)

  const db = await getDb()
  const user = db.users.find((candidate) => candidate.email === normalizeEmail(email))
  const passwordHash = await hashPassword(password)
  // Same message for unknown email, wrong password and deactivated account
  if (!user || user.passwordHash !== passwordHash || !user.active) {
    throw mockError(401, INVALID_CREDENTIALS, path)
  }
  return authResponse(user)
}

/** Patient self-registration: always creates a PATIENT, whatever the request contains. */
export async function register(payload) {
  await delay()
  const path = '/auth/register'
  const errors = validateRegister(payload)
  if (Object.keys(errors).length) throw validationError(path, errors)

  const db = await getDb()
  const email = normalizeEmail(payload.email)
  if (db.users.some((candidate) => candidate.email === email)) {
    throw mockError(409, 'Email is already registered', path)
  }

  const user = {
    id: nextId('users'),
    fullName: payload.fullName.trim(),
    email,
    passwordHash: await hashPassword(payload.password),
    phone: payload.phone?.trim() || null,
    role: 'PATIENT',
    active: true,
    createdAt: new Date().toISOString(),
  }
  db.users.push(user)
  db.patientProfiles.push({ id: nextId('patientProfiles'), userId: user.id })
  saveDb()
  return authResponse(user)
}

export async function me() {
  await delay()
  const db = await getDb()
  return toUserResponse(requireUser(db, '/auth/me'))
}
