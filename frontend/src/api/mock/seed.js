/**
 * Demo Mode seed data. It is the single source for demo content and must match
 * the backend DataSeeder (same departments, doctors and demo accounts).
 *
 * The passwords below are the PUBLIC demo accounts from the README. They are not
 * secrets. When the database is built, passwords are replaced by hashes.
 */
export const SEED_VERSION = 1

export const DEMO_ACCOUNTS = [
  { role: 'ADMIN', email: 'admin@novacare.dev', password: 'Admin@123' },
  { role: 'DOCTOR', email: 'doctor@novacare.dev', password: 'Doctor@123' },
  { role: 'PATIENT', email: 'patient@novacare.dev', password: 'Patient@123' },
]

const ALL_DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI']
const MON_TO_SAT = [...WEEKDAYS, 'SAT']

const DEPARTMENTS = [
  { name: 'Cardiology', icon: 'heart-pulse', description: 'Heart and blood vessel care: ECG, echo and cardiac checkups.' },
  { name: 'Neurology', icon: 'brain', description: 'Brain, spine and nerve conditions such as migraine and epilepsy.' },
  { name: 'Pediatrics', icon: 'baby', description: 'Healthcare for babies, children and teenagers.' },
  { name: 'Orthopedics', icon: 'bone', description: 'Bones, joints, back pain and sports injuries.' },
  { name: 'Dermatology', icon: 'scan-face', description: 'Skin, hair and nail conditions.' },
  { name: 'General Medicine', icon: 'stethoscope', description: 'Everyday illnesses, health checkups and long-term care.' },
]

const DOCTORS = [
  {
    fullName: 'Dr. Kamal Silva', email: 'doctor@novacare.dev', password: 'Doctor@123', department: 'Cardiology',
    specialization: 'Consultant Cardiologist', qualifications: 'MBBS, MD (Cardiology), FRCP', experienceYears: 15,
    consultationFee: 3500, bio: 'Focuses on heart disease prevention, ECG and echocardiography.',
    schedule: { days: ALL_DAYS, startTime: '09:00', endTime: '13:00', slotMinutes: 20 },
  },
  {
    fullName: 'Dr. Anne Fernando', email: 'anne.fernando@novacare.dev', department: 'Cardiology',
    specialization: 'Interventional Cardiologist', qualifications: 'MBBS, MD, MRCP (UK)', experienceYears: 11,
    consultationFee: 3000, bio: 'Treats coronary artery disease and high blood pressure.',
    schedule: { days: WEEKDAYS, startTime: '14:00', endTime: '17:00', slotMinutes: 30 },
  },
  {
    fullName: 'Dr. Nuwan Jayasinghe', email: 'nuwan.jayasinghe@novacare.dev', department: 'Neurology',
    specialization: 'Consultant Neurologist', qualifications: 'MBBS, MD (Neurology)', experienceYears: 14,
    consultationFee: 4000, bio: 'Experienced in migraine, epilepsy and stroke care.',
    schedule: { days: ['MON', 'WED', 'FRI'], startTime: '08:30', endTime: '12:30', slotMinutes: 30 },
  },
  {
    fullName: 'Dr. Dilani Perera', email: 'dilani.perera@novacare.dev', department: 'Neurology',
    specialization: 'Neurologist', qualifications: 'MBBS, MD', experienceYears: 8,
    consultationFee: 3200, bio: 'Helps patients with nerve pain, dizziness and sleep problems.',
    schedule: { days: ['TUE', 'THU', 'SAT'], startTime: '09:00', endTime: '12:00', slotMinutes: 20 },
  },
  {
    fullName: 'Dr. Ruwan Bandara', email: 'ruwan.bandara@novacare.dev', department: 'Pediatrics',
    specialization: 'Consultant Paediatrician', qualifications: 'MBBS, DCH, MD (Paediatrics)', experienceYears: 12,
    consultationFee: 2500, bio: 'Friendly care for newborns, vaccinations and child growth.',
    schedule: { days: MON_TO_SAT, startTime: '08:00', endTime: '12:00', slotMinutes: 15 },
  },
  {
    fullName: 'Dr. Sanjeewa Wickramasinghe', email: 'sanjeewa.w@novacare.dev', department: 'Orthopedics',
    specialization: 'Orthopaedic Surgeon', qualifications: 'MBBS, MS (Orthopaedics)', experienceYears: 18,
    consultationFee: 3800, bio: 'Specialist in joint pain, fractures and sports injuries.',
    schedule: { days: ['MON', 'TUE', 'THU'], startTime: '15:00', endTime: '18:00', slotMinutes: 20 },
  },
  {
    fullName: 'Dr. Ishara Gunawardena', email: 'ishara.g@novacare.dev', department: 'Dermatology',
    specialization: 'Consultant Dermatologist', qualifications: 'MBBS, MD (Dermatology)', experienceYears: 9,
    consultationFee: 3000, bio: 'Treats acne, eczema, allergies and hair loss.',
    schedule: { days: WEEKDAYS, startTime: '10:00', endTime: '13:00', slotMinutes: 15 },
  },
  {
    fullName: 'Dr. Chamari Rathnayake', email: 'chamari.r@novacare.dev', department: 'General Medicine',
    specialization: 'General Physician', qualifications: 'MBBS, MD (Medicine)', experienceYears: 7,
    consultationFee: 2000, bio: 'Everyday illnesses, diabetes and health checkups.',
    schedule: { days: MON_TO_SAT, startTime: '08:00', endTime: '16:00', slotMinutes: 15 },
  },
  {
    fullName: 'Dr. Pradeep Senanayake', email: 'pradeep.s@novacare.dev', department: 'General Medicine',
    specialization: 'Family Physician', qualifications: 'MBBS, DFM', experienceYears: 20,
    consultationFee: 1800, bio: 'Long-term family care in the evenings for working people.',
    schedule: { days: WEEKDAYS, startTime: '16:00', endTime: '20:00', slotMinutes: 20 },
  },
]

const PATIENTS = [
  { fullName: 'Nimal Perera', email: 'patient@novacare.dev', password: 'Patient@123', phone: '0771234567' },
  { fullName: 'Saman Kumara', email: 'saman.kumara@novacare.dev', password: 'Patient@123', phone: '0712345678' },
  { fullName: 'Tharushi Silva', email: 'tharushi.silva@novacare.dev', password: 'Patient@123', phone: '0759876543' },
]

const DEFAULT_DOCTOR_PASSWORD = 'Doctor@123'

/**
 * Builds a fresh demo database with plain passwords.
 * mockDb replaces the passwords with hashes before saving.
 */
export function createSeed() {
  const nowIso = new Date().toISOString()
  let userId = 1
  let doctorId = 1
  let scheduleId = 1

  const departments = DEPARTMENTS.map((department, index) => ({ id: index + 1, active: true, ...department }))
  const departmentId = (name) => departments.find((department) => department.name === name).id

  const users = [
    {
      id: userId++, fullName: 'NovaCare Admin', email: 'admin@novacare.dev', password: 'Admin@123',
      phone: null, role: 'ADMIN', active: true, createdAt: nowIso,
    },
  ]
  const doctors = []
  const schedules = []

  for (const seed of DOCTORS) {
    const user = {
      id: userId++, fullName: seed.fullName, email: seed.email, password: seed.password ?? DEFAULT_DOCTOR_PASSWORD,
      phone: null, role: 'DOCTOR', active: true, createdAt: nowIso,
    }
    users.push(user)
    const doctor = {
      id: doctorId++, userId: user.id, departmentId: departmentId(seed.department),
      specialization: seed.specialization, qualifications: seed.qualifications,
      experienceYears: seed.experienceYears, consultationFee: seed.consultationFee,
      bio: seed.bio, photoUrl: null, available: true,
    }
    doctors.push(doctor)
    for (const day of seed.schedule.days) {
      schedules.push({
        id: scheduleId++, doctorId: doctor.id, dayOfWeek: day,
        startTime: seed.schedule.startTime, endTime: seed.schedule.endTime, slotMinutes: seed.schedule.slotMinutes,
      })
    }
  }

  const patientProfiles = []
  for (const seed of PATIENTS) {
    const user = { id: userId++, ...seed, role: 'PATIENT', active: true, createdAt: nowIso }
    users.push(user)
    patientProfiles.push({ id: patientProfiles.length + 1, userId: user.id })
  }

  return {
    version: SEED_VERSION,
    departments,
    users,
    patientProfiles,
    doctors,
    schedules,
    leaves: [],
    appointments: [],
    history: [],
    contactMessages: [],
    nextIds: {
      departments: departments.length + 1,
      users: userId,
      patientProfiles: patientProfiles.length + 1,
      doctors: doctorId,
      schedules: scheduleId,
      leaves: 1,
      appointments: 1,
      history: 1,
      contactMessages: 1,
    },
  }
}
