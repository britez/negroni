import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/render-with-providers'
import { Navbar } from './navbar'

vi.mock('@/hooks/use-scroll-position')

import * as scrollHook from '@/hooks/use-scroll-position'

describe('Navbar', () => {
  beforeEach(() => {
    vi.mocked(scrollHook.useScrollPosition).mockReturnValue(false)
  })

  describe('structure', () => {
    it('renders the logo text', () => {
      renderWithProviders(<Navbar />)
      expect(screen.getByText('negroni')).toBeInTheDocument()
    })

    it('logo links to home', () => {
      renderWithProviders(<Navbar />)
      const logo = screen.getByRole('link', { name: /negroni/i })
      expect(logo).toHaveAttribute('href', '/')
    })

    it('renders desktop nav links', () => {
      renderWithProviders(<Navbar />)
      expect(screen.getByRole('link', { name: /cómo funciona/i })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: /planes/i })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: /preguntas frecuentes/i })).toBeInTheDocument()
    })

    it('desktop nav links point to correct anchors', () => {
      renderWithProviders(<Navbar />)
      expect(screen.getByRole('link', { name: /cómo funciona/i })).toHaveAttribute('href', '#features')
      expect(screen.getByRole('link', { name: /planes/i })).toHaveAttribute('href', '#pricing')
      expect(screen.getByRole('link', { name: /preguntas frecuentes/i })).toHaveAttribute('href', '#faq')
    })

    it('renders "Entrar" link to /login', () => {
      renderWithProviders(<Navbar />)
      const loginLinks = screen.getAllByRole('link', { name: /^entrar$/i })
      expect(loginLinks.length).toBeGreaterThanOrEqual(1)
      loginLinks.forEach((link) => expect(link).toHaveAttribute('href', '/login'))
    })

    it('renders "Empezar gratis" links to /register', () => {
      renderWithProviders(<Navbar />)
      const registerLinks = screen.getAllByRole('link', { name: /empezar gratis/i })
      expect(registerLinks.length).toBeGreaterThanOrEqual(1)
      registerLinks.forEach((link) => expect(link).toHaveAttribute('href', '/register'))
    })

    it('renders hamburger button', () => {
      renderWithProviders(<Navbar />)
      expect(screen.getByRole('button', { name: /abrir menú/i })).toBeInTheDocument()
    })

    it('hamburger has aria-expanded=false initially', () => {
      renderWithProviders(<Navbar />)
      expect(screen.getByRole('button', { name: /abrir menú/i })).toHaveAttribute('aria-expanded', 'false')
    })
  })

  describe('scroll behavior', () => {
    it('has dark background when not scrolled', () => {
      vi.mocked(scrollHook.useScrollPosition).mockReturnValue(false)
      renderWithProviders(<Navbar />)
      const header = screen.getByRole('banner')
      expect(header.className).toContain('bg-zinc-950')
    })

    it('has solid background when scrolled', () => {
      vi.mocked(scrollHook.useScrollPosition).mockReturnValue(true)
      renderWithProviders(<Navbar />)
      const header = screen.getByRole('banner')
      expect(header.className).toContain('bg-zinc-950/95')
    })
  })

  describe('mobile menu interaction', () => {
    it('mobile menu is closed initially', () => {
      renderWithProviders(<Navbar />)
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('opens mobile menu when hamburger is clicked', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Navbar />)
      await user.click(screen.getByRole('button', { name: /abrir menú/i }))
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })

    it('closes mobile menu when Escape is pressed', async () => {
      const user = userEvent.setup()
      renderWithProviders(<Navbar />)
      await user.click(screen.getByRole('button', { name: /abrir menú/i }))
      expect(screen.getByRole('dialog')).toBeInTheDocument()
      await user.keyboard('{Escape}')
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })
})
