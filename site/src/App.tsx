import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom'
import { Navbar } from '@/components/shared/navbar'
import { Footer } from '@/components/shared/footer'
import { LandingPage } from '@/pages/landing'
import { LoginPage } from '@/pages/login-page'
import { RegisterPage } from '@/pages/register-page'
import { TermsPage } from '@/pages/terms-page'
import { PrivacyPage } from '@/pages/privacy-page'
import './index.css'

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
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}

