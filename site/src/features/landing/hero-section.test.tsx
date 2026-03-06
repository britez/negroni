import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { HeroSection } from './hero-section'

describe('HeroSection', () => {
  describe('structure', () => {
    it('renders a <section> element with id="hero"', () => {
      render(<HeroSection />)
      const section = document.getElementById('hero')
      expect(section).toBeInTheDocument()
      expect(section?.tagName.toLowerCase()).toBe('section')
    })

    it('has aria-labelledby pointing to the headline', () => {
      render(<HeroSection />)
      const section = document.getElementById('hero')
      expect(section).toHaveAttribute('aria-labelledby', 'hero-headline')
    })
  })

  describe('headline', () => {
    it('renders the main headline text', () => {
      render(<HeroSection />)
      const h1 = screen.getByRole('heading', { level: 1 })
      expect(h1).toBeInTheDocument()
      expect(h1.textContent).toContain('Tu estudio de tattoo,')
      expect(h1.textContent).toContain('finalmente bajo control')
    })

    it('headline has id="hero-headline"', () => {
      render(<HeroSection />)
      expect(document.getElementById('hero-headline')).toBeInTheDocument()
    })

    it('highlights the key phrase in amber', () => {
      render(<HeroSection />)
      const span = screen.getByText('finalmente bajo control')
      expect(span.className).toContain('text-amber-400')
    })
  })

  describe('subheadline', () => {
    it('renders the subheadline paragraph', () => {
      render(<HeroSection />)
      expect(
        screen.getByText(/Agenda, clientes, pagos y portfolio/i),
      ).toBeInTheDocument()
    })
  })

  describe('CTA buttons', () => {
    it('renders the primary CTA "Quiero acceso anticipado"', () => {
      render(<HeroSection />)
      const btn = screen.getByRole('button', { name: 'Quiero acceso anticipado' })
      expect(btn).toBeInTheDocument()
      expect(btn.className).toContain('bg-amber-500')
    })

    it('renders the secondary CTA "Ver planes"', () => {
      render(<HeroSection />)
      const btn = screen.getByRole('button', { name: 'Ver planes' })
      expect(btn).toBeInTheDocument()
      expect(btn.className).toContain('border-amber-500')
    })

    it('"Quiero acceso anticipado" scrolls to #early-access', async () => {
      const mockScrollIntoView = vi.fn()
      const mockEl = { scrollIntoView: mockScrollIntoView }
      vi.spyOn(document, 'getElementById').mockImplementation((id) =>
        id === 'early-access' ? (mockEl as unknown as HTMLElement) : null,
      )

      render(<HeroSection />)
      await userEvent.click(screen.getByRole('button', { name: 'Quiero acceso anticipado' }))

      expect(mockScrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth' })
      vi.restoreAllMocks()
    })

    it('"Ver planes" scrolls to #pricing', async () => {
      const mockScrollIntoView = vi.fn()
      const mockEl = { scrollIntoView: mockScrollIntoView }
      vi.spyOn(document, 'getElementById').mockImplementation((id) =>
        id === 'pricing' ? (mockEl as unknown as HTMLElement) : null,
      )

      render(<HeroSection />)
      await userEvent.click(screen.getByRole('button', { name: 'Ver planes' }))

      expect(mockScrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth' })
      vi.restoreAllMocks()
    })

    it('"Quiero acceso anticipado" does not throw if #early-access does not exist', async () => {
      vi.spyOn(document, 'getElementById').mockReturnValue(null)
      render(<HeroSection />)
      await expect(
        userEvent.click(screen.getByRole('button', { name: 'Quiero acceso anticipado' })),
      ).resolves.not.toThrow()
      vi.restoreAllMocks()
    })

    it('"Ver planes" does not throw if #pricing does not exist', async () => {
      vi.spyOn(document, 'getElementById').mockReturnValue(null)
      render(<HeroSection />)
      await expect(
        userEvent.click(screen.getByRole('button', { name: 'Ver planes' })),
      ).resolves.not.toThrow()
      vi.restoreAllMocks()
    })
  })

  describe('visual', () => {
    it('renders the HeroVisual component (dashboard mock)', () => {
      render(<HeroSection />)
      expect(screen.getByText('🍸 negroni.app — dashboard')).toBeInTheDocument()
    })
  })

  describe('background', () => {
    it('has the dark background class', () => {
      render(<HeroSection />)
      const section = document.getElementById('hero')
      expect(section?.className).toContain('bg-zinc-950')
    })
  })

  describe('responsive layout', () => {
    beforeEach(() => {
      render(<HeroSection />)
    })

    it('renders grid container with responsive classes', () => {
      const h1 = screen.getByRole('heading', { level: 1 })
      // h1 → content col div → grid div
      const grid = h1.parentElement?.parentElement
      expect(grid?.className).toContain('grid')
      expect(grid?.className).toContain('grid-cols-1')
      expect(grid?.className).toContain('lg:grid-cols-2')
    })

    it('headline has responsive text size classes', () => {
      const h1 = screen.getByRole('heading', { level: 1 })
      expect(h1.className).toContain('text-4xl')
      expect(h1.className).toContain('lg:text-6xl')
    })
  })
})
