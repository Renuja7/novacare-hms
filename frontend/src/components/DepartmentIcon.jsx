import { Hospital } from 'lucide-react'
import { createElement } from 'react'
import { DEPARTMENT_ICONS } from '../utils/departmentIcons'

/** Renders the icon of a department, with a hospital icon as fallback. */
export default function DepartmentIcon({ name, ...props }) {
  return createElement(DEPARTMENT_ICONS[name] ?? Hospital, { 'aria-hidden': true, ...props })
}
