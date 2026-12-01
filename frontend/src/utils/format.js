const FEE_FORMAT = new Intl.NumberFormat('en-LK', { maximumFractionDigits: 2 })

/** 3500 -> "LKR 3,500" */
export function formatFee(amount) {
  if (amount === null || amount === undefined) return '-'
  return `LKR ${FEE_FORMAT.format(Number(amount))}`
}

/** "Dr. Kamal Silva" -> "Kamal" */
export function firstName(fullName = '') {
  return fullName.replace(/^Dr\.?\s+/i, '').split(/\s+/)[0] ?? ''
}

/** "Dr. Kamal Silva" -> "KS" */
export function initialsOf(fullName = '') {
  return fullName
    .replace(/^Dr\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}
