import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { LandingPage } from '@/pages/landing'
import { LoginPage } from '@/pages/login-page'
import { RegisterPage } from '@/pages/register-page'
import './index.css'

const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
])

export default function App() {
  return <RouterProvider router={router} />
}

