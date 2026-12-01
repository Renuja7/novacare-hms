/**
 * The only API entry point for pages and components.
 *
 * VITE_DEMO_MODE=true  -> mock API in the browser (GitHub Pages live demo)
 * otherwise            -> real Spring Boot API through axios
 *
 * Both implementations export the same functions and follow the same rules,
 * so pages never know which one is used.
 */
import * as mockAuth from './mock/authApi'
import * as mockPublic from './mock/publicApi'
import * as realAuth from './real/authApi'
import * as realPublic from './real/publicApi'

export const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true'

const auth = isDemoMode ? mockAuth : realAuth
const publicApi = isDemoMode ? mockPublic : realPublic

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

// ---------- Demo Mode ----------
export { resetDemoData } from './mock/mockDb'
export { DEMO_ACCOUNTS } from './mock/seed'

export { ApiError } from './apiError'
