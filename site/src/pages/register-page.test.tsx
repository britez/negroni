import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '@/test/render-with-providers'
import { RegisterPage } from './register-page'

describe('RegisterPage', () => {
  it('renders the logo link', () => {
    renderWithProviders(<RegisterPage />, { route: '/register' })

    const logo = screen.getByRole('link', { name: /negroni/i })
    expect(logo).toBeInTheDocument()
    expect(logo).toHaveAttribute('href', '/')
  })

  it('renders the heading', () => {
    renderWithProviders(<RegisterPage />, { route: '/register' })

    expect(
      screen.getByRole('heading', { name: /creá tu estudio en negroni/i }),
    ).toBeInTheDocument()
  })

  it('renders the subtitle', () => {
    renderWithProviders(<RegisterPage />, { route: '/register' })

    expect(screen.getByText(/empezá a gestionar tu estudio/i)).toBeInTheDocument()
  })

  it('renders the register form', () => {
    renderWithProviders(<RegisterPage />, { route: '/register' })

    expect(screen.getByRole('button', { name: /crear mi estudio/i })).toBeInTheDocument()
  })

  it('renders the login link', () => {
    renderWithProviders(<RegisterPage />, { route: '/register' })

    const loginLink = screen.getByRole('link', { name: /iniciar sesión/i })
    expect(loginLink).toBeInTheDocument()
    expect(loginLink).toHaveAttribute('href', '/login')
  })
})
