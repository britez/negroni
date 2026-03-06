import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '@/test/render-with-providers'
import { PrivacyPage } from './privacy-page'

describe('PrivacyPage', () => {
  it('renders the heading', () => {
    renderWithProviders(<PrivacyPage />, { route: '/legal/privacy' })
    expect(screen.getByRole('heading', { level: 1, name: /política de privacidad/i })).toBeInTheDocument()
  })

  it('renders the last-updated date', () => {
    renderWithProviders(<PrivacyPage />, { route: '/legal/privacy' })
    expect(screen.getByText(/última actualización/i)).toBeInTheDocument()
  })

  it('renders the legal review notice', () => {
    renderWithProviders(<PrivacyPage />, { route: '/legal/privacy' })
    expect(screen.getByRole('note')).toBeInTheDocument()
    expect(screen.getByText(/revisión legal/i)).toBeInTheDocument()
  })

  it('renders all section headings', () => {
    renderWithProviders(<PrivacyPage />, { route: '/legal/privacy' })
    expect(screen.getByRole('heading', { name: /datos que recopilamos/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /cómo usamos/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /seguridad/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /ARCO/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /retención de datos/i })).toBeInTheDocument()
  })

  it('renders contact email link', () => {
    renderWithProviders(<PrivacyPage />, { route: '/legal/privacy' })
    const emailLink = screen.getByRole('link', { name: /hola@negroni\.app/i })
    expect(emailLink).toHaveAttribute('href', 'mailto:hola@negroni.app')
  })

  it('renders back to home link', () => {
    renderWithProviders(<PrivacyPage />, { route: '/legal/privacy' })
    expect(screen.getByRole('link', { name: /volver al inicio/i })).toHaveAttribute('href', '/')
  })
})
