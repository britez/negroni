import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/store/use-auth-store'

export interface AuthGuardProps {
  /** true → requires authentication; false → only for unauthenticated users */
  requireAuth: boolean
}

/**
 * Route guard that redirects based on authentication state.
 *
 * - `requireAuth={true}`: unauthenticated users are sent to /login
 * - `requireAuth={false}`: authenticated users are sent to /dashboard
 */
export function AuthGuard({ requireAuth }: AuthGuardProps) {
  const accessToken = useAuthStore((s) => s.accessToken)
  const isAuthenticated = !!accessToken

  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!requireAuth && isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
