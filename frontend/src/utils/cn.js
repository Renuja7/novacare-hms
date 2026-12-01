/** Joins class names and skips empty values: cn('a', isOn && 'b') */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}
