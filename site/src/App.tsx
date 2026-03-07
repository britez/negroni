import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom'
import { Navbar } from '@/components/shared/navbar'
import { Footer } from '@/components/shared/footer'
import { AuthGuard } from '@/components/shared/auth-guard'
import { LandingPage } from '@/pages/landing'
import { LoginPage } from '@/pages/login-page'
import { RegisterPage } from '@/pages/register-page'
import { DashboardPage } from '@/pages/dashboard'
import { TermsPage } from '@/pages/terms-page'
import { PrivacyPage } from '@/pages/privacy-page'
import { useAuth } from '@/features/auth/hooks/use-auth'
import './index.css'

function RootLayout() {
  const { isChecking } = useAuth()

  if (isChecking) {
    return (
      <div
        role="status"
        aria-label="Cargando"
        className="fixed inset-0 flex items-center justify-center bg-zinc-950"
      >
        <svg
          aria-hidden="true"
          className="animate-spin h-10 w-10 text-amber-500"
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      </div>
    )
  }

  return <Outlet />
}

function LandingLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  )
}

function AuthLayout() {
  return <Outlet />
}

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <LandingLayout />,
        children: [
          { path: '/', element: <LandingPage /> },
          { path: '/legal/terms', element: <TermsPage /> },
          { path: '/legal/privacy', element: <PrivacyPage /> },
        ],
      },
      {
        element: <AuthLayout />,
        children: [
          // Public-only routes — redirect authenticated users to /dashboard
          {
            element: <AuthGuard requireAuth={false} />,
            children: [
              { path: '/login', element: <LoginPage /> },
              { path: '/register', element: <RegisterPage /> },
            ],
          },
          // Protected routes — redirect unauthenticated users to /login
          {
            element: <AuthGuard requireAuth={true} />,
            children: [
              { path: '/dashboard', element: <DashboardPage /> },
            ],
          },
        ],
      },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}

