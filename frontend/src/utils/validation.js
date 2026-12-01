/**
 * Browser-side checks with the same rules as the backend DTOs.
 * They give instant feedback; the API always validates again.
 */
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^[0-9+\-\s]*$/

/** Password rules from RegisterRequest: 8-72 characters, at least one letter and one number. */
export const PASSWORD_RULES = [
  { id: 'length', label: '8 to 72 characters', test: (value) => value.length >= 8 && value.length <= 72 },
  { id: 'letter', label: 'At least one letter', test: (value) => /[A-Za-z]/.test(value) },
  { id: 'number', label: 'At least one number', test: (value) => /\d/.test(value) },
]

export function validateLogin({ email, password }) {
  const errors = {}
  if (!email.trim()) errors.email = 'Please enter your email'
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Please enter a valid email address'
  if (!password) errors.password = 'Please enter your password'
  return errors
}

export function validateRegister({ fullName, email, phone, password, confirmPassword }) {
  const errors = {}
  if (!fullName.trim()) errors.fullName = 'Please enter your full name'
  else if (fullName.trim().length > 100) errors.fullName = 'Name must be at most 100 characters'

  if (!email.trim()) errors.email = 'Please enter your email'
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Please enter a valid email address'

  if (phone && !PHONE_PATTERN.test(phone)) errors.phone = 'Use only digits, spaces, + and -'
  else if (phone.length > 20) errors.phone = 'Phone must be at most 20 characters'

  if (!password) errors.password = 'Please choose a password'
  else if (!PASSWORD_RULES.every((rule) => rule.test(password))) {
    errors.password = 'Password must be 8-72 characters with at least one letter and one number'
  }

  if (!confirmPassword) errors.confirmPassword = 'Please repeat your password'
  else if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match'
  return errors
}

/** Moves keyboard focus to the first field with an error. */
export function focusFirstError(errors, fieldIds) {
  const firstField = Object.keys(fieldIds).find((field) => errors[field])
  if (firstField) document.getElementById(fieldIds[firstField])?.focus()
}
