import {
  Activity,
  Ambulance,
  Baby,
  Bone,
  Brain,
  Ear,
  Eye,
  HeartPulse,
  Microscope,
  Pill,
  ScanFace,
  Smile,
  Stethoscope,
  Syringe,
} from 'lucide-react'

/** Lucide icon names that can be stored on a department, mapped to the icon components. */
export const DEPARTMENT_ICONS = {
  'heart-pulse': HeartPulse,
  brain: Brain,
  baby: Baby,
  bone: Bone,
  'scan-face': ScanFace,
  stethoscope: Stethoscope,
  eye: Eye,
  ear: Ear,
  smile: Smile,
  activity: Activity,
  pill: Pill,
  syringe: Syringe,
  microscope: Microscope,
  ambulance: Ambulance,
}

export const DEPARTMENT_ICON_NAMES = Object.keys(DEPARTMENT_ICONS)
