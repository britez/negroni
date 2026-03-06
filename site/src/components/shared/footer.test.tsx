import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from '@/test/render-with-providers'
import { Footer } from './footer'

describe('Footer', () => {
  describe('brand', () => {
    it('renders the logo text', () => {
      renderWithProviders(<Footer />)
      expect(screen.getByText('negroni')).toBeInTheDocument()
    })

    it('logo links to home', () => {
      renderWithProviders(<Footer />)
      const logo = screen.getByRole('link', { name: /negroni/i })
      expect(logo).toHaveAttribute('href', '/')
    })

    it('renders the tagline', () => {
      renderWithProviders(<Footer />)
      expect(screen.getByText(/La plataforma para estudios de tatuaje/i)).toBeInTheDocument()
    })
  })

  describe('legal links', () => {
    it('renders "Términos y condiciones" link to /legal/terms', () => {
      renderWithProviders(<Footer />)
      const link = screen.getByRole('link', { name: /términos y condiciones/i })
      expect(link).toBeInTheDocument()
      expect(link).toHaveAttribute('href', '/legal/terms')
    })

    it('renders "Política de privacidad" link to /legal/privacy', () => {
      renderWithProviders(<Footer />)
      const link = screen.getByRole('link', { name: /política de privacidad/i })
      expect(link).toBeInTheDocument()
      expect(link).toHaveAttribute('href', '/legal/privacy')
    })

    it('renders "Contacto" mailto link', () => {
      renderWithProviders(<Footer />)
      const link = screen.getByRole('link', { name: /contacto/i })
      expect(link).toBeInTheDocument()
      expect(link).toHaveAttribute('href', 'mailto:hola@negroni.app')
    })
  })

  describe('social links', () => {
    it('renders Instagram link', () => {
      renderWithProviders(<Footer />)
      const link = screen.getByRole('link', { name: /instagram/i })
      expect(link).toBeInTheDocument()
      expect(link).toHaveAttribute('href', 'https://instagram.com/negroniapp')
    })

    it('renders Twitter / X link', () => {
      renderWithProviders(<Footer />)
      const link = screen.getByRole('link', { name: /twitter/i })
      expect(link).toBeInTheDocument()
      expect(link).toHaveAttribute('href', 'https://twitter.com/negroniapp')
    })

    it('renders LinkedIn link', () => {
      renderWithProviders(<Footer />)
      const link = screen.getByRole('link', { name: /linkedin/i })
      expect(link).toBeInTheDocument()
      expect(link).toHaveAttribute('href', 'https://linkedin.com/company/negroni')
    })

    it('social links open in new tab with noopener', () => {
      renderWithProviders(<Footer />)
      const socialLinks = ['Instagram', 'Twitter / X', 'LinkedIn'].map((name) =>
        screen.getByRole('link', { name: new RegExp(name, 'i') }),
      )
      socialLinks.forEach((link) => {
        expect(link).toHaveAttribute('target', '_blank')
        expect(link).toHaveAttribute('rel', 'noopener noreferrer')
      })
    })
  })

  describe('copyright', () => {
    it('renders the copyright text', () => {
      renderWithProviders(<Footer />)
      expect(
        screen.getByText(/© 2026 Negroni\. Todos los derechos reservados\./i),
      ).toBeInTheDocument()
    })
  })

  describe('structure', () => {
    it('renders a <footer> element', () => {
      renderWithProviders(<Footer />)
      expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    })

    it('has dark background', () => {
      renderWithProviders(<Footer />)
      expect(screen.getByRole('contentinfo').className).toContain('bg-zinc-950')
    })
  })
})
