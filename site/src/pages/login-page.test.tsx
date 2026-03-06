import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '@/test/render-with-providers'
import { LoginPage } from './login-page'

describe('LoginPage', () => {
  it('renders the logo link', () => {
    renderWithProviders(<LoginPage />, { route: '/login' })

    const logo = screen.getByRole('link', { name: /negroni/i })
    expect(logo).toBeInTheDocument()
    expect(logo).toHaveAttribute('href', '/')
  })

  it('renders the heading', () => {
    renderWithProviders(<LoginPage />, { route: '/login' })

    expect(screen.getByRole('heading', { name: /bienvenido de vuelta/i })).toBeInTheDocument()
  })

  it('renders the subtitle', () => {
    renderWithProviders(<LoginPage />, { route: '/login' })

    expect(screen.getByText(/ingresá a tu panel de negroni/i)).toBeInTheDocument()
  })

  it('renders the login form', () => {
    renderWithProviders(<LoginPage />, { route: '/login' })

    expect(screen.getByRole('button', { name: /iniciar sesión/i })).toBeInTheDocument()
  })

  it('renders the forgot password button', () => {
    renderWithProviders(<LoginPage />, { route: '/login' })

    expect(screen.getByRole('button', { name: /olvidaste tu contraseña/i })).toBeInTheDocument()
  })

  it('renders the register link', () => {
    renderWithProviders(<LoginPage />, { route: '/login' })

    const registerLink = screen.getByRole('link', { name: /registrá tu estudio/i })
    expect(registerLink).toBeInTheDocument()
    expect(registerLink).toHaveAttribute('href', '/register')
  })
})
