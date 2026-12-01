import http from './http'

/** Removes empty filters so they are not sent as query parameters. */
const clean = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined))

// ---------- Departments ----------
export async function getAdminDepartments({ q, active, page = 0, size = 10 } = {}) {
  const { data } = await http.get('/admin/departments', { params: clean({ q, active, page, size }) })
  return data
}
export async function createDepartment(payload) {
  const { data } = await http.post('/admin/departments', payload)
  return data
}
export async function updateDepartment(id, payload) {
  const { data } = await http.put(`/admin/departments/${id}`, payload)
  return data
}
export async function deactivateDepartment(id) {
  await http.delete(`/admin/departments/${id}`)
}
export async function activateDepartment(id) {
  const { data } = await http.patch(`/admin/departments/${id}/activate`)
  return data
}

// ---------- Doctors ----------
export async function getAdminDoctors({ q, departmentId, available, page = 0, size = 10 } = {}) {
  const { data } = await http.get('/admin/doctors', { params: clean({ q, departmentId, available, page, size }) })
  return data
}
export async function createDoctor(payload) {
  const { data } = await http.post('/admin/doctors', payload)
  return data
}
export async function updateDoctor(id, payload) {
  const { data } = await http.put(`/admin/doctors/${id}`, payload)
  return data
}
export async function deactivateDoctor(id) {
  await http.delete(`/admin/doctors/${id}`)
}
export async function activateDoctor(id) {
  const { data } = await http.patch(`/admin/doctors/${id}/activate`)
  return data
}
export async function getDoctorSchedule(id) {
  const { data } = await http.get(`/admin/doctors/${id}/schedule`)
  return data
}
export async function replaceDoctorSchedule(id, days) {
  const { data } = await http.put(`/admin/doctors/${id}/schedule`, { days })
  return data
}
export async function getDoctorLeaves(id) {
  const { data } = await http.get(`/admin/doctors/${id}/leaves`)
  return data
}
export async function addDoctorLeave(id, payload) {
  const { data } = await http.post(`/admin/doctors/${id}/leaves`, payload)
  return data
}
export async function removeDoctorLeave(id, leaveId) {
  await http.delete(`/admin/doctors/${id}/leaves/${leaveId}`)
}

// ---------- Patients (backend endpoint added with step 1.9) ----------
export async function getAdminPatients({ q, page = 0, size = 10 } = {}) {
  const { data } = await http.get('/admin/patients', { params: clean({ q, page, size }) })
  return data
}

// ---------- Contact messages (backend endpoint added with step 1.9) ----------
export async function getContactMessages({ read, page = 0, size = 10 } = {}) {
  const { data } = await http.get('/admin/contact-messages', { params: clean({ read, page, size }) })
  return data
}
export async function markContactMessageRead(id) {
  const { data } = await http.patch(`/admin/contact-messages/${id}/read`)
  return data
}
