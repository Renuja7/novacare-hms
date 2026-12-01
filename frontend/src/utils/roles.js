const DASHBOARD_BY_ROLE = {
  PATIENT: '/patient',
  DOCTOR: '/doctor',
  ADMIN: '/admin',
}

export const ROLE_LABELS = {
  PATIENT: 'Patient',
  DOCTOR: 'Doctor',
  ADMIN: 'Admin',
}

/** Home page of a role after login. */
export function dashboardPathFor(role) {
  return DASHBOARD_BY_ROLE[role] ?? '/'
}
