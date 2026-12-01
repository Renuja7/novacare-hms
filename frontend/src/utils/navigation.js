import {
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  ClipboardList,
  FileText,
  Hospital,
  LayoutDashboard,
  Mail,
  Stethoscope,
  UserRound,
  Users,
} from 'lucide-react'

/**
 * Dashboard menu per role. "end: true" means the link is active only on that exact path.
 */
export const NAVIGATION = {
  PATIENT: [
    { to: '/patient', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/patient/book', label: 'Book', icon: CalendarPlus },
    { to: '/patient/appointments', label: 'Appointments', icon: CalendarDays },
    { to: '/patient/history', label: 'History', icon: FileText },
    { to: '/patient/profile', label: 'Profile', icon: UserRound },
  ],
  DOCTOR: [
    { to: '/doctor', label: 'Today', icon: LayoutDashboard, end: true },
    { to: '/doctor/appointments', label: 'Appointments', icon: ClipboardList },
    { to: '/doctor/schedule', label: 'Schedule', icon: CalendarClock },
  ],
  ADMIN: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/appointments', label: 'Appointments', icon: CalendarDays },
    { to: '/admin/doctors', label: 'Doctors', icon: Stethoscope },
    { to: '/admin/departments', label: 'Departments', icon: Hospital },
    { to: '/admin/patients', label: 'Patients', icon: Users },
    { to: '/admin/messages', label: 'Messages', icon: Mail },
  ],
}
