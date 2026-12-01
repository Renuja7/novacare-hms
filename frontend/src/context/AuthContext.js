import { createContext } from 'react'

/**
 * Value: { user, status, login, register, logout }
 * status is 'loading' while the saved session is checked, then 'ready'.
 */
export const AuthContext = createContext(null)
