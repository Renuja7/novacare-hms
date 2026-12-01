import { todayIso } from './date'

/** 42 -> "NC-000042" (shown to patients as the booking reference). */
export function bookingReference(id) {
  return `NC-${String(id).padStart(6, '0')}`
}

/** Statuses that still need a visit. */
export const ACTIVE_STATUSES = ['PENDING', 'ASSIGNED', 'CONFIRMED']

/** Not cancelled or completed, and today or later. */
export function isUpcoming(appointment, today = todayIso()) {
  return ACTIVE_STATUSES.includes(appointment.status) && appointment.date >= today
}

/** Short explanation of each status for patients. */
export const STATUS_HELP = {
  PENDING: 'Waiting for a doctor. Our team will assign a free doctor from this department.',
  ASSIGNED: 'A doctor is assigned. The doctor will confirm your visit soon.',
  CONFIRMED: 'Your doctor confirmed the visit. Please arrive 10 minutes early.',
  COMPLETED: 'This visit is finished.',
  CANCELLED: 'This appointment was cancelled.',
}
