import http from './http'

/** payload: { doctorId?, departmentId?, date: "YYYY-MM-DD", time: "HH:mm", reason? } */
export async function bookAppointment(payload) {
  const { data } = await http.post('/patient/appointments', payload)
  return data
}

export async function getMyAppointments({ status, page = 0, size = 10 } = {}) {
  const { data } = await http.get('/patient/appointments', {
    params: { status: status || undefined, page, size },
  })
  return data
}
