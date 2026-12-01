/**
 * The only API entry point for pages and components.
 *
 * VITE_DEMO_MODE=true  -> mock API in the browser (GitHub Pages live demo)
 * otherwise            -> real Spring Boot API through axios
 *
 * Both implementations export the same functions and follow the same rules,
 * so pages never know which one is used.
 */
import * as mockAdmin from './mock/adminApi'
import * as mockManage from './mock/adminManageApi'
import * as mockAuth from './mock/authApi'
import * as mockDoctor from './mock/doctorApi'
import * as mockPatient from './mock/patientApi'
import * as mockPublic from './mock/publicApi'
import * as realAdmin from './real/adminApi'
import * as realManage from './real/adminManageApi'
import * as realAuth from './real/authApi'
import * as realDoctor from './real/doctorApi'
import * as realPatient from './real/patientApi'
import * as realPublic from './real/publicApi'

export const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true'

const auth = isDemoMode ? mockAuth : realAuth
const publicApi = isDemoMode ? mockPublic : realPublic
const patientApi = isDemoMode ? mockPatient : realPatient
const adminApi = isDemoMode ? mockAdmin : realAdmin
const manageApi = isDemoMode ? mockManage : realManage
const doctorApi = isDemoMode ? mockDoctor : realDoctor

// ---------- Auth ----------
export const login = (email, password) => auth.login(email, password)
export const register = (payload) => auth.register(payload)
export const getCurrentUser = () => auth.me()

// ---------- Public website ----------
export const getPublicDepartments = (params) => publicApi.getPublicDepartments(params)
export const getPublicDoctors = (params) => publicApi.getPublicDoctors(params)
export const getPublicDoctor = (id) => publicApi.getPublicDoctor(id)
export const getDoctorSlots = (id, date) => publicApi.getDoctorSlots(id, date)
export const submitContactMessage = (payload) => publicApi.submitContactMessage(payload)

// ---------- Patient ----------
export const bookAppointment = (payload) => patientApi.bookAppointment(payload)
export const getMyAppointments = (params) => patientApi.getMyAppointments(params)

// ---------- Doctor (own appointments, schedule and leave days) ----------
export const getMyDoctorAppointments = (params) => doctorApi.getMyDoctorAppointments(params)
export const getMyDoctorAppointment = (id) => doctorApi.getMyDoctorAppointment(id)
export const confirmAppointment = (id) => doctorApi.confirmAppointment(id)
export const completeAppointment = (id) => doctorApi.completeAppointment(id)
export const getMySchedule = () => doctorApi.getMySchedule()
export const replaceMySchedule = (days) => doctorApi.replaceMySchedule(days)
export const getMyLeaves = () => doctorApi.getMyLeaves()
export const addMyLeave = (payload) => doctorApi.addMyLeave(payload)
export const removeMyLeave = (leaveId) => doctorApi.removeMyLeave(leaveId)

// ---------- Admin ----------
export const getAdminAppointments = (params) => adminApi.getAdminAppointments(params)
export const assignDoctor = (appointmentId, doctorId) => adminApi.assignDoctor(appointmentId, doctorId)
export const cancelAppointmentAsAdmin = (appointmentId, reason) => adminApi.cancelAppointmentAsAdmin(appointmentId, reason)
export const getAppointmentHistory = (appointmentId) => adminApi.getAppointmentHistory(appointmentId)
export const getAvailableDoctors = (params) => adminApi.getAvailableDoctors(params)

// ---------- Admin management: departments, doctors, patients, messages ----------
export const getAdminDepartments = (params) => manageApi.getAdminDepartments(params)
export const createDepartment = (payload) => manageApi.createDepartment(payload)
export const updateDepartment = (id, payload) => manageApi.updateDepartment(id, payload)
export const deactivateDepartment = (id) => manageApi.deactivateDepartment(id)
export const activateDepartment = (id) => manageApi.activateDepartment(id)
export const getAdminDoctors = (params) => manageApi.getAdminDoctors(params)
export const createDoctor = (payload) => manageApi.createDoctor(payload)
export const updateDoctor = (id, payload) => manageApi.updateDoctor(id, payload)
export const deactivateDoctor = (id) => manageApi.deactivateDoctor(id)
export const activateDoctor = (id) => manageApi.activateDoctor(id)
export const getDoctorSchedule = (id) => manageApi.getDoctorSchedule(id)
export const replaceDoctorSchedule = (id, days) => manageApi.replaceDoctorSchedule(id, days)
export const getDoctorLeaves = (id) => manageApi.getDoctorLeaves(id)
export const addDoctorLeave = (id, payload) => manageApi.addDoctorLeave(id, payload)
export const removeDoctorLeave = (id, leaveId) => manageApi.removeDoctorLeave(id, leaveId)
export const getAdminPatients = (params) => manageApi.getAdminPatients(params)
export const getContactMessages = (params) => manageApi.getContactMessages(params)
export const markContactMessageRead = (id) => manageApi.markContactMessageRead(id)

// ---------- Demo Mode ----------
export { resetDemoData } from './mock/mockDb'
export { DEMO_ACCOUNTS } from './mock/seed'

export { ApiError } from './apiError'
