/** Same JSON as the backend DoctorResponse (admin view, includes contact details). */
export function toAdminDoctor(db, doctor) {
  const user = db.users.find((item) => item.id === doctor.userId)
  const department = db.departments.find((item) => item.id === doctor.departmentId)
  return {
    id: doctor.id,
    userId: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone ?? null,
    department: { id: department.id, name: department.name },
    specialization: doctor.specialization,
    qualifications: doctor.qualifications ?? null,
    experienceYears: doctor.experienceYears,
    consultationFee: doctor.consultationFee,
    bio: doctor.bio ?? null,
    photoUrl: doctor.photoUrl ?? null,
    available: doctor.available,
    active: user.active,
  }
}
