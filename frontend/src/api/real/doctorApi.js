import http from './http'

export async function getMyDoctorAppointments({ date, status, page = 0, size = 20 } = {}) {
  const { data } = await http.get('/doctor/appointments', {
    params: { date: date || undefined, status: status || undefined, page, size },
  })
  return data
}

export async function getMyDoctorAppointment(id) {
  const { data } = await http.get(`/doctor/appointments/${id}`)
  return data
}

export async function confirmAppointment(id) {
  const { data } = await http.patch(`/doctor/appointments/${id}/confirm`)
  return data
}

export async function completeAppointment(id) {
  const { data } = await http.patch(`/doctor/appointments/${id}/complete`)
  return data
}

export async function getMySchedule() {
  const { data } = await http.get('/doctor/schedule')
  return data
}

export async function replaceMySchedule(days) {
  const { data } = await http.put('/doctor/schedule', { days })
  return data
}

export async function getMyLeaves() {
  const { data } = await http.get('/doctor/leaves')
  return data
}

export async function addMyLeave(payload) {
  const { data } = await http.post('/doctor/leaves', payload)
  return data
}

export async function removeMyLeave(leaveId) {
  await http.delete(`/doctor/leaves/${leaveId}`)
}
