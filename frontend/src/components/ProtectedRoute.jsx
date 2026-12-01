import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { dashboardPathFor } from '../utils/roles'
import Spinner from './Spinner'

/**
 * Guards a group of routes.
 * - not logged in: go to /login and come back here after login
 * - wrong role: go to the user's own dashboard
 * The backend checks roles too; this only keeps the UI tidy.
 */
export default function ProtectedRoute({ roles }) {
  const { user, status } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-surface">
        <Spinner size="lg" label="Checking your session" />
      </div>
    )
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={dashboardPathFor(user.role)} replace />
  }
  return <Outlet />
}
