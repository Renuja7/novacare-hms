import http from './http'

export async function getPublicDepartments({ page = 0, size = 20 } = {}) {
  const { data } = await http.get('/public/departments', { params: { page, size } })
  return data
}

export async function getPublicDoctors({ departmentId, q, page = 0, size = 12 } = {}) {
  const { data } = await http.get('/public/doctors', {
    params: { departmentId: departmentId || undefined, q: q || undefined, page, size },
  })
  return data
}

export async function getPublicDoctor(id) {
  const { data } = await http.get(`/public/doctors/${id}`)
  return data
}

/** Free slots of a doctor on a date ("YYYY-MM-DD") as { doctorId, date, slots: ["09:00", ...] }. */
export async function getDoctorSlots(id, date) {
  const { data } = await http.get(`/public/doctors/${id}/slots`, { params: { date } })
  return data
}

export async function submitContactMessage(payload) {
  const { data } = await http.post('/public/contact', payload)
  return data
}
