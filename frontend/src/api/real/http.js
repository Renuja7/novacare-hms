import axios from 'axios'
import { toApiError } from '../apiError'
import { expireSession, getToken } from '../tokenStore'

/**
 * Axios instance for the Spring Boot API.
 * - adds "Authorization: Bearer <token>" to every request when logged in
 * - turns every error into an ApiError (same shape as the backend error response)
 * - logs the user out when the server rejects the token (401)
 */
const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

http.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError = toApiError(error)
    // Only end the session if we had sent a token (a failed login is also a 401)
    if (apiError.status === 401 && getToken()) {
      expireSession()
    }
    return Promise.reject(apiError)
  },
)

export default http
