import http from './http'

export async function getAdminAppointments({ status, departmentId, doctorId, date, page = 0, size = 10 } = {}) {
  const { data } = await http.get('/admin/appointments', {
    params: {
      status: status || undefined,
      departmentId: departmentId || undefined,
      doctorId: doctorId || undefined,
      date: date || undefined,
      page,
      size,
    },
  })
  return data
}

export async function assignDoctor(appointmentId, doctorId) {
  const { data } = await http.patch(`/admin/appointments/${appointmentId}/assign`, { doctorId })
  return data
}

export async function cancelAppointmentAsAdmin(appointmentId, reason) {
  const { data } = await http.patch(`/admin/appointments/${appointmentId}/cancel`, { reason })
  return data
}

export async function getAppointmentHistory(appointmentId) {
  const { data } = await http.get(`/admin/appointments/${appointmentId}/history`)
  return data
}

/** time as "HH:mm" */
export async function getAvailableDoctors({ departmentId, date, time }) {
  const { data } = await http.get('/admin/doctors/available', { params: { departmentId, date, time } })
  return data
}
