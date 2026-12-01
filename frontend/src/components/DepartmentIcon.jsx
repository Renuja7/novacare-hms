import { Baby, Bone, Brain, HeartPulse, Hospital, ScanFace, Stethoscope } from 'lucide-react'
import { createElement } from 'react'

/** Lucide icon names stored on departments (kebab-case) mapped to icon components. */
const ICONS = {
  'heart-pulse': HeartPulse,
  brain: Brain,
  baby: Baby,
  bone: Bone,
  'scan-face': ScanFace,
  stethoscope: Stethoscope,
}

/** Renders the icon of a department, with a hospital icon as fallback. */
export default function DepartmentIcon({ name, ...props }) {
  return createElement(ICONS[name] ?? Hospital, { 'aria-hidden': true, ...props })
}
