import { ApiError } from '../apiError'
import { expireSession, getToken } from '../tokenStore'

/** Simulated network delay (300 to 600 ms) so loading states are visible. */
export function delay() {
  const ms = 300 + Math.floor(Math.random() * 300)
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** Builds an error in the same format as the backend. */
export function mockError(status, message, path, fieldErrors = {}) {
  return new ApiError({ status, message, path: `/api/v1${path}`, fieldErrors })
}

export function validationError(path, fieldErrors) {
  return mockError(400, 'Validation failed', path, fieldErrors)
}

/**
 * Hashes a password so plain passwords are never stored in localStorage
 * (visitors might type a real password). Uses SHA-256 when available
 * (https and localhost) and a simple fallback hash otherwise.
 * This is NOT real security: the backend uses BCrypt.
 */
export async function hashPassword(password) {
  const text = `novacare-demo:${password}`
  if (globalThis.crypto?.subtle) {
    const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
  }
  let hash = 2166136261
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return `fnv-${(hash >>> 0).toString(16)}`
}

/** Fake token for Demo Mode. It is NOT a real JWT and contains no secrets. */
export function createDemoToken(userId) {
  const random = Math.random().toString(36).slice(2, 10)
  return `demo.${userId}.${random}`
}

function userIdFromToken(token) {
  const match = /^demo\.(\d+)\.[a-z0-9]+$/.exec(token ?? '')
  return match ? Number(match[1]) : null
}

/**
 * Same behaviour as the backend security filter: returns the logged-in active
 * user, or throws 401 (and ends the session) when the token is missing or invalid.
 */
export function requireUser(db, path) {
  const token = getToken()
  const userId = userIdFromToken(token)
  const user = userId ? db.users.find((candidate) => candidate.id === userId && candidate.active) : null
  if (!user) {
    if (token) expireSession()
    throw mockError(401, 'Authentication is required', path)
  }
  return user
}

/** Same as the backend URL rules: 403 when the logged-in user has another role. */
export function requireRole(db, path, role) {
  const user = requireUser(db, path)
  if (user.role !== role) {
    throw mockError(403, 'You do not have permission to perform this action', path)
  }
  return user
}

/** Same JSON shape as the backend PageResponse. */
export function toPage(items, page, size) {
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
export function checkPaging(path, page, size) {
  const errors = {}
  if (page < 0) errors.page = 'must be greater than or equal to 0'
  if (size < 1) errors.size = 'must be greater than or equal to 1'
  if (size > 100) errors.size = 'must be less than or equal to 100'
  if (Object.keys(errors).length) throw validationError(path, errors)
}

/** Date -> "2026-12-01T10:15:30" (local time, like the backend LocalDateTime JSON). */
export function toLocalDateTime(date = new Date()) {
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(
    date.getMinutes(),
  )}:${pad(date.getSeconds())}`
}

/** Public view of a user (never includes the password hash). */
export function toUserResponse(user) {
  return { id: user.id, fullName: user.fullName, email: user.email, phone: user.phone ?? null, role: user.role }
}

/** Email check close to Bean Validation's @Email. */
export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}
