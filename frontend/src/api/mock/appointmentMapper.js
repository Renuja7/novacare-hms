/**
 * Builds the same JSON as the backend AppointmentResponse.
 * doctor and fee are null while the appointment is PENDING.
 */
export function toAppointmentResponse(db, appointment) {
  const patient = db.users.find((user) => user.id === appointment.patientId)
  const doctor = appointment.doctorId ? db.doctors.find((item) => item.id === appointment.doctorId) : null
  const doctorUser = doctor ? db.users.find((user) => user.id === doctor.userId) : null
  const department = db.departments.find((item) => item.id === appointment.departmentId)

  return {
    id: appointment.id,
    date: appointment.date,
    time: appointment.time,
    status: appointment.status,
    patient: { id: patient.id, fullName: patient.fullName },
    doctor: doctor ? { id: doctor.id, fullName: doctorUser.fullName, specialization: doctor.specialization } : null,
    department: { id: department.id, name: department.name },
    fee: appointment.fee ?? null,
    reason: appointment.reason ?? null,
    cancelReason: appointment.cancelReason ?? null,
    createdAt: appointment.createdAt,
  }
}
