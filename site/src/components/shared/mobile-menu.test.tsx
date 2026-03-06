import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/render-with-providers'
import { MobileMenu } from './mobile-menu'

describe('MobileMenu', () => {
  describe('when closed', () => {
    it('renders nothing when isOpen is false', () => {
      const onClose = vi.fn()
      renderWithProviders(<MobileMenu isOpen={false} onClose={onClose} />)
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  describe('when open', () => {
    it('renders the dialog', () => {
      const onClose = vi.fn()
      renderWithProviders(<MobileMenu isOpen={true} onClose={onClose} />)
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })

    it('renders navigation links', () => {
      const onClose = vi.fn()
      renderWithProviders(<MobileMenu isOpen={true} onClose={onClose} />)
      expect(screen.getByRole('link', { name: /cómo funciona/i })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: /planes/i })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: /preguntas frecuentes/i })).toBeInTheDocument()
    })

    it('renders "Entrar" link to /login', () => {
      const onClose = vi.fn()
      renderWithProviders(<MobileMenu isOpen={true} onClose={onClose} />)
      const loginLink = screen.getByRole('link', { name: /^entrar$/i })
      expect(loginLink).toBeInTheDocument()
      expect(loginLink).toHaveAttribute('href', '/login')
    })

    it('renders "Empezar gratis" link to /register', () => {
      const onClose = vi.fn()
      renderWithProviders(<MobileMenu isOpen={true} onClose={onClose} />)
      const registerLink = screen.getByRole('link', { name: /empezar gratis/i })
      expect(registerLink).toBeInTheDocument()
      expect(registerLink).toHaveAttribute('href', '/register')
    })

    it('calls onClose when Escape is pressed', async () => {
      const onClose = vi.fn()
      renderWithProviders(<MobileMenu isOpen={true} onClose={onClose} />)
      await userEvent.keyboard('{Escape}')
      expect(onClose).toHaveBeenCalledOnce()
    })

    it('calls onClose when overlay is clicked', async () => {
      const onClose = vi.fn()
      const { container } = renderWithProviders(<MobileMenu isOpen={true} onClose={onClose} />)
      const overlay = container.querySelector('[aria-hidden="true"]')
      expect(overlay).toBeInTheDocument()
      await userEvent.click(overlay!)
      expect(onClose).toHaveBeenCalledOnce()
    })

    it('calls onClose when a nav anchor is clicked', async () => {
      const onClose = vi.fn()
      renderWithProviders(<MobileMenu isOpen={true} onClose={onClose} />)
      await userEvent.click(screen.getByRole('link', { name: /cómo funciona/i }))
      expect(onClose).toHaveBeenCalledOnce()
    })

    it('calls onClose when "Entrar" is clicked', async () => {
      const onClose = vi.fn()
      renderWithProviders(<MobileMenu isOpen={true} onClose={onClose} />)
      await userEvent.click(screen.getByRole('link', { name: /^entrar$/i }))
      expect(onClose).toHaveBeenCalledOnce()
    })

    it('calls onClose when "Empezar gratis" is clicked', async () => {
      const onClose = vi.fn()
      renderWithProviders(<MobileMenu isOpen={true} onClose={onClose} />)
      await userEvent.click(screen.getByRole('link', { name: /empezar gratis/i }))
      expect(onClose).toHaveBeenCalledOnce()
    })

    it('has aria-modal="true"', () => {
      const onClose = vi.fn()
      renderWithProviders(<MobileMenu isOpen={true} onClose={onClose} />)
      expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true')
    })
  })
})
