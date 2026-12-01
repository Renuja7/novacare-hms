/**
 * Keeps the access token in memory and in localStorage (so a refresh keeps the user
 * logged in). localStorage can be blocked (private mode, strict settings), so every
 * access is wrapped in try/catch and the app keeps working with the in-memory copy.
 */
const STORAGE_KEY = 'novacare.accessToken'

/** Fired on window when the token is rejected (401), so the app can log out. */
export const AUTH_EXPIRED_EVENT = 'novacare:auth-expired'

let memoryToken = null
let loadedFromStorage = false

export function getToken() {
  if (!loadedFromStorage) {
    loadedFromStorage = true
    try {
      memoryToken = window.localStorage.getItem(STORAGE_KEY)
    } catch {
      // Storage not available: memory only
    }
  }
  return memoryToken
}

export function setToken(token) {
  memoryToken = token
  loadedFromStorage = true
  try {
    if (token) {
      window.localStorage.setItem(STORAGE_KEY, token)
    } else {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // Storage not available: memory only
  }
}

export function clearToken() {
  setToken(null)
}

/** Clears the token and tells the app that the session has ended. */
export function expireSession() {
  clearToken()
  window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
}
