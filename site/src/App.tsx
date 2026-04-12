import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom'
import { Navbar } from '@/components/shared/navbar'
import { Footer } from '@/components/shared/footer'
import { AuthGuard } from '@/components/shared/auth-guard'
import { LandingPage } from '@/pages/landing'
import { LoginPage } from '@/pages/login-page'
import { RegisterPage } from '@/pages/register-page'
import { AppLayout } from '@/pages/app-layout'
import { DashboardPage } from '@/pages/dashboard'
import { ClientsPage } from '@/pages/clients-page'
import { ClientDetailPage } from '@/pages/client-detail-page'
import { CreateClientPage } from '@/pages/create-client-page'
import { CreateTattooWorkPage } from '@/pages/create-tattoo-work-page'
import { ConfiguracionPage } from '@/pages/configuracion-page'
import { TermsPage } from '@/pages/terms-page'
import { PrivacyPage } from '@/pages/privacy-page'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { Spinner } from '@/components/ui/spinner'
import './index.css'

function RootLayout() {
  const { isChecking } = useAuth()

  if (isChecking) return <Spinner />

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
              {
                element: <AppLayout />,
                children: [
                  { path: '/dashboard', element: <DashboardPage /> },
                  { path: '/clientes', element: <ClientsPage /> },
                  { path: '/clientes/nuevo', element: <CreateClientPage /> },
                  { path: '/clientes/:id', element: <ClientDetailPage /> },
                  { path: '/clientes/:id/trabajos/nuevo', element: <CreateTattooWorkPage /> },
                  { path: '/configuracion', element: <ConfiguracionPage /> },
                  // future modules added here (Fase 2+)
                ],
              },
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

