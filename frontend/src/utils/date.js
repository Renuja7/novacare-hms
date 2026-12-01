const WEEKDAY_CODES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

/** Date -> "2026-12-08" using the local calendar day (not UTC). */
export function toIsoDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayIso() {
  return toIsoDate(new Date())
}

/** "2026-12-08" -> local Date at midnight. */
export function parseIsoDate(value) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

/** Backend weekday code ("MON" ... "SUN") of an ISO date. */
export function weekdayCode(isoDate) {
  return WEEKDAY_CODES[parseIsoDate(isoDate).getDay()]
}

/** "2026-12-08" -> "Tue, 8 Dec" */
export function formatShortDate(isoDate) {
  return parseIsoDate(isoDate).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}

/** "15:20" -> "3:20 PM" */
export function formatTime12h(time) {
  const [hours, minutes] = time.split(':').map(Number)
  const suffix = hours >= 12 ? 'PM' : 'AM'
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${suffix}`
}
