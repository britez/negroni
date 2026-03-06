import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '@/test/render-with-providers'
import { TermsPage } from './terms-page'

describe('TermsPage', () => {
  it('renders the heading', () => {
    renderWithProviders(<TermsPage />, { route: '/legal/terms' })
    expect(screen.getByRole('heading', { level: 1, name: /términos y condiciones/i })).toBeInTheDocument()
  })

  it('renders the last-updated date', () => {
    renderWithProviders(<TermsPage />, { route: '/legal/terms' })
    expect(screen.getByText(/última actualización/i)).toBeInTheDocument()
  })

  it('renders the legal review notice', () => {
    renderWithProviders(<TermsPage />, { route: '/legal/terms' })
    expect(screen.getByRole('note')).toBeInTheDocument()
    expect(screen.getByText(/revisión legal/i)).toBeInTheDocument()
  })

  it('renders all section headings', () => {
    renderWithProviders(<TermsPage />, { route: '/legal/terms' })
    expect(screen.getByRole('heading', { name: /descripción del servicio/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /condiciones de uso/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /cuentas y responsabilidad/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /planes y facturación/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /contacto/i })).toBeInTheDocument()
  })

  it('renders contact email link', () => {
    renderWithProviders(<TermsPage />, { route: '/legal/terms' })
    const emailLink = screen.getAllByRole('link', { name: /hola@negroni\.app/i })[0]
    expect(emailLink).toHaveAttribute('href', 'mailto:hola@negroni.app')
  })

  it('renders back to home link', () => {
    renderWithProviders(<TermsPage />, { route: '/legal/terms' })
    expect(screen.getByRole('link', { name: /volver al inicio/i })).toHaveAttribute('href', '/')
  })
})
