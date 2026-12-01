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
 * Dashboard menu per role. `short` is the label in the phone bottom bar (fits at 360px). "end: true" means the link is active only on that exact path.
 */
export const NAVIGATION = {
  PATIENT: [
    { to: '/patient', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, end: true },
    { to: '/patient/book', label: 'Book', short: 'Book', icon: CalendarPlus },
    { to: '/patient/appointments', label: 'Appointments', short: 'Visits', icon: CalendarDays },
    { to: '/patient/history', label: 'History', short: 'History', icon: FileText },
    { to: '/patient/profile', label: 'Profile', short: 'Profile', icon: UserRound },
  ],
  DOCTOR: [
    { to: '/doctor', label: 'Today', short: 'Today', icon: LayoutDashboard, end: true },
    { to: '/doctor/appointments', label: 'Appointments', short: 'Visits', icon: ClipboardList },
    { to: '/doctor/schedule', label: 'Schedule', short: 'Schedule', icon: CalendarClock },
  ],
  ADMIN: [
    { to: '/admin', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, end: true },
    { to: '/admin/appointments', label: 'Appointments', short: 'Bookings', icon: CalendarDays },
    { to: '/admin/doctors', label: 'Doctors', short: 'Doctors', icon: Stethoscope },
    { to: '/admin/departments', label: 'Departments', short: 'Depts', icon: Hospital },
    { to: '/admin/patients', label: 'Patients', short: 'Patients', icon: Users },
    { to: '/admin/messages', label: 'Messages', short: 'Messages', icon: Mail },
  ],
}
