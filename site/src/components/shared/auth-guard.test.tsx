import { describe, it, expect, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import { render } from '@testing-library/react'
import { MemoryRouter, Routes, Route, Outlet } from 'react-router-dom'
import { AuthGuard } from './auth-guard'
import { useAuthStore } from '@/store/use-auth-store'
import type { AuthUser } from '@/types/auth'

const mockUser: AuthUser = {
  id: 'uid',
  email: 'test@test.com',
  fullName: 'Test User',
  studioId: 'sid',
  role: 'founder',
}

function setup(initialRoute: string) {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <Routes>
        {/* Public-only routes (redirect authenticated users away) */}
        <Route element={<AuthGuard requireAuth={false} />}>
          <Route path="/login" element={<div>Login Page</div>} />
          <Route path="/register" element={<div>Register Page</div>} />
        </Route>

        {/* Protected routes (redirect unauthenticated users away) */}
        <Route element={<AuthGuard requireAuth={true} />}>
          <Route path="/dashboard" element={<div>Dashboard Page</div>} />
          <Route path="/dashboard/settings" element={<div>Settings Page</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('AuthGuard', () => {
  beforeEach(() => {
    useAuthStore.getState().clearAuth()
  })

  describe('requireAuth={true} — protected routes', () => {
    it('renders the protected page when authenticated', () => {
      useAuthStore.getState().setAuth('token', 'refresh', mockUser)
      setup('/dashboard')
      expect(screen.getByText('Dashboard Page')).toBeInTheDocument()
    })

    it('redirects to /login when unauthenticated', () => {
      setup('/dashboard')
      // After redirect, /login would render but it's a public-only route with no auth
      // With empty store, the AuthGuard(requireAuth=false) on /login won't redirect
      expect(screen.getByText('Login Page')).toBeInTheDocument()
    })

    it('redirects nested protected paths to /login when unauthenticated', () => {
      setup('/dashboard/settings')
      expect(screen.getByText('Login Page')).toBeInTheDocument()
    })

    it('renders nested protected page when authenticated', () => {
      useAuthStore.getState().setAuth('token', 'refresh', mockUser)
      setup('/dashboard/settings')
      expect(screen.getByText('Settings Page')).toBeInTheDocument()
    })
  })

  describe('requireAuth={false} — public-only routes', () => {
    it('renders login page when unauthenticated', () => {
      setup('/login')
      expect(screen.getByText('Login Page')).toBeInTheDocument()
    })

    it('renders register page when unauthenticated', () => {
      setup('/register')
      expect(screen.getByText('Register Page')).toBeInTheDocument()
    })

    it('redirects to /dashboard when authenticated and visiting /login', () => {
      useAuthStore.getState().setAuth('token', 'refresh', mockUser)
      setup('/login')
      expect(screen.getByText('Dashboard Page')).toBeInTheDocument()
    })

    it('redirects to /dashboard when authenticated and visiting /register', () => {
      useAuthStore.getState().setAuth('token', 'refresh', mockUser)
      setup('/register')
      expect(screen.getByText('Dashboard Page')).toBeInTheDocument()
    })
  })

  describe('renders Outlet for its children', () => {
    it('renders children via Outlet when guard passes', () => {
      render(
        <MemoryRouter initialEntries={['/test']}>
          <Routes>
            <Route element={<AuthGuard requireAuth={false} />}>
              <Route path="/test" element={<div>Child Content</div>} />
            </Route>
          </Routes>
        </MemoryRouter>,
      )
      expect(screen.getByText('Child Content')).toBeInTheDocument()
    })
  })
})

// Silence unused import warning
void Outlet
